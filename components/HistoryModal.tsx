import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HistoryItem, Tone } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history }) => {
  
  const backdropVariants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
  };

  const modalVariants = {
    hidden: { y: "-50px", opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: "50px", opacity: 0 },
  };
  
  const toneColors: { [key in Tone]: string } = {
    [Tone.Formal]: 'border-blue-500',
    [Tone.Casual]: 'border-green-500',
    [Tone.Polite]: 'border-indigo-500',
    [Tone.Rude]: 'border-red-500',
    [Tone.PassiveAggressive]: 'border-yellow-500',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onClick={onClose}
        >
          <motion.div
            className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col"
            variants={modalVariants}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">Analysis History</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">&times;</button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              {history.length > 0 ? (
                history.map(item => (
                  <div key={item.id} className={`p-4 rounded-lg bg-gray-50 dark:bg-slate-900/50 border-l-4 ${toneColors[item.detectedTone]}`}>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate"><strong>Original:</strong> {item.inputText}</p>
                    <p className="text-sm text-gray-800 dark:text-gray-200 mt-2 truncate"><strong>Rewritten ({item.targetTone}):</strong> {item.rewrittenText}</p>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">Your analysis history is empty.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HistoryModal;