import Image from "next/image";
import { assets, SHOW_TEMP_BADGES, type AssetKey } from "@/content/assets";

/**
 * An image from the central registry (content/assets.ts). Width and height
 * come from the registry, so the box is reserved before the file loads and
 * nothing shifts. Temporary stock photos carry a small yellow tag.
 */
export function Img({ asset, sizes, priority }: { asset: AssetKey; sizes: string; priority?: boolean }) {
  const a = assets[asset];
  return (
    <div className="frame">
      <Image src={a.src} alt={a.alt} width={a.width} height={a.height} sizes={sizes} priority={priority} />
      {a.temp && SHOW_TEMP_BADGES && <span className="temp" aria-hidden="true" />}
    </div>
  );
}
