import type { CSSProperties } from "react";
import type { MediaImage } from "@/lib/media";

type Props = {
  image: MediaImage;
  sizes: string;
  className?: string;
  alt?: string;
  priority?: boolean;
  /** Fill the parent box (object-cover) instead of keeping intrinsic size. */
  fill?: boolean;
  style?: CSSProperties;
};

/** Responsive WebP image with a blurred placeholder while it loads. */
export function Picture({ image, sizes, className = "", alt, priority, fill, style }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- variants are pre-generated, the optimizer is off
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt ?? image.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={`${fill ? "h-full w-full object-cover" : "h-auto w-full"} ${className}`}
      style={{
        backgroundImage: `url(${image.placeholder})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        ...style,
      }}
    />
  );
}
