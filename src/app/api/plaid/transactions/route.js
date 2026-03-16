import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { plaidClient } from '@/lib/plaid';
import { query } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Fetch all linked items for this user
    const result = await query(
      'SELECT item_id, access_token, cursor FROM plaid_items WHERE user_email = $1',
      [session.user.email]
    );

    const items = result.rows;
    if (items.length === 0) {
      return NextResponse.json({ transactions: [], has_more: false });
    }

    // Fetch transactions from each item using transactionsSync
    // TECH DEBT: cursor is fetched but not persisted back to DB.
    // A future story will add a transactions cache table and persist cursors.
    const allTransactions = [];

    await Promise.all(
      items.map(async (item) => {
        try {
          let hasMore = true;
          let cursor = item.cursor; // Start with last-known cursor, or null for full sync

          while (hasMore) {
            const response = await plaidClient.transactionsSync({
              access_token: item.access_token,
              cursor: cursor,
            });

            const { added, modified, removed, next_cursor, has_more } = response.data;

            // Collect all added/modified transactions
            allTransactions.push(...added);
            allTransactions.push(...modified);
            // Note: removed transactions have minimal data; we skip them here

            hasMore = has_more;
            cursor = next_cursor;
          }
        } catch (err) {
          console.error(`[plaid] transactionsSync for item ${item.item_id}:`, err?.response?.data || err);
          // Continue with other items on error (partial failure)
        }
      })
    );

    // Sort by date, most recent first
    allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    return NextResponse.json({ transactions: allTransactions, has_more: false });
  } catch (err) {
    console.error('[plaid] transactions error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}
