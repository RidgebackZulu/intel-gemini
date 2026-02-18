'use client';

import React from 'react';
import { Terminal, Shield, Activity, Settings } from 'lucide-react';

export default function CyberShell({
    children,
    sidebar,
}: {
    children: React.ReactNode;
    sidebar?: React.ReactNode;
}) {
    return (
        <div className="h-screen flex flex-col relative scanlines">
            {/* CRT Overlay */}
            <div className="crt-overlay pointer-events-none fixed inset-0 z-50"></div>

            {/* Top Bar */}
            <header className="h-14 border-b border-cyber-primary/30 bg-black/80 flex items-center px-4 justify-between backdrop-blur-sm z-40 sticky top-0">
                <div className="flex items-center gap-2 text-cyber-primary">
                    <Shield className="w-6 h-6 animate-pulse" />
                    <h1 className="text-xl font-bold tracking-widest uppercase text-neon-green">
                        Intel<span className="text-white">Gemini</span> // <span className="text-xs align-middle text-cyber-secondary">THREAT_FEED_V1</span>
                    </h1>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono text-cyber-secondary">
                    <div className="flex items-center gap-1">
                        <Activity className="w-4 h-4" />
                        <span>SYS_STATUS: ONLINE</span>
                    </div>
                    <div className="text-cyber-alert animate-pulse">
                        LIVE_FEED_ACTIVE
                    </div>
                </div>
            </header>

            {/* Main Layout */}
            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar (Threat Feed) */}
                <aside className="w-[400px] flex-shrink-0 border-r border-cyber-primary/30 bg-black/90 flex flex-col relative z-30 hidden md:flex">
                    <div className="p-2 border-b border-cyber-primary/20 bg-cyber-panel/50">
                        <h2 className="text-xs font-bold text-cyber-secondary flex items-center gap-2">
                            <Terminal className="w-3 h-3" />
                            INCOMING_TRANSMISSION
                        </h2>
                    </div>
                    <div className="flex-1 overflow-y-auto overflow-x-hidden p-0 no-scrollbar">
                        {sidebar}
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto p-4 bg-background/50 relative z-10 no-scrollbar">
                    {children}
                </main>
            </div>

            {/* Footer / Status Bar */}
            <footer className="h-6 border-t border-cyber-primary/30 bg-black flex items-center px-4 justify-between text-[10px] text-gray-500 uppercase tracking-wider z-40">
                <span>Unit: GEMINI-01</span>
                <span>Secure Connection: ENCRYPTED</span>
            </footer>
        </div>
    );
}
