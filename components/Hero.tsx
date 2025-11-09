import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tone, RewriteStyle, ToneBreakdown, Emotion, HistoryItem } from '../types';
import { SAMPLE_EMAIL, TONES, REWRITE_STYLES } from '../constants';
import { detectTone, rewriteEmail, getRealtimeFeedback } from '../services/geminiService';
import Spinner from './icons/Spinner';
import ToneChart from './ToneChart';
import CopyIcon from './icons/CopyIcon';
import DownloadIcon from './icons/DownloadIcon';

// FIX: Declare jspdf on window to fix TypeScript error for CDN-loaded library.
declare global {
  interface Window {
    jspdf: any;
  }
}

// Debounce hook for real-time feedback
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

interface HeroProps {
  history: HistoryItem[];
  onHistoryChange: (history: HistoryItem[]) => void;
  // FIX: Accept theme as a prop.
  theme: string;
}

const Hero: React.FC<HeroProps> = ({ history, onHistoryChange, theme }) => {
  const [inputText, setInputText] = useState<string>(SAMPLE_EMAIL);
  const [targetTone, setTargetTone] = useState<Tone>(Tone.Polite);
  const [rewriteStyle, setRewriteStyle] = useState<RewriteStyle>(RewriteStyle.Professional);
  
  const [detectedTone, setDetectedTone] = useState<Tone | null>(null);
  const [toneBreakdown, setToneBreakdown] = useState<ToneBreakdown | null>(null);
  const [emotion, setEmotion] = useState<Emotion | null>(null);
  const [rewrittenText, setRewrittenText] = useState<string>('');
  
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [isRewriting, setIsRewriting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [realtimeHint, setRealtimeHint] = useState<string>('');
  const debouncedInputText = useDebounce(inputText, 1500);

  // Effect for real-time tone feedback
  useEffect(() => {
    if (debouncedInputText && !isDetecting && !isRewriting) {
      getRealtimeFeedback(debouncedInputText).then(setRealtimeHint);
    }
  }, [debouncedInputText, isDetecting, isRewriting]);

  // Handler for saving analysis to history
  const saveToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    const updatedHistory = [newItem, ...history].slice(0, 5); // Keep last 5
    onHistoryChange(updatedHistory);
    localStorage.setItem('toneAnalyzerHistory', JSON.stringify(updatedHistory));
  };

  const handleDetectTone = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to analyze.');
      return;
    }
    setError(null);
    setIsDetecting(true);
    setDetectedTone(null);
    setToneBreakdown(null);
    setEmotion(null);
    try {
      const { primaryTone, toneBreakdown, emotion } = await detectTone(inputText);
      setDetectedTone(primaryTone);
      setToneBreakdown(toneBreakdown);
      setEmotion(emotion);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to detect tone. Please try again.');
    } finally {
      setIsDetecting(false);
    }
  };

  const handleRewriteEmail = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to rewrite.');
      return;
    }
    setError(null);
    setIsRewriting(true);
    setRewrittenText('');
    try {
      const result = await rewriteEmail(inputText, targetTone, rewriteStyle);
      setRewrittenText(result);
      if (detectedTone && toneBreakdown && emotion) {
        saveToHistory({ inputText, rewrittenText: result, detectedTone, targetTone, rewriteStyle, toneBreakdown, emotion });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to rewrite email. Please try again.');
    } finally {
      setIsRewriting(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(rewrittenText);
    // Add a visual confirmation if desired
  };

  const handleDownload = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(rewrittenText, 10, 10);
    doc.save('rewritten-email.pdf');
  };

  const ToneBadge: React.FC<{ tone: Tone }> = ({ tone }) => {
    const toneColors: { [key in Tone]: string } = {
      [Tone.Formal]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
      [Tone.Casual]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
      [Tone.Polite]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300',
      [Tone.Rude]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
      [Tone.PassiveAggressive]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    };
    return (
      <span className={`px-3 py-1 text-sm font-medium rounded-full ${toneColors[tone]}`}>
        {tone}
      </span>
    );
  };
  
  const loadingText = isDetecting ? 'AI is evaluating tone...' : isRewriting ? 'AI is crafting your email...' : '';

  return (
    <section id="demo" className="container mx-auto px-6 py-16 md:py-24 text-center">
      <motion.h1 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-4xl md:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight"
      >
        Transform Your Emails
        <br />
        <span className="text-indigo-600 dark:text-indigo-400">Detect. Refine. Perfect.</span>
      </motion.h1>
      <motion.p 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-4 text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"
      >
        Analyze tone. Rewrite instantly. Communicate better.
      </motion.p>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-12 max-w-5xl mx-auto bg-white dark:bg-slate-800/50 p-6 md:p-8 rounded-2xl shadow-2xl shadow-indigo-100/50 dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col relative">
            <label htmlFor="input-email" className="text-left font-semibold mb-2 text-gray-700 dark:text-gray-300">Your Email</label>
            <textarea
              id="input-email"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your email here..."
              className="w-full h-64 md:h-80 p-4 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow duration-200 text-sm resize-none"
            />
            <AnimatePresence>
            {realtimeHint && (
              <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="absolute bottom-2 right-2 text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-md">
                {realtimeHint}
              </motion.div>
            )}
            </AnimatePresence>
          </div>
          <div className="flex flex-col">
            <label htmlFor="output-email" className="text-left font-semibold mb-2 text-gray-700 dark:text-gray-300">Rewritten Email</label>
            <div className="relative w-full h-64 md:h-80 p-4 border border-gray-200 dark:border-slate-600 rounded-xl bg-gray-50 dark:bg-slate-800 text-sm text-left overflow-y-auto">
              {isRewriting ? (
                <div className="flex items-center justify-center h-full">
                  <Spinner />
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{rewrittenText || 'Your rewritten email will appear here...'}</p>
              )}
            </div>
            <AnimatePresence>
            {rewrittenText && !isRewriting && (
              <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="flex items-center gap-2 mt-2 self-end">
                <button onClick={handleCopy} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"><CopyIcon /></button>
                <button onClick={handleDownload} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"><DownloadIcon /></button>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </div>

        {error && <div className="mt-4 text-red-500 dark:text-red-400">{error}</div>}

        <div className="mt-6 flex flex-col md:flex-row items-center justify-center flex-wrap gap-4 md:gap-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400 font-medium">Rewrite Style:</span>
            <select
              value={rewriteStyle}
              onChange={(e) => setRewriteStyle(e.target.value as RewriteStyle)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {REWRITE_STYLES.map(style => <option key={style} value={style}>{style}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400 font-medium">Target Tone:</span>
            <select
              value={targetTone}
              onChange={(e) => setTargetTone(e.target.value as Tone)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {TONES.map(tone => <option key={tone} value={tone}>{tone}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
           <button
            onClick={handleDetectTone}
            disabled={isDetecting || isRewriting}
            className="flex items-center justify-center w-40 h-12 px-6 font-semibold rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-slate-600 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isDetecting ? <Spinner /> : 'Analyze Tone'}
          </button>
          <button
            onClick={handleRewriteEmail}
            disabled={isDetecting || isRewriting}
            className="flex items-center justify-center w-40 h-12 px-6 font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
          >
            {isRewriting ? <Spinner /> : 'Rewrite Email'}
          </button>
        </div>
        
        <AnimatePresence>
        {(isDetecting || isRewriting) && (
          <motion.p initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="mt-4 text-sm text-gray-500 dark:text-gray-400">{loadingText}</motion.p>
        )}
        </AnimatePresence>

        <AnimatePresence>
          {(detectedTone || toneBreakdown || emotion) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-8 pt-6 border-t border-gray-200 dark:border-slate-700"
            >
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Analysis Results</h3>
              <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="flex flex-col items-center gap-4">
                      {detectedTone && <>
                        <span className="font-semibold text-gray-600 dark:text-gray-400">Primary Tone: </span>
                        <ToneBadge tone={detectedTone} />
                      </>}
                      {emotion && 
                        <div className="mt-2 text-center">
                          <p className="text-5xl">{emotion.emoji}</p>
                          <p className="font-semibold text-gray-600 dark:text-gray-400 mt-1">{emotion.label}</p>
                        </div>
                      }
                  </div>
                  {toneBreakdown && (
                      <div className="w-full h-64">
                          {/* FIX: Pass theme to ToneChart to make it reactive. */}
                          <ToneChart data={toneBreakdown} theme={theme} />
                      </div>
                  )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};

export default Hero;