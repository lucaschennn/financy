import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { auth } from '@/auth';
import { plaidClient } from '@/lib/plaid';
import { query } from '@/lib/db';

export const runtime = 'nodejs';

// Generate a stable, non-sensitive client_user_id from email (matches create-link-token)
function getUserId(email) {
  return createHash('sha256').update(email).digest('hex').slice(0, 32);
}

export async function POST(request) {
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

  const { public_token, institution_name, institution_id } = body;
  if (!public_token || !institution_id) {
    return NextResponse.json(
      { error: 'public_token and institution_id are required' },
      { status: 400 }
    );
  }

  try {
    const clientUserId = getUserId(session.user.email);

    // Check if this institution is already connected for this user
    const existingResult = await query(
      'SELECT id FROM plaid_items WHERE institution_id = $1 AND client_user_id = $2',
      [institution_id, clientUserId]
    );

    if (existingResult.rows.length > 0) {
      return NextResponse.json(
        { error: 'This institution is already connected' },
        { status: 400 }
      );
    }

    // Exchange public_token for access_token
    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token,
    });

    const { access_token, item_id } = exchangeResponse.data;

    // TECH DEBT: access_token is stored in plaintext here.
    // Before production, encrypt with AES-256-GCM using a TOKEN_ENCRYPTION_KEY
    // env var before inserting, and decrypt on read.
    await query(
      `INSERT INTO plaid_items (user_email, client_user_id, item_id, institution_id, access_token, institution_name)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [session.user.email, clientUserId, item_id, institution_id, access_token, institution_name ?? null]
    );

    return NextResponse.json({ ok: true, item_id });
  } catch (err) {
    console.error('[plaid] exchange-token error:', err?.response?.data || err);
    return NextResponse.json(
      { error: 'Failed to exchange token' },
      { status: 500 }
    );
  }
}
