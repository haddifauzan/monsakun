"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { playSound, type StudentSfxName } from "@/lib/student-sound";

type SoundLinkProps = ComponentProps<typeof Link> & {
  sound?: StudentSfxName;
};

export function SoundLink({
  sound = "click",
  onClick,
  ...props
}: SoundLinkProps) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        playSound(sound);
        onClick?.(event);
      }}
    />
  );
}
