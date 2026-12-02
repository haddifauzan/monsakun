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
      <motion.div
        aria-hidden="true"
        className="hidden sm:block absolute left-4 md:left-14 top-6 pointer-events-none"
        animate={{ x: [-10, 10, -10], rotate: [-6, 4, -6] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <PlusSticker className="w-14 h-14 md:w-16 md:h-16" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="hidden sm:block absolute right-4 md:right-14 top-4 pointer-events-none"
        animate={{ x: [10, -10, 10], rotate: [6, -4, 6] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <LightbulbSticker className="w-14 h-14 md:w-16 md:h-16" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="hidden sm:block absolute left-10 md:left-24 bottom-2 pointer-events-none"
        animate={{ x: [9, -9, 9], rotate: [-5, 5, -5] }}
        transition={{ duration: 3.9, repeat: Infinity, ease: "easeInOut" }}
      >
        <MultiplySticker className="w-14 h-14 md:w-16 md:h-16" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="hidden sm:block absolute right-10 md:right-24 bottom-2 pointer-events-none"
        animate={{ x: [-9, 9, -9], rotate: [5, -5, 5] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <TargetSticker className="w-14 h-14 md:w-16 md:h-16" />
      </motion.div>
    </>
  );
}
