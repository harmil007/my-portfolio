"use client";

import React, { useRef, useEffect } from "react";
import {
  motion,
  animate,
  useInView,
  useTransform,
  useMotionValue,
  useReducedMotion,
  MotionValue,
} from "framer-motion";

interface WaterFlowTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  /** Optional subtle wave drift direction */
  direction?: "left" | "right";
  /** Duration of the water-flow ripple once in view (seconds) */
  duration?: number;
}

/**
 * In-view "water flow" text reveal.
 * As soon as the element enters the viewport, each word glides, unblurs,
 * and ripples into crisp focus smoothly to completion.
 */
export default function WaterFlowText({
  text,
  as: Tag = "p",
  className = "",
  direction = "left",
  duration = 0.85,
}: WaterFlowTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(containerRef, {
    once: false,
    amount: 0.1,
  });

  const progress = useMotionValue(0);

  useEffect(() => {
    if (shouldReduceMotion) {
      progress.set(1);
      return;
    }

    if (isInView) {
      const controls = animate(progress, 1, {
        duration,
        ease: [0.22, 1, 0.36, 1],
      });
      return () => controls.stop();
    } else {
      progress.stop();
      progress.set(0);
    }
  }, [isInView, progress, duration, shouldReduceMotion]);

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  const words = text.split(" ");

  return (
    <div ref={containerRef} className="w-full">
      <Tag className={className}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true" className="inline">
          {words.map((word, index) => (
            <React.Fragment key={`${word}-${index}`}>
              <FlowWord
                word={word}
                index={index}
                total={words.length}
                progress={progress}
                direction={direction}
              />
              {index < words.length - 1 ? " " : null}
            </React.Fragment>
          ))}
        </span>
      </Tag>
    </div>
  );
}

interface FlowWordProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  direction: "left" | "right";
}

function FlowWord({
  word,
  index,
  total,
  progress,
  direction,
}: FlowWordProps) {
  // Overlapping staggered window across [0, 1] so words ripple like a water current
  const span = 0.42;
  const maxStart = 1 - span;
  const start = total > 1 ? (index / (total - 1)) * maxStart : 0;
  const end = Math.min(1, start + span);

  const y = useTransform(progress, [start, end], [20, 0]);
  const x = useTransform(
    progress,
    [start, end],
    [direction === "left" ? -10 : 10, 0]
  );
  const opacity = useTransform(progress, [start, end], [0.15, 1]);
  const blurValue = useTransform(progress, [start, end], [4, 0]);
  const filter = useTransform(blurValue, (v) =>
    v <= 0.05 ? "none" : `blur(${v.toFixed(2)}px)`
  );

  return (
    <motion.span
      style={{ y, x, opacity, filter }}
      className="inline-block will-change-transform"
    >
      {word}
    </motion.span>
  );
}
