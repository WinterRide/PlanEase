import { AnimatePresence, motion } from "framer-motion";

// Default Modal Template
  interface DefaultModalProps {
    isOpen: boolean;
    onClose?: (() => void) | null;
    children: React.ReactNode;
    className?: string;
  }

  export function DefaultModal({ isOpen, onClose, children, className = "max-w-lg" }: DefaultModalProps) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50"
            onClick={() => onClose?.()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className={`rounded-lg w-[85%] max-h-[85vh] ${className} border-2 px-10 py-6 flex flex-col items-center text-center`}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }