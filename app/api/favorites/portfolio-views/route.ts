import { db } from '@/lib/postgres';
import { savedPortfolioViews } from '@/lib/schemas/favorites.sql';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { verifyUser } from '@/lib/privyUtils';

// Define the type for SavedPortfolioView
interface SavedPortfolioView {
  id: number;
  userId: string;
  name: string;
  traderIds: string[];
  walletAddresses: string[];
  createdAt: Date | null;
  updatedAt: Date | null;
}

export async function POST(req: Request) {
  try {
    const { userId, name, traderIds, walletAddresses } = await req.json();
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    await verifyUser(token, userId);

    if (!userId || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Ensure traderIds and walletAddresses are arrays
    const sanitizedTraderIds = Array.isArray(traderIds) ? traderIds : [];
    const sanitizedWalletAddresses = Array.isArray(walletAddresses)
      ? walletAddresses
      : [];

    // Check if at least one trader or wallet is provided
    if (
      sanitizedTraderIds.length === 0 &&
      sanitizedWalletAddresses.length === 0
    ) {
      return NextResponse.json(
        { error: 'At least one trader or wallet address must be provided' },
        { status: 400 }
      );
    }

    // Debug log
    console.log('[PortfolioViews] Inserting new view:', {
      userId,
      view_name: name,
      traderIds: sanitizedTraderIds,
      walletAddresses: sanitizedWalletAddresses
    });

    await db.insert(savedPortfolioViews).values({
      userId,
      name, // This field is mapped to view_name in the schema
      traderIds: sanitizedTraderIds,
      walletAddresses: sanitizedWalletAddresses
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[PortfolioViews] Error in POST:', error);
    console.error('[PortfolioViews] Error stack:', error.stack);
    if (error.code === '23505') {
      // PostgreSQL duplicate key error code
      return NextResponse.json(
        { error: 'A view with this name already exists' },
        { status: 409 } // 409 Conflict
      );
    }
    return NextResponse.json(
      { error: 'Failed to save portfolio view' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) throw new Error('Missing userId');
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    // Debug log

    await verifyUser(token, userId);

    const views = await db
      .select()
      .from(savedPortfolioViews)
      .where(eq(savedPortfolioViews.userId, userId));

    // Format dates to ISO strings
    const formattedViews = views.map((view) => ({
      ...view,
      createdAt: view.createdAt?.toISOString() || null,
      updatedAt: view.updatedAt?.toISOString() || null
    }));

    return NextResponse.json(formattedViews as SavedPortfolioView[]);
  } catch (error: any) {
    console.error('Error fetching portfolio views:', error);
    console.error('[PortfolioViews] Error stack:', error.stack);
    return NextResponse.json(
      { error: `Failed to fetch portfolio views: ${error.message}` },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { viewId, userId } = await req.json();
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    if (!viewId || !userId) {
      return NextResponse.json(
        { error: 'Missing viewId or userId' },
        { status: 400 }
      );
    }

    // Debug log
    console.log('[PortfolioViews] Deleting view:', { viewId, userId });

    await verifyUser(token, userId);

    // First verify that this view belongs to the user
    const view = await db
      .select()
      .from(savedPortfolioViews)
      .where(eq(savedPortfolioViews.id, viewId))
      .limit(1);

    if (view.length === 0 || view[0].userId !== userId) {
      return NextResponse.json(
        { error: 'View not found or unauthorized' },
        { status: 404 }
      );
    }

    await db
      .delete(savedPortfolioViews)
      .where(eq(savedPortfolioViews.id, viewId));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[PortfolioViews] Error in DELETE:', error);
    console.error('[PortfolioViews] Error stack:', error.stack);
    return NextResponse.json(
      { error: `Failed to delete portfolio view: ${error.message}` },
      { status: 500 }
    );
  }
}
