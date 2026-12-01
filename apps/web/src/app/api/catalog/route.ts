import { NextResponse } from 'next/server';
import {
  ensureMarketplaceHydrated,
  getPublicCatalogSnapshot,
} from '@/lib/admin/marketplaceStore';

export async function GET() {
  await ensureMarketplaceHydrated();
  const snapshot = getPublicCatalogSnapshot();
  return NextResponse.json(
    { status: 'success', data: snapshot },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
