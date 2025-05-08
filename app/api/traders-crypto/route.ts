import { NextRequest, NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

interface RequestBody {
  trader_id?: string;
  crypto_address?: string;
}

interface CryptoInfo {
  crypto_wallet: string;
  crypto_name: string;
}

// Define the structure of the data returned by the API route
interface CryptoDataResponse {
  cryptoInfo: CryptoInfo | null;
  duneBalancesRaw: string | null;
  usdcValueOnPolygon?: number | null;
}

export async function POST(req: NextRequest) {
  const duneApiKey = process.env.DUNE_API_KEY;
  if (!duneApiKey) {
    console.error('DUNE_API_KEY environment variable is not set.');
    return NextResponse.json(
      { error: 'Server configuration error: Missing Dune API Key' },
      { status: 500 }
    );
  }

  try {
    const body: RequestBody = await req.json();
    const { trader_id, crypto_address } = body;

    // Ensure at least one identifier is provided
    if (!trader_id && !crypto_address) {
      return NextResponse.json(
        { error: 'Missing trader_id or crypto_address' },
        { status: 400 }
      );
    }

    let cryptoInfo: CryptoInfo | null = null;
    let duneBalancesRaw: string | null = null;
    let targetAddress: string | null = null;
    let usdcValueOnPolygon: number | null = null;

    // Priority 1: Use direct crypto_address if provided
    if (crypto_address) {
      targetAddress = crypto_address;
      // Create a minimal CryptoInfo object for consistency
      cryptoInfo = {
        crypto_wallet: crypto_address,
        crypto_name: 'Direct Input' // Indicate it was manually added
      };
    }
    // Priority 2: Use trader_id to look up address if crypto_address not provided
    else if (trader_id) {
      const query = `
        SELECT crypto_wallet, crypto_name
        FROM polymarket_wallet_addresses
        WHERE polymarket_wallet = {trader_id: String}
        LIMIT 1
      `;
      const query_params = { trader_id: trader_id };

      const resultSet = await clickhouseClient.query({
        query,
        query_params,
        format: 'JSONEachRow'
      });
      const clickhouseData: CryptoInfo[] = await resultSet.json();

      if (clickhouseData.length > 0) {
        cryptoInfo = clickhouseData[0];
        targetAddress = cryptoInfo.crypto_wallet; // Get address from DB
      }
    }

    // 2. If we have a target address (either direct or from DB), fetch balances from Dune API
    if (targetAddress) {
      // Determine which API endpoint to use based on address length
      const isDuneEVM = targetAddress.length === 42;

      const isDuneSVM = targetAddress.length === 44;

      let duneUrl;
      if (isDuneEVM) {
        duneUrl = `https://api.dune.com/api/echo/v1/balances/evm/${targetAddress}?chain_ids=mainnet&exclude_spam_tokens=true&metadata=logo`;
      } else if (isDuneSVM) {
        duneUrl = `https://api.dune.com/api/echo/beta/balances/svm/${targetAddress}?exclude_spam_tokens=true&metadata=logo`;
      } else {
        console.error(
          `Invalid address length for ${targetAddress}. Expected 42 (EVM) or 44 (SVM) characters.`
        );
        return NextResponse.json(
          { error: 'Invalid address format' },
          { status: 400 }
        );
      }

      const headers = { 'X-Dune-Api-Key': duneApiKey };

      try {
        const duneResponse = await fetch(duneUrl, { headers });
        if (duneResponse.ok) {
          const rawTextResponse = await duneResponse.text(); // Get raw text response
          try {
            // Attempt to parse and filter the response
            const duneDataObject = JSON.parse(rawTextResponse);
            if (duneDataObject && Array.isArray(duneDataObject.balances)) {
              duneDataObject.balances = duneDataObject.balances.filter(
                (balance: any) => balance.low_liquidity !== true
              );
              duneBalancesRaw = JSON.stringify(duneDataObject);
            } else {
              // If data is not in the expected format or no balances array, use raw response
              duneBalancesRaw = rawTextResponse;
            }
          } catch (e) {
            // If parsing fails, log error and use raw response
            console.error('Failed to parse or filter Dune API response:', e);
            duneBalancesRaw = rawTextResponse;
          }
        } else {
          // Log Dune API error but don't fail the whole request
          console.error(
            `Dune API request failed for ${targetAddress}: ${duneResponse.status} ${duneResponse.statusText}`
          );
          const errorText = await duneResponse.text();
          console.error(`Dune API Error Body: ${errorText}`);
          // Optionally, you could set a specific error message in duneBalancesRaw
          // duneBalancesRaw = `Error fetching Dune balances: ${duneResponse.status}`;
        }
      } catch (duneError) {
        console.error(
          `Error calling Dune API for ${targetAddress}:`,
          duneError
        );
        // Optionally, set an error message
        // duneBalancesRaw = `Error calling Dune API: ${duneError instanceof Error ? duneError.message : String(duneError)}`;
      }
    } else if (trader_id) {
      // Handle case where trader_id was provided but no matching crypto wallet found
      console.log(`No crypto wallet found in DB for trader_id: ${trader_id}`);
      // cryptoInfo remains null, duneBalancesRaw remains null
    }

    // Fetch USDC balance on Polygon specifically using trader_id
    if (trader_id) {
      // Assuming trader_id is an EVM address (e.g., length 42).
      // A more robust check like `trader_id.length === 42` could be added if necessary.
      const polygonUsdcUrl = `https://api.dune.com/api/echo/v1/balances/evm/${trader_id}?chain_ids=137&exclude_spam_tokens=true`;
      const headers = { 'X-Dune-Api-Key': duneApiKey! }; // Define headers for this specific call

      try {
        const polygonUsdcResponse = await fetch(polygonUsdcUrl, { headers });
        if (polygonUsdcResponse.ok) {
          const polygonUsdcData = await polygonUsdcResponse.json();
          if (polygonUsdcData && Array.isArray(polygonUsdcData.balances)) {
            const usdcToken = polygonUsdcData.balances.find(
              (balance: any) =>
                balance.symbol === 'USDC' && balance.chain_id === 137
            );
            if (usdcToken && typeof usdcToken.value_usd === 'number') {
              usdcValueOnPolygon = usdcToken.value_usd;
            }
          }
        } else {
          console.error(
            `Dune API request for Polygon USDC failed for trader_id ${trader_id}: ${polygonUsdcResponse.status} ${polygonUsdcResponse.statusText}`
          );
          const errorText = await polygonUsdcResponse.text();
          console.error(
            `Dune API Polygon USDC Error Body (for trader_id ${trader_id}): ${errorText}`
          );
        }
      } catch (polygonUsdcError) {
        console.error(
          `Error calling Dune API for Polygon USDC for trader_id ${trader_id}:`,
          polygonUsdcError
        );
      }
    }

    // 3. Return combined data
    const responseData: CryptoDataResponse = {
      cryptoInfo,
      duneBalancesRaw,
      usdcValueOnPolygon
    };

    return NextResponse.json({ data: responseData }, { status: 200 });
  } catch (error) {
    console.error('Error processing request:', error);
    // Distinguish between ClickHouse errors and other errors if needed
    // console.error('ClickHouse query failed:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
