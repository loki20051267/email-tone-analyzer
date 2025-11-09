import React from 'react';
import GitHubIcon from './icons/GitHubIcon';
import LinkedInIcon from './icons/LinkedInIcon';
import MailIcon from './icons/MailIcon';

const Footer: React.FC = () => {
  return (
    <footer id="contact" className="bg-white dark:bg-slate-800/50 border-t border-gray-200 dark:border-slate-700">
      <div className="container mx-auto px-6 py-8 text-center text-gray-500 dark:text-gray-400">
        <div className="flex justify-center items-center space-x-2 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            <span className="text-lg font-bold text-gray-700 dark:text-white">Tone Perfect</span>
        </div>
        <div className="flex justify-center space-x-6 mt-4 mb-4">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"><GitHubIcon /></a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"><LinkedInIcon /></a>
            <a href="mailto:contact@toneperfect.com" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"><MailIcon /></a>
        </div>
        <p>&copy; {new Date().getFullYear()} Tone Perfect. All rights reserved.</p>
        <p className="text-sm mt-2">Made with 💙 by a passionate developer.</p>
      </div>
    </footer>
  );
};

export default Footer;