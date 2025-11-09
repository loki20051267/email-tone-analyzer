import { Tone, RewriteStyle, ToneBreakdown, Emotion } from '../types';
import { TONES } from '../constants';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Calls the Gemini API to detect the tone, breakdown, and emotion of an email.
 * @param emailText The text of the email to analyze.
 * @returns A promise that resolves to an object with tone, breakdown, and emotion.
 */
export const detectTone = async (emailText: string): Promise<{ primaryTone: Tone; toneBreakdown: ToneBreakdown; emotion: Emotion }> => {
  try {
    const prompt = `Analyze the tone and emotion of the following email. Provide your analysis in a JSON object with three keys:
1. "primaryTone": The single most dominant tone. Must be one of: ${TONES.join(', ')}.
2. "toneBreakdown": An object where keys are the five tones (${TONES.join(', ')}) and values are the percentage (0-100) of that tone detected. The percentages must sum to 100.
3. "emotion": An object with two keys: "label" (a short, descriptive emotion like 'Confident', 'Frustrated', 'Neutral') and "emoji" (a single emoji that best represents the emotion).

Email:
---
${emailText}
---
`;

    const response = await ai.models.generateContent({
       model: "gemini-2.5-flash",
       contents: prompt,
       config: {
         responseMimeType: "application/json",
         responseSchema: {
            type: Type.OBJECT,
            properties: {
              primaryTone: { type: Type.STRING, enum: TONES },
              toneBreakdown: {
                type: Type.OBJECT,
                properties: {
                  [Tone.Formal]: { type: Type.NUMBER },
                  [Tone.Casual]: { type: Type.NUMBER },
                  [Tone.Polite]: { type: Type.NUMBER },
                  [Tone.Rude]: { type: Type.NUMBER },
                  [Tone.PassiveAggressive]: { type: Type.NUMBER },
                },
                required: TONES,
              },
              emotion: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  emoji: { type: Type.STRING },
                },
                required: ['label', 'emoji'],
              }
            },
            required: ['primaryTone', 'toneBreakdown', 'emotion'],
          },
       },
    });

    const result = JSON.parse(response.text);
    return {
      primaryTone: result.primaryTone,
      toneBreakdown: result.toneBreakdown,
      emotion: result.emotion,
    };
  } catch (error) {
    console.error('Error detecting tone with Gemini API:', error);
    throw new Error('Failed to analyze tone. The AI may be busy. Please try again.');
  }
};

/**
 * Calls the Gemini API to rewrite an email in a specific tone and style.
 * @param emailText The original email text.
 * @param targetTone The desired tone for the rewritten email.
 * @param rewriteStyle The desired style for the rewritten email.
 * @returns A promise that resolves to the rewritten email text.
 */
export const rewriteEmail = async (emailText: string, targetTone: Tone, rewriteStyle: RewriteStyle): Promise<string> => {
  try {
    const prompt = `Rewrite the following email to have a "${targetTone}" tone with a style that is "${rewriteStyle}". Preserve the core message, but adjust the language, phrasing, and overall feel to match the new tone and style.
Do not add any extra explanations, introductions, or sign-offs like "Here is the rewritten email:". Just provide the rewritten email text itself, including the subject line if present in the original.

Original Email:
---
${emailText}
---
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error('Error rewriting email with Gemini API:', error);
    throw new Error('Failed to rewrite email. Please try again.');
  }
};

/**
 * Provides real-time feedback on a snippet of text.
 * @param partialText The partial text being written.
 * @returns A short feedback string.
 */
export const getRealtimeFeedback = async (partialText: string): Promise<string> => {
  if (partialText.length < 20) return ''; // Don't analyze very short text
  try {
    const prompt = `You are a real-time writing assistant. Briefly analyze the tone of the following text as it's being written. Provide a short, one-sentence hint (max 10 words) to the user. The hint should be encouraging and helpful. Example: "Sounds friendly and professional!" or "This comes across a bit strong.".

Text:
---
${partialText}
---`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    // Fail silently for real-time feedback to not interrupt user
    console.warn('Real-time feedback failed:', error);
    return '';
  }
};