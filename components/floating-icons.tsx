"use client";

import { motion } from "framer-motion";
import { Key, Phone, BookOpen, Briefcase, Wallet } from "lucide-react";
import React, { useState, useEffect } from "react";

const icons = [
  { icon: Key, size: 24 },
  { icon: Phone, size: 20 },
  { icon: BookOpen, size: 28 },
  { icon: Briefcase, size: 22 },
  { icon: Wallet, size: 26 },
];

// Memoize the FloatingIcon component to avoid unnecessary re-renders
const FloatingIcon = React.memo(
  ({
    Icon,
    size,
    delay,
    duration,
    initialY,
    initialX,
    top,
    left,
  }: {
    Icon: React.ElementType;
    size: number;
    delay: number;
    duration: number;
    initialY: number;
    initialX: number;
    top: string;
    left: string;
  }) => {
    return (
      <motion.div
        initial={{ opacity: 0, y: initialY, x: initialX }}
        animate={{
          opacity: [0, 0.1, 0.05, 0],
          y: [
            null,
            initialY + (Math.random() * 200 - 100),
            initialY + (Math.random() * 200 - 100),
            null,
          ],
          x: [
            null,
            initialX + (Math.random() * 200 - 100),
            initialX + (Math.random() * 200 - 100),
            null,
          ],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: duration,
          repeat: Infinity,
          repeatType: "loop",
          ease: "easeInOut",
          delay: delay,
        }}
        style={{
          position: "absolute",
          top: top,
          left: left,
          pointerEvents: "none",
        }}
      >
        <Icon
          size={size}
          className="text-blue-500 opacity-20 dark:text-blue-300 dark:opacity-10"
        />
      </motion.div>
    );
  }
);
FloatingIcon.displayName = "FloatingIcon";

export function FloatingIcons({ count = 15 }: { count?: number }) {
  const [mounted, setMounted] = useState(false);
  const [iconProps, setIconProps] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    // Generate random properties for icons only on the client side
    const generatedProps = Array.from({ length: count }).map(() => {
      const Icon = icons[Math.floor(Math.random() * icons.length)];
      return {
        Icon: Icon.icon,
        size: Icon.size,
        delay: Math.random() * 5,
        duration: Math.random() * 10 + 10,
        initialY: Math.random() * 200 - 100,
        initialX: Math.random() * 200 - 100,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
      };
    });
    setIconProps(generatedProps);
  }, [count]);

  if (!mounted) {
    return null; // Don't render on the server
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      {iconProps.map((props, i) => (
        <FloatingIcon key={i} {...props} />
      ))}
    </div>
  );
}
