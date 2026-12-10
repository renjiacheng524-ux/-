"use client";
import {
  useMotionValueEvent,
  useScroll,
  useTransform,
  motion,
} from "motion/react";
import React, { useEffect, useRef, useState } from "react";

interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

export const Timeline = ({
  data,
  heading,
  subheading,
}: {
  data: TimelineEntry[];
  heading?: React.ReactNode;
  subheading?: React.ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setHeight(el.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 10%", "end 50%"],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div
      className="w-full bg-[#0C0C10] font-sans md:px-10"
      ref={containerRef}
    >
      <div className="max-w-7xl mx-auto pt-20 pb-10 px-4 md:px-8 lg:px-10">
        {heading ?? (
          <h2 className="text-lg md:text-4xl mb-4 text-[#E8E6E1] max-w-4xl">
            大学四年成长路线与仓库目录
          </h2>
        )}
        {subheading ?? (
          <p className="text-[#9A9893] text-sm md:text-base max-w-2xl">
            从大一稳住数理与机械地基、点亮石铁大 AI Lab，到亲手跑通仓库里的 05 机器视觉、03 STM32、04 ROS 2、02 西门子 PLC 与 01 SolidWorks。
          </p>
        )}
      </div>

      <div ref={ref} className="relative max-w-7xl mx-auto pb-14">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex justify-start pt-10 md:pt-20 md:gap-10"
          >
            <div className="sticky flex flex-col md:flex-row z-20 items-center top-36 self-start max-w-xs lg:max-w-sm md:w-full">
              <div className="h-10 absolute left-3 md:left-3 w-10 rounded-full bg-[#0C0C10] flex items-center justify-center">
                <div className="h-4 w-4 rounded-full bg-[#111114] border-2 border-[#E85D2A] p-2 shadow-xs" />
              </div>
              <h3 className="hidden md:block text-xl md:pl-20 md:text-4xl font-display font-bold text-[#E8E6E1]">
                {item.title}
              </h3>
            </div>

            <div className="relative pl-20 pr-4 md:pl-4 w-full">
              <h3 className="md:hidden block text-2xl mb-4 text-left font-display font-bold text-[#E8E6E1]">
                {item.title}
              </h3>
              {item.content}
            </div>
          </div>
        ))}
        <div
          style={{
            height: height + "px",
          }}
          className="absolute md:left-8 left-8 top-0 overflow-hidden w-[2px] bg-[linear-gradient(to_bottom,var(--tw-gradient-stops))] from-transparent from-[0%] via-white/12 to-transparent to-[99%] [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]"
        >
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-[2px] bg-gradient-to-t from-[#E8E6E1] via-[#F47B4E] to-[#E85D2A] from-[0%] via-[45%] rounded-full"
          />
        </div>
      </div>
    </div>
  );
};
