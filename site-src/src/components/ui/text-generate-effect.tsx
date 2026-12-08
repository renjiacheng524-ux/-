"use client";
import { useEffect } from "react";
import { motion, stagger, useAnimate, useInView } from "motion/react";
import { cn } from "@/lib/utils";

export const TextGenerateEffect = ({
  words,
  segments,
  className,
  textClassName,
  filter = true,
  duration = 0.38,
}: {
  words?: string;
  segments?: string[];
  className?: string;
  textClassName?: string;
  filter?: boolean;
  duration?: number;
}) => {
  const [scope, animate] = useAnimate();
  const isInView = useInView(scope, { once: true, margin: "0px" });
  const tokens = segments && segments.length > 0 ? segments : (words || "").split(" ");

  useEffect(() => {
    if (!isInView) return;
    animate(
      "span",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
      },
      {
        duration: duration || 0.38,
        delay: stagger(segments ? 0.055 : 0.04),
      },
    );
  }, [isInView, animate, duration, filter, segments]);

  return (
    <div className={cn("font-medium", className)}>
      <div className={cn("text-white/90 text-2xl leading-relaxed tracking-tight", textClassName)}>
        <motion.div ref={scope}>
          {tokens.map((token, idx) => (
            <motion.span
              key={`${idx}-${token.slice(0, 6)}`}
              className="opacity-0 inline"
              style={{
                filter: filter ? "blur(10px)" : "none",
              }}
            >
              {token}
              {segments ? "" : " "}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
