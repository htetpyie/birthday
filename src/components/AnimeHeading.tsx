import React from 'react';
import { motion } from 'framer-motion';

interface AnimeHeadingProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const AnimeHeading: React.FC<AnimeHeadingProps> = ({
  children,
  className = '',
  delay = 0.08,
}) => (
  <motion.h2
    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.h2>
);
