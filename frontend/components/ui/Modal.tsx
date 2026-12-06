import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const BACKDROP_VARIANTS: import('framer-motion').Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } },
  exit:    { opacity: 0, transition: { duration: 0.18, ease: 'easeIn' } },
};

const PANEL_VARIANTS: import('framer-motion').Variants = {
  hidden:  { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1], delay: 0.04 },
  },
  exit:    {
    opacity: 0,
    y: 12,
    scale: 0.98,
    transition: { duration: 0.18, ease: 'easeIn' },
  },
};

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const shouldReduceMotion = useReducedMotion();

  // Close on Escape & lock body scroll
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-root"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          onClick={onClose}
          aria-modal="true"
          role="dialog"
          aria-labelledby="modal-title"
          // Fade the whole overlay (backdrop + panel together) when reduced motion
          variants={shouldReduceMotion ? undefined : BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-[#252820]/45 backdrop-blur-sm" />

          {/* Panel */}
          <motion.div
            className="relative w-full max-w-2xl bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            variants={shouldReduceMotion ? undefined : PANEL_VARIANTS}
            // Panel uses the parent AnimatePresence but has its own variants
            // initial/animate/exit are inherited from AnimatePresence when using variants
            // We need to set them explicitly since motion.div is not a direct child of AnimatePresence
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-3.5 border-b border-[var(--border)] flex-shrink-0 bg-[var(--background-secondary)]">
              <h3
                id="modal-title"
                className="text-sm font-semibold text-[var(--text-primary)] leading-snug truncate pr-2 font-serif"
              >
                {title}
              </h3>
              <button
                onClick={onClose}
                className="flex-shrink-0 p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--border)] active:scale-95 transition-all duration-150 min-w-[28px] min-h-[28px] flex items-center justify-center"
                aria-label="Close modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
