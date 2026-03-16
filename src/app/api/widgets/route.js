import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { query } from '@/lib/db';

export const runtime = 'nodejs';

const DEFAULT_WIDGETS = [
  { widget_type: 'balances', grid_x: 0, grid_y: 0, size: 1, orientation: 'horizontal' },
  { widget_type: 'net_worth', grid_x: 1, grid_y: 0, size: 2, orientation: 'horizontal' },
  { widget_type: 'recent_transactions', grid_x: 0, grid_y: 1, size: 1, orientation: 'horizontal' },
  { widget_type: 'spending_by_category', grid_x: 1, grid_y: 1, size: 2, orientation: 'horizontal' },
  { widget_type: 'cash_flow', grid_x: 0, grid_y: 2, size: 1, orientation: 'horizontal' },
];

export async function GET(request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await query(
      'SELECT id, widget_type, grid_x, grid_y, size, orientation FROM user_widgets WHERE user_email = $1 ORDER BY grid_y, grid_x',
      [session.user.email]
    );

    let widgets = result.rows;

    // Seed default layout on first access
    if (widgets.length === 0) {
      for (const w of DEFAULT_WIDGETS) {
        await query(
          `INSERT INTO user_widgets (user_email, widget_type, grid_x, grid_y, size, orientation)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [session.user.email, w.widget_type, w.grid_x, w.grid_y, w.size, w.orientation]
        );
      }
      // Fetch again after seeding
      const seededResult = await query(
        'SELECT id, widget_type, grid_x, grid_y, size, orientation FROM user_widgets WHERE user_email = $1 ORDER BY grid_y, grid_x',
        [session.user.email]
      );
      widgets = seededResult.rows;
    }

    return NextResponse.json({ widgets });
  } catch (err) {
    console.error('[widgets] GET error:', err);
    return NextResponse.json({ error: 'Failed to fetch widgets' }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { widgets } = body;
  if (!Array.isArray(widgets)) {
    return NextResponse.json({ error: 'widgets must be an array' }, { status: 400 });
  }

  try {
    // Delete all existing widgets for this user
    await query('DELETE FROM user_widgets WHERE user_email = $1', [session.user.email]);

    // Bulk insert new widgets
    for (const w of widgets) {
      await query(
        `INSERT INTO user_widgets (user_email, widget_type, grid_x, grid_y, size, orientation)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [session.user.email, w.widget_type, w.grid_x, w.grid_y, w.size, w.orientation]
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[widgets] POST error:', err);
    return NextResponse.json({ error: 'Failed to save widgets' }, { status: 500 });
  }
}
