import Image from "next/image";

import { cn } from "@/lib/utils";

/** Channel profile picture, falling back to the name's initial. */
export function ChannelAvatar({
  name,
  url,
  size = 40,
  className,
}: {
  name: string;
  url?: string;
  size?: number;
  className?: string;
}) {
  const box = { width: size, height: size };

  if (url) {
    return (
      <Image
        src={url}
        alt=""
        width={size}
        height={size}
        className={cn("shrink-0 object-cover", className)}
        style={box}
      />
    );
  }
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-muted text-sm font-bold text-muted-foreground",
        className,
      )}
      style={box}
      aria-hidden
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
