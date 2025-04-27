import { NextRequest, NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

interface RequestBody {
  trader_id?: string;
}

interface CryptoInfo {
  crypto_wallet: string;
  crypto_name: string;
}

// Define the structure of the data returned by the API route
interface CryptoDataResponse {
  cryptoInfo: CryptoInfo | null;
  duneBalancesRaw: string | null;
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
    const trader_id = body.trader_id;

    if (!trader_id) {
      return NextResponse.json({ error: 'Missing trader_id' }, { status: 400 });
    }

    // 1. Fetch Crypto Wallet info from ClickHouse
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

    const cryptoInfo = clickhouseData.length > 0 ? clickhouseData[0] : null;
    let duneBalancesRaw: string | null = null;

    // 2. If crypto wallet found, fetch balances from Dune API
    if (cryptoInfo && cryptoInfo.crypto_wallet) {
      const cryptoAddress = cryptoInfo.crypto_wallet;
      const duneUrl = `https://api.dune.com/api/echo/v1/balances/evm/${cryptoAddress}?chain_ids=all&exclude_spam_tokens=true&metadata=logo`;
      const headers = { 'X-Dune-Api-Key': duneApiKey };

      try {
        const duneResponse = await fetch(duneUrl, { headers });
        if (duneResponse.ok) {
          duneBalancesRaw = await duneResponse.text(); // Get raw text response
        } else {
          // Log Dune API error but don't fail the whole request
          console.error(
            `Dune API request failed for ${cryptoAddress}: ${duneResponse.status} ${duneResponse.statusText}`
          );
          const errorText = await duneResponse.text();
          console.error(`Dune API Error Body: ${errorText}`);
          // Optionally, you could set a specific error message in duneBalancesRaw
          // duneBalancesRaw = `Error fetching Dune balances: ${duneResponse.status}`;
        }
      } catch (duneError) {
        console.error(
          `Error calling Dune API for ${cryptoAddress}:`,
          duneError
        );
        // Optionally, set an error message
        // duneBalancesRaw = `Error calling Dune API: ${duneError instanceof Error ? duneError.message : String(duneError)}`;
      }
    }

    // 3. Return combined data
    const responseData: CryptoDataResponse = {
      cryptoInfo,
      duneBalancesRaw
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
