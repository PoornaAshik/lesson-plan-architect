import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface SectionCardProps {
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({ title, children, icon }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      {/* Card - Click to Open Modal */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        onClick={() => setIsModalOpen(true)}
        className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500 group cursor-pointer"
      >
        <div className="flex items-center gap-4">
          {icon && (
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-500">
              {icon}
            </div>
          )}
          <h3 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h3>
        </div>
        <p className="text-sm text-slate-500 mt-4">Click to view details →</p>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            >
              <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden">
                {/* Modal Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {icon && (
                      <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm text-white flex items-center justify-center">
                        {icon}
                      </div>
                    )}
                    <h2 className="text-2xl font-bold text-white">{title}</h2>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white flex items-center justify-center transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-8 overflow-y-auto max-h-[calc(85vh-100px)]">
                  <div className="prose prose-lg max-w-none prose-headings:text-indigo-900 prose-h3:text-xl prose-h3:font-bold prose-h3:mt-6 prose-h3:mb-3 prose-p:text-slate-700 prose-strong:text-indigo-700 prose-strong:font-semibold prose-ul:space-y-2 prose-li:text-slate-700">
                    <ReactMarkdown
                      components={{
                        ul: ({ node, ...props }) => (
                          <ul className="space-y-2 my-4" {...props} />
                        ),
                        li: ({ node, ...props }) => (
                          <li className="flex items-start gap-3 text-slate-700 leading-relaxed">
                            <span className="text-indigo-500 font-bold mt-1">•</span>
                            <span className="flex-1">{props.children}</span>
                          </li>
                        ),
                        strong: ({ node, ...props }) => (
                          <strong className="text-indigo-700 font-semibold bg-indigo-50 px-1 rounded" {...props} />
                        ),
                        p: ({ node, ...props }) => (
                          <p className="text-slate-700 leading-relaxed mb-3" {...props} />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3 className="text-xl font-bold text-indigo-900 mt-6 mb-3 border-b-2 border-indigo-200 pb-2" {...props} />
                        ),
                      }}
                    >
                      {String(children)}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default SectionCard;
