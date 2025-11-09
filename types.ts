export enum Tone {
  Formal = 'Formal',
  Casual = 'Casual',
  Polite = 'Polite',
  Rude = 'Rude',
  PassiveAggressive = 'Passive-Aggressive',
}

// New enum for different rewrite styles
export enum RewriteStyle {
  Professional = 'Professional & Confident',
  Polite = 'Polite & Respectful',
  Friendly = 'Friendly & Casual',
  Direct = 'Short & Direct',
}

// Type for the tone breakdown chart data
export type ToneBreakdown = {
  [key in Tone]?: number;
};

// Type for emotion analysis result
export type Emotion = {
  label: string;
  emoji: string;
};

// Type for an item in the analysis history
export type HistoryItem = {
  id: string;
  inputText: string;
  rewrittenText: string;
  detectedTone: Tone;
  targetTone: Tone;
  rewriteStyle: RewriteStyle;
  toneBreakdown: ToneBreakdown;
  emotion: Emotion;
  timestamp: number;
};