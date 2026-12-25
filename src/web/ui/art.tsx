import type { CSSProperties } from "react";

/** Natural sizes, so that nothing moves while pictures load. */
const SIZES = {
  bubble: [320, 282],
  clipboard: [256, 320],
  desk: [1337, 992],
  envelope: [309, 221],
  hourglass: [234, 320],
  key: [866, 420],
  lens: [324, 320],
  maintainer: [684, 900],
  "maintainer-2": [610, 900],
  megaphone: [366, 285],
  mug: [267, 320],
  padlock: [260, 320],
  "presser-gift": [703, 900],
  "presser-megaphone": [776, 900],
  "presser-watch": [822, 900],
  tortoise: [993, 620],
} as const;

export type ArtName = keyof typeof SIZES;

interface Props {
  name: ArtName;
  className?: string;
  /** Empty for pictures that only decorate. */
  alt?: string;
  /** For pictures visible before scrolling. */
  eager?: boolean;
  /** How wide the picture is shown, for the browser to choose a file. */
  sizes?: string;
  style?: CSSProperties;
}

export function Art({ name, className, alt = "", eager, sizes, style }: Props) {
  const [width, height] = SIZES[name];
  const small = width > 600 && name !== "key";
  return (
    <img
      src={`/art/${name}.webp`}
      srcSet={
        small
          ? `/art/${name}-s.webp ${Math.round(width / 2)}w, /art/${name}.webp ${width}w`
          : undefined
      }
      sizes={small ? (sizes ?? "50vw") : undefined}
      width={width}
      height={height}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}
