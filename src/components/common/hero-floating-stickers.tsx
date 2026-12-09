"use client";

import { motion } from "motion/react";
import {
  LightbulbSticker,
  MultiplySticker,
  PlusSticker,
  TargetSticker,
} from "@/components/common/kawaii-stickers";

export function HeroFloatingStickers() {
  return (
    <>
      {/* Mobile & Tablet (< 1024px): neat centered row above headline so stickers never overlap text */}
      <div
        aria-hidden="true"
        className="flex lg:hidden items-center justify-center gap-4 sm:gap-6 mb-4 pointer-events-none"
      >
        <motion.div
          animate={{ x: [-5, 5, -5], rotate: [-6, 4, -6] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <PlusSticker className="w-10 h-10 sm:w-12 sm:h-12" />
        </motion.div>
        <motion.div
          animate={{ x: [5, -5, 5], rotate: [6, -4, 6] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <LightbulbSticker className="w-10 h-10 sm:w-12 sm:h-12" />
        </motion.div>
        <motion.div
          animate={{ x: [-5, 5, -5], rotate: [-5, 5, -5] }}
          transition={{ duration: 3.9, repeat: Infinity, ease: "easeInOut" }}
        >
          <MultiplySticker className="w-10 h-10 sm:w-12 sm:h-12" />
        </motion.div>
        <motion.div
          animate={{ x: [5, -5, 5], rotate: [5, -5, 5] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <TargetSticker className="w-10 h-10 sm:w-12 sm:h-12" />
        </motion.div>
      </div>

      {/* Desktop / Wide Landscape (1024px+): symmetrically placed in outer hero margins */}
      <motion.div
        aria-hidden="true"
        className="hidden lg:block absolute left-4 xl:left-12 top-6 pointer-events-none"
        animate={{ x: [-10, 10, -10], rotate: [-6, 4, -6] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <PlusSticker className="w-14 h-14 xl:w-16 xl:h-16" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="hidden lg:block absolute right-4 xl:right-12 top-6 pointer-events-none"
        animate={{ x: [10, -10, 10], rotate: [6, -4, 6] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <LightbulbSticker className="w-14 h-14 xl:w-16 xl:h-16" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="hidden lg:block absolute left-10 xl:left-20 bottom-4 pointer-events-none"
        animate={{ x: [9, -9, 9], rotate: [-5, 5, -5] }}
        transition={{ duration: 3.9, repeat: Infinity, ease: "easeInOut" }}
      >
        <MultiplySticker className="w-14 h-14 xl:w-16 xl:h-16" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="hidden lg:block absolute right-10 xl:right-20 bottom-4 pointer-events-none"
        animate={{ x: [-9, 9, -9], rotate: [5, -5, 5] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <TargetSticker className="w-14 h-14 xl:w-16 xl:h-16" />
      </motion.div>
    </>
  );
}
