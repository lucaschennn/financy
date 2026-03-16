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
      'SELECT item_id, access_token, institution_name FROM plaid_items WHERE user_email = $1',
      [session.user.email]
    );

    const items = result.rows;
    if (items.length === 0) {
      return NextResponse.json({ institutions: [] });
    }

    // For each item, fetch real-time account balances from Plaid
    const institutions = await Promise.all(
      items.map(async (item) => {
        try {
          const response = await plaidClient.accountsBalanceGet({
            access_token: item.access_token,
          });

          return {
            item_id: item.item_id,
            institution_name: item.institution_name,
            accounts: response.data.accounts,
          };
        } catch (err) {
          console.error(`[plaid] accountsBalanceGet for item ${item.item_id}:`, err?.response?.data || err);
          // Return item with empty accounts on error (partial failure)
          return {
            item_id: item.item_id,
            institution_name: item.institution_name,
            accounts: [],
            error: 'Failed to fetch account details',
          };
        }
      })
    );

    return NextResponse.json({ institutions });
  } catch (err) {
    console.error('[plaid] accounts error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch accounts' },
      { status: 500 }
    );
  }
}
