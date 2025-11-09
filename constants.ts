import { RewriteStyle } from "./types";

export const SAMPLE_EMAIL = `Subject: Quick Question

John,

Just checking in to see if you had a chance to look at the report I sent over on Monday. I need your feedback on it ASAP because the deadline is tomorrow.

Let me know.

Thanks,
Sarah`;

export const TONES = ['Formal', 'Casual', 'Polite', 'Rude', 'Passive-Aggressive'];

// New constant for rewrite style options
export const REWRITE_STYLES = Object.values(RewriteStyle);