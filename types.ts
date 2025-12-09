export interface Epigenetics {
    source_confidence: number;
    temporal_validity: string;
    cost_multiplier: number;
}

export interface Nucleotide {
    id: string;
    niche: 'LOGOS' | 'PATHOS' | 'ETHOS';
    axiom_compressed: string;
    epigenetics: Epigenetics;
    timestamp: number;
}

export interface Block {
    index: number;
    prev: string;
    data: string;
    hash: string;
    timestamp: number;
}

export interface SystemLog {
    id: string;
    timestamp: number;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'system';
}

export enum ProcessStage {
    IDLE = 'IDLE',
    PERCEPT = 'PERCEPT',
    PREDICT = 'PREDICT',
    EVAL = 'EVAL',
    REFLECT = 'REFLECT',
    ARBITER = 'ARBITER'
}

export interface EconomyState {
    credits: number;
    maxCredits: number;
    history: { time: string; value: number }[];
}

export interface ShieldShard {
    id: string;
    hash: string;
    node: number;
}