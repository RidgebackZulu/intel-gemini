'use client';

import React from 'react';
import { ThreatItem } from '@/lib/types';
import { AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';

interface ThreatFeedProps {
    threats: ThreatItem[];
    onSelect: (threat: ThreatItem) => void;
    selectedId?: string;
}

export default function ThreatFeed({ threats, onSelect, selectedId }: ThreatFeedProps) {
    if (threats.length === 0) {
        return <div className="p-4 text-xs text-gray-500 font-mono animate-pulse">Scanning frequencies...</div>;
    }

    const getIcon = (severity: string) => {
        switch (severity) {
            case 'CRITICAL': return <AlertCircle className="w-4 h-4 text-cyber-alert" />;
            case 'HIGH': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
            case 'MEDIUM': return <Info className="w-4 h-4 text-yellow-500" />;
            default: return <Info className="w-4 h-4 text-cyber-secondary" />;
        }
    };

    return (
        <div className="flex flex-col">
            {threats.map((threat) => (
                <button
                    key={threat.id}
                    onClick={() => onSelect(threat)}
                    className={`
            w-full text-left p-3 border-b border-gray-800 hover:bg-white/5 transition-colors group relative
            ${selectedId === threat.id ? 'bg-cyber-primary/10 border-l-2 border-l-cyber-primary' : 'border-l-2 border-l-transparent'}
          `}
                >
                    <div className="flex justify-between items-start mb-1">
                        <span className={`text-[10px] font-bold px-1 rounded ${threat.severity === 'CRITICAL' ? 'bg-cyber-alert text-black' :
                                threat.severity === 'HIGH' ? 'bg-orange-600 text-white' : 'bg-gray-800 text-gray-400'
                            }`}>
                            {threat.severity}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">
                            {new Date(threat.timestamp).toLocaleTimeString()}
                        </span>
                    </div>
                    <h4 className={`text-xs font-bold mb-1 line-clamp-2 ${selectedId === threat.id ? 'text-cyber-primary' : 'text-gray-300 group-hover:text-white'}`}>
                        {threat.title}
                    </h4>
                    <div className="text-[10px] text-gray-500 flex items-center justify-between">
                        <span>{threat.source}</span>
                    </div>
                </button>
            ))}
        </div>
    );
}
