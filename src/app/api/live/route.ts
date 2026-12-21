import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const backendUrl = process.env.IHUB_BACKEND_URL?.trim();

  if (!backendUrl) {
    return NextResponse.json(
      {
        error: 'ihub_not_configured',
        message: 'IHUB_BACKEND_URL is not configured. Running in explicit Demo Mode.',
      },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const targetUrl = backendUrl.endsWith('/api/live')
      ? backendUrl
      : `${backendUrl.replace(/\/$/, '')}/api/live`;

    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, {
      status: response.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to reach Python iHub backend';
    return NextResponse.json(
      { error: 'ihub_upstream_error', message },
      {
        status: 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
