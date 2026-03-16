import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { plaidClient } from '@/lib/plaid';
import { query } from '@/lib/db';

export const runtime = 'nodejs';

export async function DELETE(request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { item_id } = body;
  if (!item_id) {
    return NextResponse.json({ error: 'item_id is required' }, { status: 400 });
  }

  try {
    // Fetch access token for this item, verify user ownership
    const result = await query(
      'SELECT access_token FROM plaid_items WHERE item_id = $1 AND user_email = $2',
      [item_id, session.user.email]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    const { access_token } = result.rows[0];

    // Call Plaid to revoke the token
    await plaidClient.itemRemove({
      access_token,
    });

    // Delete from our database
    await query(
      'DELETE FROM plaid_items WHERE item_id = $1 AND user_email = $2',
      [item_id, session.user.email]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[plaid] disconnect error:', err?.response?.data || err);
    return NextResponse.json(
      { error: 'Failed to disconnect' },
      { status: 500 }
    );
  }
}
