"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AdvisorForm from "@/components/shared/AdvisorForm";
import type { PresetDestination } from "@/components/shared/AdvisorForm";
import { getLenis } from "@/components/layout/SmoothScroll";

const OPEN_EVENT = "studwise:advisor-open";

/** Opens the site-wide advisor popup (mounted once in the root layout);
    pass a destination when the student is already looking at one, so the
    form doesn't ask for it again */
export function openAdvisorDialog(destination?: PresetDestination) {
  window.dispatchEvent(new CustomEvent<PresetDestination | undefined>(OPEN_EVENT, { detail: destination }));
}

/** A "#consultation-panel" link can name its destination with
    data-destination (the value), data-destination-label ("the UK") and
    data-destination-flag (the flag code) */
function presetFrom(link: Element): PresetDestination | undefined {
  const value = link.getAttribute("data-destination");
  if (!value) return undefined;
  return { value, label: link.getAttribute("data-destination-label") ?? value, flag: link.getAttribute("data-destination-flag") ?? undefined };
}

export default function AdvisorDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [preset, setPreset] = useState<PresetDestination | undefined>();

  const open = useCallback((destination?: PresetDestination) => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    setPreset(destination);
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    getLenis()?.stop();
  }, []);
  const close = useCallback(() => ref.current?.close(), []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onClose = () => {
      document.documentElement.style.overflow = "";
      getLenis()?.start();
    };
    // Bubble phase on document: React's own handlers (e.g. closing the
    // mobile menu) have run, and Lenis' anchor scroll on window never sees it
    const onAnchor = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href="#consultation-panel"]') : null;
      if (!link || document.getElementById("consultation-panel")) return;
      e.preventDefault();
      e.stopPropagation();
      open(presetFrom(link));
    };
    const onOpen = (e: Event) => open((e as CustomEvent<PresetDestination | undefined>).detail);
    dialog.addEventListener("close", onClose);
    document.addEventListener("click", onAnchor);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      dialog.removeEventListener("close", onClose);
      document.removeEventListener("click", onAnchor);
      window.removeEventListener(OPEN_EVENT, onOpen);
      onClose();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label="Talk to a Studwise advisor"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="consult-dialog fixed inset-0 m-0 w-full h-full max-w-none max-h-none overflow-y-auto overscroll-contain bg-transparent p-2.5 sm:p-6 text-left backdrop:bg-[#0b2a45]/50 backdrop:backdrop-blur-sm"
    >
      <div
        className="min-h-full flex items-end sm:items-center justify-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="flex w-full max-w-[30rem] max-h-[calc(100dvh-1.25rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain rounded-3xl">
          {/* A fresh form for each destination it was opened for */}
          <AdvisorForm key={preset?.value ?? "any"} id="advisor-dialog-form" dialog onClose={close} destination={preset} />
        </div>
      </div>
    </dialog>
  );
}
