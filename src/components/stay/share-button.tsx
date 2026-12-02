"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { IconSwap } from "../ui/icon-swap";

export function ShareButton({ title, label, copiedLabel }: { title: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={share}
      className="hit-area flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink underline-offset-4 press hover:bg-subtle"
    >
      <IconSwap on={copied} off={<Share2 className="size-4" />} onIcon={<Check className="size-4 text-accent-ink" />} />
      <span key={String(copied)} className={`hidden sm:inline ${copied ? "swap-in" : ""}`} aria-live="polite">
        {copied ? copiedLabel : label}
      </span>
    </button>
  );
}
