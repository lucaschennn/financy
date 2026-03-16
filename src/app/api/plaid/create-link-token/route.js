import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { auth } from '@/auth';
import { plaidClient } from '@/lib/plaid';
import { Products, CountryCode } from 'plaid';

export const runtime = 'nodejs';

// Generate a stable, non-sensitive client_user_id from email
function getUserId(email) {
  return createHash('sha256').update(email).digest('hex').slice(0, 32);
}

export async function POST(request) {
  // Auth guard — matches the pattern used in existing API routes
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const response = await plaidClient.linkTokenCreate({
      user: {
        // client_user_id must be stable and unique per user, but not sensitive (Plaid requirement).
        // We use a SHA-256 hash of the email to meet this requirement.
        client_user_id: getUserId(session.user.email),
      },
      client_name: 'Financy',
      products: [Products.Transactions],
      country_codes: [CountryCode.Us],
      language: 'en',
    });

    return NextResponse.json({ link_token: response.data.link_token });
  } catch (err) {
    console.error('[plaid] create-link-token error:', err?.response?.data || err);
    return NextResponse.json(
      { error: 'Failed to create link token' },
      { status: 500 }
    );
  }
}
