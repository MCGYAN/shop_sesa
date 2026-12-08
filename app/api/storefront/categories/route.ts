import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';

// Simple in-memory cache
let cache: { data: unknown; timestamp: number } | null = null;
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes so renames show up quickly

export async function GET() {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
        return NextResponse.json([], {
            headers: {
                'Cache-Control': 'public, s-maxage=60',
                'X-Supabase': 'not-configured',
            },
        });
    }

    // Check cache
    if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
        return NextResponse.json(cache.data, {
            headers: {
                'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
                'X-Cache': 'HIT',
            },
        });
    }

    try {
        const { data, error } = await supabase
            .from('categories')
            .select('id, name, slug, image_url, parent_id, position, metadata')
            .eq('status', 'active')
            .order('position', { ascending: true })
            .order('name', { ascending: true });

        if (error) {
            console.error('[Storefront API] Categories error:', error);
            return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
        }

        // Cache
        cache = { data, timestamp: Date.now() };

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
