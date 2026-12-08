import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';

// Simple in-memory cache
let cache: { data: Record<string, unknown>; timestamp: number } | null = null;
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes so new uploads show quickly

export async function GET(request: Request) {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
        return NextResponse.json([], {
            headers: {
                'Cache-Control': 'public, s-maxage=60',
                'X-Supabase': 'not-configured',
            },
        });
    }

    const { searchParams } = new URL(request.url);
    const featured = searchParams.get('featured') === 'true';
    const limit = parseInt(searchParams.get('limit') || '50');
    const category = searchParams.get('category');

    // Build a cache key from params
    const cacheKey = `${featured}-${limit}-${category || 'all'}`;

    // Check cache (only for featured/home requests, general shop is more dynamic)
    if (featured && cache && cache.data?.[cacheKey] && Date.now() - cache.timestamp < CACHE_TTL) {
        return NextResponse.json(cache.data[cacheKey], {
            headers: {
                'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
                'X-Cache': 'HIT',
            },
        });
    }

    try {
        let query = supabase
            .from('products')
            .select(`
                id, name, slug, price, compare_at_price, quantity, description, metadata, featured,
                categories(id, name, slug),
                product_images(url, position),
                product_variants(id, name, price, quantity)
            `)
            .order('created_at', { ascending: false })
            .order('position', { referencedTable: 'product_images', ascending: true });

        // Always filter active products
        query = query.eq('status', 'active');

        if (featured) {
            query = query.eq('featured', true).limit(limit);
        } else if (category) {
            // Filter by category slug or name
            query = query.limit(limit);
        } else {
            query = query.limit(limit);
        }

        const { data, error } = await query;

        if (error) {
            console.error('[Storefront API] Products error:', error);
            return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
        }

        // Cache the result
        if (!cache) cache = { data: {}, timestamp: Date.now() };
        cache.data[cacheKey] = data;
        cache.timestamp = Date.now();

        return NextResponse.json(data, {
            headers: {
                'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
                'X-Cache': 'MISS',
            },
        });
    } catch (err: unknown) {
        console.error('[Storefront API] Error:', err);
        const message = err instanceof Error ? err.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
