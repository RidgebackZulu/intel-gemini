import { NextResponse } from 'next/server';
import Parser from 'rss-parser';
import { ThreatItem } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid'; // Need to install uuid or just use random string

// Simple ID generator if uuid not available, but I'll install uuid or use crypto
function generateId() {
    return Math.random().toString(36).substring(2, 15);
}

const FEEDS = [
    {
        url: 'https://isc.sans.edu/rssfeed.xml',
        source: 'SANS ISC',
        category: 'INTEL'
    },
    {
        url: 'https://feeds.feedburner.com/TheHackersNews',
        source: 'The Hacker News',
        category: 'NEWS'
    },
    {
        url: 'https://www.cisa.gov/uscert/ncas/alerts.xml',
        source: 'CISA',
        category: 'ALERTS'
    },
    {
        url: 'https://threatpost.com/feed/',
        source: 'Threatpost',
        category: 'NEWS'
    }
];

export async function GET() {
    const parser = new Parser();
    let allThreats: ThreatItem[] = [];

    try {
        const feedPromises = FEEDS.map(async (feed) => {
            try {
                const parsed = await parser.parseURL(feed.url);
                return parsed.items.map(item => ({
                    id: generateId(),
                    title: item.title || 'Unknown Threat',
                    source: feed.source,
                    timestamp: item.isoDate || item.pubDate || new Date().toISOString(),
                    severity: 'INFO', // Default, will be updated by AI or heuristics
                    content: item.contentSnippet || item.content || '',
                    url: item.link || '',
                } as ThreatItem));
            } catch (err) {
                console.error(`Failed to parse feed ${feed.source}`, err);
                return [];
            }
        });

        const results = await Promise.all(feedPromises);
        allThreats = results.flat();

        // Sort by timestamp descending
        allThreats.sort((a, b) => {
            return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        });

        return NextResponse.json(allThreats);
    } catch (error) {
        console.error("Feed Aggregation Error", error);
        return NextResponse.json({ error: 'Failed to fetch feeds' }, { status: 500 });
    }
}
