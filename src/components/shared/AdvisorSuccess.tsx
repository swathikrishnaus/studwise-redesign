"use client";

import { destinationPhrase } from "@/data/consultation";
import type { FormData } from "@/data/consultation";
import { useContact } from "@/components/layout/ContactProvider";

const CHECK = "M5 13l4 4L19 7";
const WHATSAPP =
  "M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z";

const STEPS = [
  "An advisor looks at your destination and intake",
  "We message you on WhatsApp to fix a time",
  "Your free 1-on-1 session: courses, universities and visas",
];

/** "2027 Sep" reads as "September 2027" */
function intakeLabel(v: string) {
  const m = /^(\d{4}) (\w+)$/.exec(v);
  if (!m) return v === "Not sure" ? "Not decided yet" : v;
  const month = { Jan: "January", Sep: "September" }[m[2]] ?? m[2];
  return `${month} ${m[1]}`;
}

/** After the form is sent: a thank-you with what they asked for and what happens next */
export default function AdvisorSuccess({
  data,
  onReset,
  onClose,
  className = "",
  id,
}: {
  data: FormData;
  onReset: () => void;
  onClose?: () => void;
  className?: string;
  id?: string;
}) {
  const { whatsappHref } = useContact();
  const first = data.name.trim().split(/\s+/)[0];
  const details = [
    { label: "Destination", value: data.destination === "Other" ? "Not decided yet" : (destinationPhrase[data.destination] ?? data.destination).replace(/^the /, "The ") },
    { label: "Planned intake", value: intakeLabel(data.intake) },
    { label: "WhatsApp", value: `${data.dial} ${data.phone}` },
  ];

  return (
    <div id={id} className={`${className} justify-center p-6 sm:p-8 lg:p-10`} role="status" aria-live="polite">
      <div className="success-rise">
        {/* Tick in the brand blue, with soft rings */}
        <span className="relative grid place-items-center w-16 h-16 rounded-full bg-[#e3f4fc]">
          <span className="absolute -inset-2 rounded-full ring-1 ring-[#009cd9]/15" aria-hidden="true" />
          <span className="grid place-items-center w-10 h-10 rounded-full bg-[#009cd9] text-white shadow-[0_10px_24px_-10px_rgba(0,120,180,0.9)]">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.6} d={CHECK} />
            </svg>
          </span>
        </span>

        <h3 className="mt-6 text-[1.75rem] sm:text-[2rem] leading-tight tracking-[-0.035em] text-slate-900">
          Thank you{first ? `, ${first}` : ""}!
        </h3>
        <p className="mt-2 max-w-md text-[15px] sm:text-base leading-relaxed text-slate-500">
          We&apos;ve received your request. A Studwise advisor will contact you on WhatsApp for your free consultation.
        </p>

        {/* What they asked for */}
        <dl className="mt-6 divide-y divide-slate-100 rounded-2xl bg-slate-50 px-4 sm:px-5 ring-1 ring-slate-900/[0.04]">
          {details.map((d) => (
            <div key={d.label} className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-slate-500">{d.label}</dt>
              <dd className="text-[15px] text-slate-900 text-right tabular-nums">{d.value}</dd>
            </div>
          ))}
        </dl>

        {/* What happens next */}
        <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-slate-400">What happens next</p>
        <ol className="mt-3 space-y-2.5">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-start gap-3 text-[15px] leading-snug text-slate-700">
              <span className="grid place-items-center shrink-0 w-6 h-6 rounded-full bg-[#e3f4fc] text-xs tabular-nums text-[#0a7fb3]">{i + 1}</span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-7 grid sm:grid-cols-2 gap-2.5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-12 rounded-full bg-[#009cd9] text-sm text-white shadow-[0_14px_28px_-16px_rgba(0,120,180,0.85)] transition-colors hover:bg-[#0b2a45]"
          >
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={WHATSAPP} />
            </svg>
            Chat on WhatsApp now
          </a>
          <button
            type="button"
            onClick={onClose ?? onReset}
            className="inline-flex items-center justify-center h-12 rounded-full ring-1 ring-slate-200 text-sm text-slate-700 transition-colors hover:ring-[#009cd9] hover:text-[#0a7fb3]"
          >
            {onClose ? "Done" : "Send another request"}
          </button>
        </div>
      </div>
    </div>
  );
}
