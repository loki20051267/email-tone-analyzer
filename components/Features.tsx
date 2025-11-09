import React from 'react';
// FIX: Import Variants type from framer-motion.
import { motion, Variants } from 'framer-motion';
import DetectIcon from './icons/DetectIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import RewriteIcon from './icons/RewriteIcon';
import DeliverIcon from './icons/DeliverIcon';

const Features: React.FC = () => {
    const featureItems = [
    {
      icon: <DetectIcon />,
      title: 'Detect',
      description: 'Our AI analyzes your text to accurately identify its underlying tone.',
    },
    {
      icon: <AnalyzeIcon />,
      title: 'Analyze',
      description: 'Understand the nuances of your communication and how it might be perceived.',
    },
    {
      icon: <RewriteIcon />,
      title: 'Rewrite',
      description: 'Instantly transform your message into the perfect tone for your audience.',
    },
    {
      icon: <DeliverIcon />,
      title: 'Deliver',
      description: 'Communicate with confidence, knowing your message is clear and effective.',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  // FIX: Explicitly type itemVariants with Variants to fix type inference issue with 'ease' property.
  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
      },
    },
  };

  return (
    <section id="features" className="py-20 bg-gray-50 dark:bg-slate-900">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">How It Works</h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
            A simple, four-step process to perfect your communication.
          </p>
        </div>
        <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
        >
          {featureItems.map((item, index) => (
            <motion.div 
                key={index} 
                className="text-center p-8 bg-white dark:bg-slate-800 rounded-xl shadow-lg shadow-gray-200/50 dark:shadow-slate-900/50 hover:shadow-indigo-100 dark:hover:shadow-indigo-900/50 transition-shadow duration-300"
                variants={itemVariants}
            >
              <div className="flex items-center justify-center h-16 w-16 mx-auto bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/50 dark:to-blue-900/50 rounded-full mb-6">
                {item.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">{item.title}</h3>
              <p className="text-gray-500 dark:text-gray-400">{item.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
