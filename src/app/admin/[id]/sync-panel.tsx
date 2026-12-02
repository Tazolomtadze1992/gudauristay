"use client";

import { useState, useTransition } from "react";
import { format } from "date-fns";
import { Check, CircleAlert, Copy, RefreshCw } from "lucide-react";
import type { FeedSource } from "@/lib/availability";
import { saveFeed, syncNow } from "../actions";
import { fill, siteNames, t } from "../strings";

export type FeedInfo = {
  source: FeedSource;
  url: string;
  syncedAt: string | null;
  error: string | null;
  stays: number;
  exportUrl: string;
};

export function SyncPanel({ listingId, feeds }: { listingId: string; feeds: FeedInfo[] }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const anyLinked = feeds.some((f) => f.url);

  return (
    <section className="rounded-3xl border border-transparent bg-surface p-5 shadow-raise">
      <h2 className="text-lg font-semibold">{t.sync.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{t.sync.intro}</p>

      <div className="mt-5 space-y-6">
        {feeds.map((feed) => (
          <FeedBlock key={feed.source} listingId={listingId} feed={feed} />
        ))}
      </div>

      {anyLinked && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const r = await syncNow(listingId);
              setError(r.ok ? undefined : r.error);
            })
          }
          className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line-strong font-semibold hover:bg-subtle disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${pending ? "animate-spin motion-reduce:animate-none" : ""}`} />
          {t.sync.syncNow}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger-ink">
          {error}
        </p>
      )}
    </section>
  );
}

function FeedBlock({ listingId, feed }: { listingId: string; feed: FeedInfo }) {
  const name = siteNames[feed.source];
  const [url, setUrl] = useState(feed.url);
  const [message, setMessage] = useState<string>();
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();
  const changed = url.trim() !== feed.url;

  function submit(next: string) {
    startTransition(async () => {
      const r = await saveFeed(listingId, feed.source, next);
      setMessage(r.ok ? undefined : r.error);
      if (r.ok && !next) setUrl("");
    });
  }

  return (
    <div className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <h3 className="font-semibold">{name}</h3>

      <p className="mt-3 text-sm font-medium">{fill(t.sync.importStep, { site: name })}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.sync.importHelp[feed.source]}</p>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(url);
        }}
      >
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t.sync.placeholder}
          aria-label={fill(t.sync.importStep, { site: name })}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line-strong bg-surface px-3 text-[16px] outline-none focus:border-ink sm:text-sm"
        />
        {changed || !feed.url ? (
          <button
            disabled={pending || !url.trim()}
            className="h-11 shrink-0 rounded-full bg-accent px-4 text-sm font-semibold text-white press hover:bg-accent-strong disabled:opacity-50"
          >
            {t.sync.save}
          </button>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => submit("")}
            className="h-11 shrink-0 rounded-full px-3 text-sm font-medium text-muted hover:bg-subtle hover:text-ink"
          >
            {t.sync.remove}
          </button>
        )}
      </form>

      {message && (
        <p role="alert" className="mt-2 text-xs text-danger-ink">
          {message}
        </p>
      )}
      {feed.url && !changed && (
        <p className={`mt-2 flex items-start gap-1.5 text-xs ${feed.error ? "text-danger-ink" : "text-muted"}`}>
          {feed.error ? (
            <>
              <CircleAlert className="mt-px size-3.5 shrink-0" />
              {fill(t.sync.error, { error: feed.error })}
            </>
          ) : (
            <>
              <Check className="mt-px size-3.5 shrink-0 text-accent-ink" />
              {feed.syncedAt && fill(t.sync.lastSync, { time: format(new Date(feed.syncedAt), "d.MM HH:mm") })}
              {" · "}
              {fill(t.sync.stays, { n: feed.stays })}
            </>
          )}
        </p>
      )}

      <p className="mt-4 text-sm font-medium">{fill(t.sync.exportStep, { site: name })}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.sync.exportHelp[feed.source]}</p>
      <div className="mt-2 flex gap-2">
        <input
          readOnly
          value={feed.exportUrl}
          onFocus={(e) => e.currentTarget.select()}
          aria-label={fill(t.sync.exportStep, { site: name })}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-subtle px-3 text-xs text-muted outline-none"
        />
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(feed.exportUrl).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line-strong px-4 text-sm font-semibold hover:bg-subtle"
        >
          {copied ? <Check className="size-4 text-accent-ink" /> : <Copy className="size-4" />}
          <span aria-live="polite">{copied ? t.sync.copied : t.sync.copy}</span>
        </button>
      </div>
    </div>
  );
}
