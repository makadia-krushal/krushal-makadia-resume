import Image from "next/image";
import { assets, type AssetKey } from "@/content/assets";

/**
 * An image from the central registry (content/assets.ts). Width and height
 * come from the registry, so the box is reserved before the file loads and
 * nothing shifts.
 */
export function Img({ asset, sizes, priority }: { asset: AssetKey; sizes: string; priority?: boolean }) {
  const a = assets[asset];
  return (
    <div className="frame">
      <Image src={a.src} alt={a.alt} width={a.width} height={a.height} sizes={sizes} priority={priority} />
    </div>
  );
}
