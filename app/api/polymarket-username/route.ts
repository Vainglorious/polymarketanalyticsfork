import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

interface TraderRecord {
  trader_name?: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address');

  if (!address) {
    return NextResponse.json({ error: 'Address is required' }, { status: 400 });
  }

  try {
    // Fetch trader name from Polymarket API
    const response = await fetch(
      `https://polymarket.com/api/profile/userData?address=${address}`,
      {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Polymarket API error: ${response.statusText}`);
    }

    const data = await response.json();
    const polymarketName = data.name || address;

    // Check if the trader name exists in ClickHouse
    const queryResult = await clickhouseClient.query({
      query: `
        SELECT trader_name
        FROM polymarket_traders
        WHERE trader_id = {trader_id:String}
      `,
      query_params: {
        trader_id: address
      },
      format: 'JSONEachRow'
    });

    const clickhouseData = (await queryResult.json()) as TraderRecord[];
    const clickhouseName = clickhouseData[0]?.trader_name;

    // If names don't match and we have a valid name from Polymarket, update ClickHouse
    if (
      polymarketName &&
      polymarketName !== address &&
      polymarketName !== clickhouseName
    ) {
      try {
        await clickhouseClient.query({
          query: `
            ALTER TABLE polymarket_traders 
            UPDATE trader_name = {trader_name:String} 
            WHERE trader_id = {trader_id:String}
          `,
          query_params: {
            trader_name: polymarketName,
            trader_id: address
          }
        });
        console.log(
          `Updated trader name in ClickHouse for ${address}: ${polymarketName}`
        );
      } catch (updateError) {
        console.error('Error updating trader name in ClickHouse:', updateError);
        // Continue execution even if update fails
      }
    }

    return NextResponse.json(
      {
        name: polymarketName
      },
      {
        headers: {
          'Cache-Control':
            'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0'
        }
      }
    );
  } catch (error) {
    console.error('Error fetching from Polymarket API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from Polymarket API', name: address },
      { status: 500 }
    );
  }
}
