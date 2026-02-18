'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save } from 'lucide-react';

export default function ConfigPanel() {
    const [softwareList, setSoftwareList] = useState('');

    useEffect(() => {
        const saved = localStorage.getItem('intel_gemini_config');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setSoftwareList(parsed.softwareList || '');
            } catch (e) { console.error("Config load error", e); }
        }
    }, []);

    const handleSave = () => {
        localStorage.setItem('intel_gemini_config', JSON.stringify({ softwareList }));
        // Optional: Trigger a toast or flash
        alert("CONFIGURATION UPDATED // STORAGE SYNCHRONIZED");
    };

    return (
        <div className="cyber-panel p-4 mb-6 relative group border border-cyber-primary/30 hover:border-cyber-primary transition-colors">
            <div className="absolute top-0 left-0 bg-cyber-primary text-black text-[10px] px-2 font-bold uppercase">
                System_Configuration
            </div>
            <div className="mt-4">
                <h3 className="text-sm text-cyber-secondary mb-2 font-mono">Target Enterprise Environment</h3>
                <p className="text-xs text-gray-400 mb-2">
                    List software and versions to monitor (line by line).
                    <br />Example: <span className="text-xs font-mono text-gray-500">Windows 11, Node.js 18, Apache Log4j</span>
                </p>
                <textarea
                    className="w-full h-32 bg-black border border-gray-700 text-green-400 font-mono text-sm p-2 focus:border-cyber-primary focus:outline-none resize-none"
                    placeholder="ENTER_SOFTWARE_MANIFEST..."
                    value={softwareList}
                    onChange={(e) => setSoftwareList(e.target.value)}
                />
                <button
                    onClick={handleSave}
                    className="mt-2 flex items-center gap-2 bg-cyber-primary/10 border border-cyber-primary text-cyber-primary px-4 py-1 text-xs hover:bg-cyber-primary hover:text-black transition-all uppercase font-bold"
                >
                    <Save className="w-3 h-3" />
                    Upload Configuration
                </button>
            </div>
        </div>
    );
}
