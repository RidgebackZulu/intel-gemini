import { ThreatItem } from './types';

export const MOCK_THREATS: ThreatItem[] = [
    {
        id: '1',
        title: 'Win32/Hive.ZY Detection Spike',
        source: 'AlienVault OTX',
        timestamp: new Date().toISOString(),
        severity: 'HIGH',
        content: 'Multiple sensors detecting increase in Hive ransomware variant signatures targeting Windows Server 2019/2022. IOCs include IP 192.168.1.55 (C2).',
        url: 'https://otx.alienvault.com/pulse/12345',
    },
    {
        id: '2',
        title: 'Node.js Prototype Pollution (CVE-2025-1001)',
        source: 'The Hacker News',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        severity: 'CRITICAL',
        content: 'A critical vulnerability in Node.js HTTP parser allows remote code execution via malformed headers. Versions affected: 18.x < 18.15.0.',
        url: 'https://thehackernews.com/2025/01/node-cve.html',
    },
    {
        id: '3',
        title: 'Linux Kernel eBPF Privilege Escalation',
        source: 'SANS ISC',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        severity: 'MEDIUM',
        content: 'Race condition in eBPF verifier allows local user to gain root privileges. Patch available in kernel 6.1.12.',
        url: 'https://isc.sans.edu/diary/30000',
    }
];

export async function fetchThreats(): Promise<ThreatItem[]> {
    try {
        const res = await fetch('/api/feed');
        if (!res.ok) throw new Error('Feed fetch failed');
        return await res.json();
    } catch (e) {
        console.warn("Using Fallback Mock Data as API failed or offline", e);
        return MOCK_THREATS;
    }
}

export async function analyzeThreat(threat: ThreatItem, config: { softwareList: string }) {
    const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ threat, config })
    });
    if (!res.ok) throw new Error('Analysis failed');
    return await res.json();
}
