"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";
import { useEffect, useRef } from "react";

interface CountingNumbersProps {
  value: number;
  suffix?: string;
  prefix?: string;
}

export function CountingNumbers({
  value,
  suffix = "",
  prefix = "",
}: CountingNumbersProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const motionValue = useMotionValue(0);
  const roundedValue = useTransform(motionValue, (latest) =>
    Math.round(latest)
  );

  useEffect(() => {
    if (inView) {
      const controls = animate(motionValue, value, { duration: 2 });
      return controls.stop;
    }
  }, [inView, motionValue, value]);

  return (
    <span ref={ref} className="relative inline-block">
      <motion.span className="dark:text-gray-100">
        {prefix}
        {roundedValue.get()}
        {suffix}
      </motion.span>
      {/* Glowing pulse effect - using a pseudo-element or separate motion div for better control */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={inView ? { opacity: 0.4, scale: 1.2 } : {}}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeOut",
        }}
        className="absolute inset-0 bg-blue-400 rounded-full -z-10 blur-md opacity-0 dark:bg-blue-600"
      />
    </span>
  );
}
