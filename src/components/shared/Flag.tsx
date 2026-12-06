import Image from "next/image";

/** A small rectangular flag from /public/flags (a circle would crop
    tricolours to their middle stripe) */
export default function Flag({ code, className = "w-5 h-3.5", sizes = "24px" }: { code: string; className?: string; sizes?: string }) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden rounded-[3px] ring-1 ring-slate-900/10 ${className}`}>
      <Image src={`/flags/${code}.svg`} alt="" fill sizes={sizes} className="object-cover" />
    </span>
  );
}
