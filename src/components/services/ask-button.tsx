"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { RequestModal } from "../stay/request-modal";

/** "Ask us" button that opens the contact options (WhatsApp, email, Telegram…) with a prefilled message. */
export function AskButton({
  label,
  message,
  subject,
  heading,
  t,
  ts,
}: {
  label: string;
  message: string;
  subject: string;
  heading: { title: string; intro: string };
  t: Dictionary["stay"];
  ts: Dictionary["search"];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-accent px-6 text-[15px] font-semibold text-white press hover:bg-accent-strong"
      >
        {label}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </button>
      <RequestModal open={open} onClose={() => setOpen(false)} t={t} ts={ts} message={message} subject={subject} heading={heading} />
    </>
  );
}
