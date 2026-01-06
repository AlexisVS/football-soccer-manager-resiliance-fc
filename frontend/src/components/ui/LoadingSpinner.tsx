import { motion } from 'framer-motion';

export const LoadingSpinner = (): React.JSX.Element => {
  return (
    <div className="flex items-center justify-center min-h-[200px]">
      <motion.div
        animate={{ rotate: 360 }}
        className="w-12 h-12 border-4 border-pitch-500/30 border-t-pitch-500 rounded-full"
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  );
};
