import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

interface ResultPreviewProps {
  children: ReactNode;
  mobileDetailsClassName: string;
  revealed: boolean;
  sectionVariants: Variants;
  skeleton: ReactNode;
}

export function ResultPreview({
  children,
  mobileDetailsClassName,
  revealed,
  sectionVariants,
  skeleton,
}: ResultPreviewProps) {
  return (
    <div id="preview-section" className={`order-2 w-full min-w-0 z-10 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start ${mobileDetailsClassName}`}>
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div key="skeleton-preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {skeleton}
          </motion.div>
        ) : (
          <motion.div
            key="real-preview"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-3"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
