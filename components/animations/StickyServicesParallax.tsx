"use client";

import React, { useRef, useState, useEffect, useLayoutEffect, useCallback } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import WaterFlowText from "@/components/animations/WaterFlowText";
import { getAccent } from "@/lib/palette";
import { Code2, LayoutDashboard, PenTool, Gauge, Cpu } from "lucide-react";

const SERVICE_ICONS = [Code2, LayoutDashboard, PenTool, Gauge, Cpu];

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface ServiceItem {
  title: string;
  description: string;
  badge?: string;
}

interface StickyServicesParallaxProps {
  items: ServiceItem[];
  sectionTitle?: string;
}

export default function StickyServicesParallax({
  items,
  sectionTitle = "Services & Capabilities",
}: StickyServicesParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const firstCardRef = useRef<HTMLDivElement>(null);
  const lastCardRef = useRef<HTMLDivElement>(null);

  const shouldReduceMotion = useReducedMotion();

  // Dynamic distance offsets state
  const [offsets, setOffsets] = useState<{ startX: number; endX: number }>({
    startX: -1400,
    endX: 48,
  });

  // Track vertical scroll progress of this sticky section [0, 1]
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Silky smooth spring-damped progress without jitter or stutter
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  // Measure and calculate exact horizontal travel distance dynamically
  const calculateDistance = useCallback(() => {
    if (!trackRef.current || !headerRef.current) {
      return;
    }

    const headerRect = headerRef.current.getBoundingClientRect();
    const alignLeft = Math.max(16, headerRect.left);
    const alignRight = Math.min(window.innerWidth - 16, headerRect.right);

    if (firstCardRef.current && lastCardRef.current) {
      const trackRect = trackRef.current.getBoundingClientRect();
      const firstCardRect = firstCardRef.current.getBoundingClientRect();
      const lastCardRect = lastCardRef.current.getBoundingClientRect();

      // In standard flex-row (01 -> 05 left to right):
      // startX aligns firstCard (01) at alignLeft so 01, 02, 03 fill the viewport at progress = 0.
      // endX aligns lastCard (05) at alignRight so cards glide leftward until 05 rests in view.
      const firstCardLeftOffset = firstCardRect.left - trackRect.left;
      const lastCardRightOffset = lastCardRect.right - trackRect.left;

      const startX = alignLeft - firstCardLeftOffset;
      const endX = alignRight - lastCardRightOffset;

      setOffsets({ startX, endX });
    } else {
      // Dynamic fallback based on scrollWidth and viewport width
      const scrollWidth = trackRef.current.scrollWidth;
      const totalDistance = Math.max(0, scrollWidth - (alignRight - alignLeft));

      setOffsets({
        startX: alignLeft,
        endX: alignLeft - totalDistance,
      });
    }
  }, []);

  // Update measurements synchronously before paint on mount, and on resize
  useIsomorphicLayoutEffect(() => {
    calculateDistance();
  }, [calculateDistance, items.length]);

  useEffect(() => {
    calculateDistance();

    const handleResize = () => {
      calculateDistance();
    };

    window.addEventListener("resize", handleResize);

    // ResizeObserver monitors container dimension updates
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      observer = new ResizeObserver(() => {
        calculateDistance();
      });
      observer.observe(containerRef.current);
      if (trackRef.current) {
        observer.observe(trackRef.current);
      }
    }

    // Secondary measurement passes after fonts, styles, and images settle
    const timer1 = setTimeout(calculateDistance, 50);
    const timer2 = setTimeout(calculateDistance, 200);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (observer) observer.disconnect();
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [calculateDistance, items.length]);

  // Map scroll progress to horizontal translateX movement
  // Starts resting from 0 to 0.04, glides smoothly from 0.04 to 0.92, rests from 0.92 to 1.0 before unpinning
  const x = useTransform(
    smoothProgress,
    [0, 0.04, 0.92, 1],
    [offsets.startX, offsets.startX, offsets.endX, offsets.endX]
  );

  // If user prefers reduced motion, render an accessible responsive card list
  if (shouldReduceMotion) {
    return (
      <section
        id="services"
        className="relative py-20 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6"
      >
        <div className="mb-10">
          <h2 className="text-3xl font-bold tracking-tight mb-2">
            {sectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Explore my core services and development capabilities
          </p>
          <div className="mt-4 h-[1px] w-full bg-border/40" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, index) => {
            const accent = getAccent(index);
            return (
              <div
                key={item.title}
                className={`p-7 rounded-2xl bg-card border border-border/30 shadow-neo-raised ${accent.hoverBorder} transition-all duration-300`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${accent.badge}`}
                  >
                    0{index + 1}
                  </span>
                  {item.badge && (
                    <span className="text-xs font-mono text-muted-foreground">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      id="services"
      className="relative min-h-[300vh] bg-transparent overflow-x-clip"
    >
      {/* Sticky Viewport Frame pinned at the top while user scrolls vertically */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between overflow-hidden pt-20 pb-8 px-0 sm:px-2">
        {/* Ambient Glow background */}
        <div className="pointer-events-none absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[520px] w-[520px] rounded-full bg-primary/10 blur-[140px]" />

        {/* Section Header */}
        <div
          ref={headerRef}
          className="mx-auto w-full max-w-6xl px-4 sm:px-6 z-20 shrink-0 select-none"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <div>
              <WaterFlowText
                as="h2"
                text={sectionTitle}
                className="text-3xl font-bold tracking-tight mb-2"
              />
              <p className="text-sm sm:text-base text-muted-foreground">
                Explore my core services and development capabilities
              </p>
            </div>

            {/* Visual scroll progress indicator */}
            <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground pb-1">
              <span className="text-primary font-semibold">01</span>
              <div className="w-24 sm:w-36 h-1.5 bg-border/40 rounded-full overflow-hidden">
                <motion.div
                  style={{ scaleX: smoothProgress, transformOrigin: "left" }}
                  className="h-full w-full bg-primary rounded-full"
                />
              </div>
              <span>0{items.length}</span>
            </div>
          </div>
          <div className="mt-4 h-[1px] w-full bg-border/40" />
        </div>

        {/* Horizontal Card Track Area */}
        <div className="relative w-full flex-1 flex items-center overflow-hidden py-4 my-auto">
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex flex-row w-max items-center gap-6 sm:gap-8 will-change-transform pr-4 pl-4 sm:pr-6 sm:pl-6"
          >
            {items.map((item, index) => {
              const isFirst = index === 0;
              const isLast = index === items.length - 1;
              const accent = getAccent(index);
              const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];

              return (
                <div
                  key={item.title}
                  ref={
                    isFirst
                      ? firstCardRef
                      : isLast
                        ? lastCardRef
                        : undefined
                  }
                  className={`relative overflow-hidden w-[85vw] max-w-[340px] sm:max-w-[380px] md:max-w-[420px] p-6 sm:p-7 rounded-3xl bg-card border border-border/25 shadow-neo-raised transition-all duration-300 ${accent.hoverBorder} hover:-translate-y-1 group select-none shrink-0 flex flex-col justify-between min-h-[268px] sm:min-h-[288px]`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br ${accent.glow}`}
                  />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`size-10 rounded-full border shadow-inset-sm flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:shadow-neo-raised ${accent.iconBox}`}
                      >
                        <Icon className="size-4.5" />
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge && (
                          <span className="text-[11px] font-mono text-muted-foreground">
                            {item.badge}
                          </span>
                        )}
                        <span
                          className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border shadow-inset-sm ${accent.badge}`}
                        >
                          0{index + 1}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold mb-3 transition-colors text-foreground">
                      {item.title}
                    </h3>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Recessed Neumorphic channel that fills on hover */}
                  <div className="relative z-10 mt-6 h-1.5 w-full rounded-full bg-sunken/70 shadow-inset-sm overflow-hidden">
                    <div
                      className={`h-full w-10 group-hover:w-full ${accent.dot} transition-all duration-500 rounded-full`}
                    />
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Section Footer Helper */}
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 z-20 shrink-0 select-none flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block size-1.5 rounded-full bg-primary animate-pulse" />
            Scroll down to glide horizontally through services
          </span>
          <span className="font-mono text-[11px] text-muted-foreground/80 hidden sm:inline">
            Pinned Horizontal Animation
          </span>
        </div>
      </div>
    </section>
  );
}
