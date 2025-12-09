import React, { useState, useEffect, useCallback } from 'react';
import { 
    Nucleotide, Block, SystemLog, ProcessStage, EconomyState, 
} from './types';
import { COSTS, INITIAL_CREDITS, RECHARGE_AMOUNT, H_THRESHOLD, DIVERSITY_THRESHOLD } from './constants';
import { engine } from './services/genesisEngine';
import { MetabolicMonitor } from './components/MetabolicMonitor';
import { Ledger } from './components/Ledger';
import { Terminal } from './components/Terminal';
import { CortexVisualizer } from './components/CortexVisualizer';
import { NucleotideGrid } from './components/NucleotideGrid';
import { InnovationsModal } from './components/InnovationsModal';
import { Cpu, ShieldCheck, Zap, Info } from 'lucide-react';

const App: React.FC = () => {
    // --- State ---
    const [logs, setLogs] = useState<SystemLog[]>([]);
    const [blocks, setBlocks] = useState<Block[]>([]);
    const [memory, setMemory] = useState<Nucleotide[]>([]);
    const [stage, setStage] = useState<ProcessStage>(ProcessStage.IDLE);
    const [showInnovations, setShowInnovations] = useState<boolean>(false);
    const [economy, setEconomy] = useState<EconomyState>({
        credits: INITIAL_CREDITS,
        maxCredits: 100,
        history: [{ time: '00:00', value: INITIAL_CREDITS }]
    });

    // --- Helpers ---
    const addLog = useCallback((message: string, type: SystemLog['type'] = 'info') => {
        setLogs(prev => [...prev, {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: Date.now(),
            message,
            type
        }]);
    }, []);

    const updateEconomy = useCallback((amount: number) => {
        setEconomy(prev => {
            const newValue = Math.max(0, Math.min(prev.maxCredits, prev.credits + amount));
            const newHistory = [...prev.history, { 
                time: new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }), 
                value: newValue 
            }].slice(-20); // Keep last 20 points
            return {
                ...prev,
                credits: newValue,
                history: newHistory
            };
        });
    }, []);

    // --- Initialization ---
    useEffect(() => {
        addLog("GENESIS v2.0 SYSTEM ACTIVATED", "system");
        addLog("Math: L_Phi | Storage: NGC/CRAID", "info");
        addLog("Security: H-Scale + Merkle Ledger", "info");
        
        // Genesis Block
        setBlocks([{
            index: 0,
            prev: "00000000",
            data: "GENESIS_BLOCK",
            hash: engine.generateHash("00000000", "GENESIS_BLOCK"),
            timestamp: Date.now()
        }]);
    }, [addLog]);

    // --- Core Cycle Logic ---
    const runCycle = async (input: string) => {
        if (stage !== ProcessStage.IDLE) return;

        addLog(`Stimulus received: "${input}"`, "info");
        
        const costs = COSTS;
        
        // 1. PERCEPT
        setStage(ProcessStage.PERCEPT);
        if (economy.credits < costs.PERCEPT) {
            addLog("METABOLIC FAILURE: Insufficient credits for PERCEPT", "error");
            setStage(ProcessStage.IDLE);
            return;
        }
        updateEconomy(-costs.PERCEPT);
        await new Promise(r => setTimeout(r, 600));

        // 2. PREDICT
        setStage(ProcessStage.PREDICT);
        if (economy.credits < costs.PREDICT) {
             addLog("METABOLIC FAILURE: Insufficient credits for PREDICT", "error");
             setStage(ProcessStage.IDLE);
             return;
        }
        updateEconomy(-costs.PREDICT);
        const prediction = `Model(${input})`;
        await new Promise(r => setTimeout(r, 600));

        // 3. EVAL
        setStage(ProcessStage.EVAL);
        if (economy.credits < costs.EVAL) {
            addLog("METABOLIC FAILURE: Insufficient credits for EVAL", "error");
            setStage(ProcessStage.IDLE);
            return;
        }
        updateEconomy(-costs.EVAL);
        
        let hScore = engine.calculateHScore();
        await new Promise(r => setTimeout(r, 600));

        // 4. REFLECT (if needed)
        setStage(ProcessStage.REFLECT);
        if (hScore < 0.6) {
            addLog("⚠️ [REFLECTOR] Surprise detected. Recalibrating...", "warning");
            if (economy.credits >= costs.REFLECT) {
                updateEconomy(-costs.REFLECT);
                hScore += 0.1; // Correction
                await new Promise(r => setTimeout(r, 800));
            } else {
                 addLog("Skipping reflection: Low Energy", "warning");
            }
        } else {
            await new Promise(r => setTimeout(r, 300)); // Quick pass
        }

        // 5. ARBITER
        setStage(ProcessStage.ARBITER);
        
        const diversity = engine.computeDiversity(memory);
        if (diversity < DIVERSITY_THRESHOLD && memory.length > 5) {
            addLog("⛔ [ARBITER] Blocked: Cognitive Monoculture Risk", "error");
        } else if (hScore >= H_THRESHOLD) {
            // Success!
            const newNiche = engine.determineNiche();
            const newNucleotide: Nucleotide = {
                id: engine.generateHash(input, Date.now().toString()),
                niche: newNiche,
                axiom_compressed: prediction,
                epigenetics: {
                    source_confidence: hScore,
                    temporal_validity: "PERMANENT",
                    cost_multiplier: 1.0
                },
                timestamp: Date.now()
            };

            setMemory(prev => [...prev, newNucleotide]);
            
            // Ledger Commit
            setBlocks(prev => {
                const lastBlock = prev[prev.length - 1];
                const newData = `DECISION:${newNucleotide.id.substring(0,8)}:H=${hScore.toFixed(2)}`;
                return [...prev, {
                    index: prev.length,
                    prev: lastBlock.hash,
                    data: newData,
                    hash: engine.generateHash(lastBlock.hash, newData),
                    timestamp: Date.now()
                }];
            });

            addLog(`✅ [ARBITER] Validated (H=${hScore.toFixed(2)}). Anchored to Ledger.`, "success");
            
            // Sharding visual feedback
            const shards = engine.createShards(newNucleotide);
            addLog(`🛡️ [CRAID] Sharded into ${shards.length} fragments across distributed nodes.`, "system");

            // Reward
            updateEconomy(RECHARGE_AMOUNT);
        } else {
             addLog(`❌ [ARBITER] Rejected (H=${hScore.toFixed(2)}). Non-harmonic.`, "error");
        }

        setStage(ProcessStage.IDLE);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 p-2 md:p-4 lg:p-6 font-sans selection:bg-cyan-500/30">
            {showInnovations && <InnovationsModal onClose={() => setShowInnovations(false)} />}
            
            {/* Top Bar */}
            <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
                <div>
                    <h1 className="text-2xl font-bold font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
                        GENESIS v2.0
                    </h1>
                    <p className="text-xs text-slate-500 font-mono">
                        PHILONOMIC SYSTEM | SINGULARITY ARCHITECTURE
                    </p>
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-mono">
                    <button 
                        onClick={() => setShowInnovations(true)}
                        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors border border-slate-700 bg-slate-800/50 px-3 py-1 rounded cursor-pointer group"
                    >
                        <Info size={14} className="group-hover:text-cyan-400 transition-colors" />
                        <span>SYSTEM INNOVATIONS</span>
                    </button>
                    
                    <div className="h-4 w-px bg-slate-700 self-center hidden md:block"></div>

                    <div className="flex items-center gap-2 text-emerald-400">
                        <ShieldCheck size={14} />
                        <span className="hidden sm:inline">CRAID: ACTIVE</span>
                    </div>
                    <div className="flex items-center gap-2 text-cyan-400">
                        <Cpu size={14} />
                        <span className="hidden sm:inline">CORTEX: ONLINE</span>
                    </div>
                    <button 
                        onClick={() => updateEconomy(10)}
                        className="flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors border border-amber-900/50 bg-amber-950/20 px-2 py-1 rounded cursor-pointer"
                        title="Emergency Recharge"
                    >
                        <Zap size={14} />
                        <span>INJECT ENERGY</span>
                    </button>
                </div>
            </header>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
                
                {/* Left Column: Stats & Cortex (3 cols) */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                    <div className="h-1/3">
                        <MetabolicMonitor economy={economy} />
                    </div>
                    <div className="h-1/3">
                        <CortexVisualizer stage={stage} />
                    </div>
                    <div className="h-1/3">
                         <NucleotideGrid memory={memory} />
                    </div>
                </div>

                {/* Middle Column: Terminal (5 cols) */}
                <div className="lg:col-span-5 h-full">
                    <Terminal 
                        logs={logs} 
                        onCommand={runCycle} 
                        isProcessing={stage !== ProcessStage.IDLE}
                        stage={stage}
                    />
                </div>

                {/* Right Column: Ledger (4 cols) */}
                <div className="lg:col-span-4 h-full">
                    <Ledger blocks={blocks} />
                </div>
            </div>
            
            {/* Mobile Overlay warning if screen too small (optional, but good for UX) */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-900 p-2 text-[10px] text-center text-slate-500 border-t border-slate-800">
                Optimized for desktop displays.
            </div>
        </div>
    );
};

export default App;