import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Footer from './components/Footer';
import HistoryModal from './components/HistoryModal';
import { HistoryItem } from './types';

const App: React.FC = () => {
  // State for dark mode
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  // State for history modal
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Effect to apply dark mode class and save preference
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  // Effect to load history from localStorage on mount
  useEffect(() => {
    const storedHistory = localStorage.getItem('toneAnalyzerHistory');
    if (storedHistory) {
      setHistory(JSON.parse(storedHistory));
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const handleUpdateHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
  };

  return (
    // FIX: Removed background colors from this container to allow the decorative gradient to show through.
    // The body tag now controls the base background color.
    <div className="min-h-screen">
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-800 dark:to-slate-900 -z-10" />
      <Navbar theme={theme} toggleTheme={toggleTheme} onHistoryClick={() => setIsHistoryOpen(true)} />
      <main>
        {/* FIX: Pass theme prop to Hero to make child components like the chart theme-aware. */}
        <Hero history={history} onHistoryChange={handleUpdateHistory} theme={theme} />
        <Features />
      </main>
      <Footer />
      <HistoryModal 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        history={history}
      />
    </div>
  );
};

export default App;