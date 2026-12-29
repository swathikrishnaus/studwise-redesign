import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "../env";

const builder = createImageUrlBuilder({ projectId, dataset });

type Rect = { top: number; bottom: number; left: number; right: number };

/** An image field as the queries select it */
export type SanityImage = {
  asset: { _ref?: string; _id?: string; url?: string } | null;
  hotspot?: { x: number; y: number } | null;
  crop?: Rect | null;
} | null;

/** Image URL with the editor's crop applied; next/image does the resizing */
export function imageUrl(image: SanityImage): string | undefined {
  if (!image?.asset) return undefined;
  return builder.image(image).auto("format").url();
}

/** The hotspot as a CSS object-position, so object-cover keeps the subject
    (usually a face) in frame. Hotspots are measured on the uncropped image,
    so they are re-based onto the crop. */
export function hotspotPosition(image: SanityImage, fallback = "50% 50%"): string {
  const hotspot = image?.hotspot;
  if (!hotspot) return fallback;
  const crop = image.crop ?? { top: 0, bottom: 0, left: 0, right: 0 };
  const axis = (point: number, start: number, end: number) => {
    const size = 1 - start - end;
    const pos = size > 0 ? (point - start) / size : 0.5;
    return `${Math.round(Math.min(1, Math.max(0, pos)) * 100)}%`;
  };
  return `${axis(hotspot.x, crop.left, crop.right)} ${axis(hotspot.y, crop.top, crop.bottom)}`;
}
