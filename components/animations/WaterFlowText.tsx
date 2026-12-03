"use client";

import React, { useRef, useEffect } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
  MotionValue,
} from "framer-motion";

interface WaterFlowTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  /** Scroll offset range for the flow animation. Defaults to ["start 95%", "start 72%"] */
  offset?: [string, string];
  /** Optional subtle wave drift direction */
  direction?: "left" | "right";
  /** Optional external MotionValue (0..1) to drive the flow from a parent scroll container */
  externalProgress?: MotionValue<number>;
}

/**
 * Scroll-scrubbed "water flow" text reveal inspired by masked word-splitting.
 * Each word glides, unblurs, and ripples into place smoothly as the user scrolls.
 */
export default function WaterFlowText({
  text,
  as: Tag = "p",
  className = "",
  offset = ["start 95%", "start 72%"],
  direction = "left",
  externalProgress,
}: WaterFlowTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    offset: offset as any,
  });

  const targetProgress = useMotionValue(0);

  useEffect(() => {
    if (externalProgress) {
      const syncExternal = () => {
        targetProgress.set(externalProgress.get());
      };
      syncExternal();
      const unsub = externalProgress.on("change", syncExternal);
      return () => unsub();
    }

    const syncProgress = () => {
      if (!containerRef.current) return;

      const atPageBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 16;

      if (atPageBottom) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          targetProgress.set(1);
          return;
        }
      }

      targetProgress.set(scrollYProgress.get());
    };

    syncProgress();
    const unsubscribe = scrollYProgress.on("change", syncProgress);
    window.addEventListener("scroll", syncProgress, { passive: true });
    window.addEventListener("resize", syncProgress, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener("scroll", syncProgress);
      window.removeEventListener("resize", syncProgress);
    };
  }, [scrollYProgress, targetProgress, externalProgress]);

  const smoothProgress = useSpring(targetProgress, {
    stiffness: 75,
    damping: 22,
    restDelta: 0.001,
  });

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
                progress={smoothProgress}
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
