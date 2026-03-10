import { NextRequest, NextResponse } from 'next/server';

const SVG_HEADERS = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=3600',
};

const placeholderSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" fill="none">
  <rect width="1200" height="800" fill="#E5E7EB"/>
  <rect x="120" y="120" width="960" height="560" rx="36" fill="#CBD5E1"/>
  <path d="M220 560L430 350L570 500L740 290L980 560V620H220V560Z" fill="#94A3B8"/>
  <circle cx="410" cy="290" r="54" fill="#F8FAFC"/>
  <text x="600" y="710" text-anchor="middle" fill="#475569" font-family="Arial, sans-serif" font-size="44" font-weight="700">HomeSpot</text>
</svg>
`.trim();

function placeholderResponse() {
  return new NextResponse(placeholderSvg, { headers: SVG_HEADERS });
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url');
  if (!url) {
    return placeholderResponse();
  }

  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return placeholderResponse();
  }

  if (!['http:', 'https:'].includes(target.protocol)) {
    return placeholderResponse();
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: {
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'User-Agent': 'HomeSpot Image Proxy',
      },
      next: { revalidate: 3600 },
    });

    if (!upstream.ok) {
      return placeholderResponse();
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      return placeholderResponse();
    }

    const arrayBuffer = await upstream.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return placeholderResponse();
  }
}
