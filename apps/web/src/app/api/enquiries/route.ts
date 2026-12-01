import { NextRequest, NextResponse } from 'next/server';
import {
  ensureMarketplaceHydrated,
  getMarketplaceStore,
  persistMarketplaceStoreAsync,
} from '@/lib/admin/marketplaceStore';
import { validateEmail } from '@/lib/auth/validation';

export async function POST(req: NextRequest) {
  try {
    await ensureMarketplaceHydrated();
    const body = await req.json().catch(() => null);
    if (
      !body ||
      typeof body.customerName !== 'string' ||
      typeof body.customerEmail !== 'string' ||
      typeof body.serviceTitle !== 'string'
    ) {
      return NextResponse.json(
        { message: 'Customer name, email, and service title are required.' },
        { status: 400 }
      );
    }

    if (!validateEmail(body.customerEmail)) {
      return NextResponse.json({ message: 'Valid email is required.' }, { status: 400 });
    }

    const store = getMarketplaceStore();
    const enquiry = {
      id: `enq-${Date.now()}`,
      enquiryRef: `ENQ-2026-${Math.floor(100 + Math.random() * 899)}`,
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail.trim(),
      customerPhone: String(body.customerPhone || '+91 98000 00000'),
      providerId: String(body.providerId || 'prov-01'),
      providerName: String(body.providerName || 'Ganga White Water Expeditions'),
      serviceTitle: body.serviceTitle.trim(),
      destination: String(body.destination || 'Rishikesh'),
      requestedDate: String(body.requestedDate || '2026-12-22'),
      guests: Math.max(1, Number(body.guests) || 2),
      requestedDetails: String(body.requestedDetails || 'Availability & custom quote request.'),
      providerResponse: 'Awaiting provider confirmation.',
      responseDeadline: new Date(
        Date.now() + store.settings.booking.enquiryTimeoutHours * 3600 * 1000
      ).toISOString(),
      status: 'PROVIDER_PENDING' as const,
      adminNotes: '',
      createdAt: new Date().toISOString(),
    };

    store.enquiries.unshift(enquiry);
    await persistMarketplaceStoreAsync();

    return NextResponse.json({ status: 'success', data: enquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ message: 'Failed to submit enquiry.' }, { status: 500 });
  }
}
