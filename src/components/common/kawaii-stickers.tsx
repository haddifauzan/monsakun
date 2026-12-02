import type { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type StickerProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "alt"
> & {
  alt?: string;
};

function createSticker(src: string) {
  return function Sticker({
    className,
    alt = "",
    draggable = false,
    ...props
  }: StickerProps) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        aria-hidden={alt === "" ? true : undefined}
        draggable={draggable}
        className={cn("object-contain select-none", className)}
        {...props}
      />
    );
  };
}

export const StarSticker = createSticker("/stickers/star.png");
export const CalculatorSticker = createSticker("/stickers/calculator.png");
export const PencilSticker = createSticker("/stickers/pencil.png");
export const BookSticker = createSticker("/stickers/book.png");
export const PlusSticker = createSticker("/stickers/plus.png");
export const MinusSticker = createSticker("/stickers/minus.png");
export const MultiplySticker = createSticker("/stickers/multiply.png");
export const DivideSticker = createSticker("/stickers/divide.png");
export const LightbulbSticker = createSticker("/stickers/lightbulb.png");
export const TrophySticker = createSticker("/stickers/trophy.png");
export const MedalSticker = createSticker("/stickers/medal.png");
export const ChartSticker = createSticker("/stickers/chart.png");
export const ClipboardSticker = createSticker("/stickers/clipboard.png");
export const TargetSticker = createSticker("/stickers/target.png");
export const FlagSticker = createSticker("/stickers/flag.png");
