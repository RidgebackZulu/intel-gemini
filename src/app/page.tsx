'use client';

import React, { useState, useEffect, useCallback } from 'react';
import CyberShell from '@/components/CyberShell';
import ThreatFeed from '@/components/ThreatFeed';
import ConfigPanel from '@/components/ConfigPanel';
import { ThreatItem } from '@/lib/types';
import { fetchThreats, analyzeThreat } from '@/lib/feed-service';
import { Cpu, Globe, Share2, ExternalLink } from 'lucide-react';

export default function Dashboard() {
  const [threats, setThreats] = useState<ThreatItem[]>([]);
  const [selectedThreat, setSelectedThreat] = useState<ThreatItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<{ id: string, time: string, msg: string }[]>([]);
  const [mounted, setMounted] = useState(false);

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [{
      id: Math.random().toString(36),
      time: new Date().toLocaleTimeString(),
      msg
    }, ...prev]);
  }, []);

  useEffect(() => {
    setMounted(true);
    // Initial fetch
    fetchThreats().then(data => {
      setThreats(data);
      if (data.length > 0) setSelectedThreat(data[0]);
      setLoading(false);
      addLog('SYSTEM_BOOT_SEQUENCE_COMPLETE');
      addLog('CONNECTED_TO_THREAT_FEED_NETWORK');
    });
  }, []);

  // Auto-Match Logic
  useEffect(() => {
    if (threats.length === 0) return;

    const saved = localStorage.getItem('intel_gemini_config');
    const softwareListRaw = saved ? JSON.parse(saved).softwareList : '';
    if (!softwareListRaw) return;

    const keywords = softwareListRaw.split(/[\n,]+/).map((s: string) => s.trim().toLowerCase()).filter((s: string) => s.length > 2);
    if (keywords.length === 0) return;

    setThreats(prevThreats => {
      let hasChanges = false;
      const newThreats = prevThreats.map(t => {
        // Skip if already analyzed or matched
        if (t.ai_classification) return t;

        const text = (t.title + " " + t.content).toLowerCase();
        const matchedKeyword = keywords.find((k: string) => text.includes(k));

        if (matchedKeyword) {
          hasChanges = true;
          return {
            ...t,
            ai_classification: 'WARNING' as const, // Cast to match ThreatLevel/Type
            ai_summary: `Auto-detected keyword match: "${matchedKeyword}"`,
            relevance_score: 50
          };
        }
        return t;
      });

      if (hasChanges) {
        addLog(`AUTO_MATCH: Scanning completed. Found potential matches.`);
        return newThreats;
      }
      return prevThreats;
    });
  }, [threats.length, addLog]); // Run when threats change (e.g. initial load)

  const handleAnalyze = async () => {
    if (!selectedThreat) return;

    // Get config
    const saved = localStorage.getItem('intel_gemini_config');
    const softwareList = saved ? JSON.parse(saved).softwareList : '';

    if (!softwareList.trim()) {
      addLog("ERROR: CONFIGURATION_MISSING");
      alert("PLEASE CONFIGURE SOFTWARE LIST FIRST");
      return;
    }

    setLoading(true);
    addLog(`INITIATING_ANALYSIS: ${selectedThreat.title.substring(0, 20)}...`);

    try {
      const result = await analyzeThreat(selectedThreat, { softwareList });

      // Update local state
      const updatedThreat = {
        ...selectedThreat,
        ai_summary: result.summary,
        ai_classification: result.classification,
        relevance_score: result.relevance_score,
        user_notes: result.analysis_note
      };

      setSelectedThreat(updatedThreat);
      setThreats(prev => prev.map(t => t.id === updatedThreat.id ? updatedThreat : t));
      addLog(`ANALYSIS_COMPLETE: ${result.classification} MATCH DETECTED`);

    } catch (e) {
      console.error(e);
      addLog(`ANALYSIS_FAILED: ${String(e)}`);
      alert("ANALYSIS FAILED: " + e);
    } finally {
      setLoading(false);
    }
  };

  const copySummary = () => {
    if (selectedThreat?.ai_summary) {
      navigator.clipboard.writeText(selectedThreat.ai_summary + " - " + selectedThreat.url);
      addLog("SUMMARY_COPIED_TO_CLIPBOARD");
      alert("SUMMARY COPIED TO CLIPBOARD");
    }
  };

  if (!mounted) return null; // Prevent hydration mismatch on initial render entirely if needed, or just render shell

  return (
    <CyberShell
      sidebar={
        <ThreatFeed
          threats={threats}
          onSelect={setSelectedThreat}
          selectedId={selectedThreat?.id}
        />
      }
    >
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">

        {/* Top Section: Threat Detail & Config/AI */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main Threat Display (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            {selectedThreat ? (
              <div className={`cyber-panel p-6 relative overflow-hidden min-h-[400px] transition-colors duration-500
                 ${selectedThreat.ai_classification === 'CRITICAL' ? 'border-cyber-alert shadow-[0_0_15px_rgba(255,0,60,0.3)]' :
                  selectedThreat.ai_classification === 'WARNING' ? 'border-cyber-warning' : ''}
              `}>
                <div className="absolute top-0 right-0 p-2 opacity-50">
                  <Globe className={`w-24 h-24 animate-pulse ${selectedThreat.ai_classification === 'CRITICAL' ? 'text-cyber-alert' :
                    selectedThreat.ai_classification === 'WARNING' ? 'text-cyber-warning' : 'text-cyber-primary'
                    }`} />
                </div>

                {/* AI Badge */}
                {selectedThreat.ai_classification && (
                  <div className="mb-4">
                    <span className={`text-xl font-bold px-3 py-1 rounded border-2 tracking-widest
                            ${selectedThreat.ai_classification === 'CRITICAL' ? 'border-cyber-alert text-cyber-alert bg-cyber-alert/10 animate-pulse' :
                        selectedThreat.ai_classification === 'WARNING' ? 'border-cyber-warning text-cyber-warning bg-cyber-warning/10' :
                          'border-cyber-secondary text-cyber-secondary'}
                        `}>
                      {selectedThreat.ai_classification} MATCH
                    </span>
                  </div>
                )}

                <h2 className="text-2xl font-bold text-white mb-2 font-mono glitch-text">
                  {selectedThreat.title}
                </h2>

                <div className="flex gap-4 mb-6 text-xs text-gray-400 font-mono">
                  <span className="bg-gray-900 px-2 py-1 rounded border border-gray-700">SOURCE: {selectedThreat.source}</span>
                  <span className="bg-gray-900 px-2 py-1 rounded border border-gray-700">ID: {selectedThreat.id}</span>
                </div>

                {/* AI Summary Section */}
                {selectedThreat.ai_summary && (
                  <div className="mb-6 p-4 bg-white/5 border-l-4 border-cyber-secondary">
                    <h3 className="text-xs text-cyber-secondary mb-1 font-bold">AI SUMMARY</h3>
                    <p className="text-sm text-white font-mono">{selectedThreat.ai_summary}</p>
                  </div>
                )}

                <div className="prose prose-invert prose-sm max-w-none mb-8 border-l border-cyber-primary/30 pl-4">
                  <p className="text-gray-300 leading-relaxed font-mono whitespace-pre-wrap">
                    {selectedThreat.content}
                  </p>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="bg-cyber-primary text-black font-bold uppercase text-xs px-4 py-2 hover:bg-white transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    <Cpu className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    {loading ? 'ANALYZING...' : 'RUN AI ANALYSIS'}
                  </button>

                  {selectedThreat.ai_summary && (
                    <button onClick={copySummary} className="bg-cyber-secondary text-black font-bold uppercase text-xs px-4 py-2 hover:bg-white transition-colors flex items-center gap-2">
                      <Share2 className="w-4 h-4" /> Copy Summary
                    </button>
                  )}

                  <a href={selectedThreat.url} target="_blank" rel="noreferrer" className="border border-cyber-secondary text-cyber-secondary font-bold uppercase text-xs px-4 py-2 hover:bg-cyber-secondary/10 transition-colors flex items-center gap-2">
                    <ExternalLink className="w-4 h-4" /> Source
                  </a>
                </div>

              </div>
            ) : (
              <div className="cyber-panel p-6 flex items-center justify-center min-h-[400px] text-gray-500 font-mono animate-pulse">
                AWAITING_SELECTION...
              </div>
            )}
          </div>

          {/* Right Col: Config & Status */}
          <div className="space-y-6">
            <ConfigPanel />

            <div className="cyber-panel p-4 h-[300px] flex flex-col">
              <h3 className="text-xs font-bold text-cyber-warning mb-2 border-b border-gray-800 pb-2">
                ACTION_LOG
              </h3>
              <div className="flex-1 overflow-y-auto no-scrollbar font-mono space-y-2 p-1">
                {logs.map(log => (
                  <div key={log.id} className="flex gap-2 text-[10px] animate-pulse">
                    <span className="text-cyber-primary flex-shrink-0">{log.time}</span>
                    <span className="text-gray-400">{log.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>
    </CyberShell>
  );
}
