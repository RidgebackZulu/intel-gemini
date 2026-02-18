export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'INFO';

export interface ThreatItem {
    id: string;
    title: string;
    source: string;
    timestamp: string; // ISO date
    severity: ThreatLevel;
    content: string; // Summary or snippet
    url: string;
    // AI Analysis fields (optional initially)
    ai_summary?: string;
    ai_classification?: 'INFORMATIONAL' | 'WARNING' | 'CRITICAL';
    relevance_score?: number;
    remediation_status?: 'OPEN' | 'RESEARCHING' | 'REMEDIATED' | 'NOT_VULNERABLE';
    user_notes?: string;
}

export interface UserConfig {
    softwareList: string; // Raw text input
}

export interface LogEntry {
    id: string;
    timestamp: string;
    action: string;
    threatId?: string;
    note?: string;
}
