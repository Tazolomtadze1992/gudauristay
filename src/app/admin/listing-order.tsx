"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { CircleAlert, CircleCheck, GripVertical } from "lucide-react";
import { MotionConfig, Reorder, useDragControls } from "motion/react";
import { reorderListings } from "./listing-actions";
import { t } from "./strings";

type Item = { id: string; card: ReactNode };
type Status = "idle" | "saving" | "saved" | "error";

const same = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);

/**
 * The admin's apartments list, in the order the site shows them. Reorder by dragging the ⠿ handle
 * (mouse or finger; the rest of the card still scrolls the page and opens the apartment), or with
 * the arrow keys on a focused handle. Every change is saved straight away.
 */
export function ListingOrder({ items }: { items: Item[] }) {
  const serverIds = items.map((i) => i.id);
  const serverKey = serverIds.join(",");
  const cards = new Map(items.map((i) => [i.id, i.card]));

  const [order, setOrder] = useState(serverIds);
  const [status, setStatus] = useState<Status>("idle");
  const [, startSaving] = useTransition();

  // When the server sends a new order (after saving, or another change), show it.
  const [seenKey, setSeenKey] = useState(serverKey);
  if (serverKey !== seenKey) {
    setSeenKey(serverKey);
    setOrder(serverIds);
  }

  // The order as it is right now, for the end of a drag (which fires after the last re-render).
  const current = useRef(order);
  useEffect(() => {
    current.current = order;
  }, [order]);

  const save = (next: string[]) => {
    if (same(next, serverIds)) return;
    setStatus("saving");
    startSaving(async () => {
      const result = await reorderListings(next);
      setStatus(result.ok ? "saved" : "error");
    });
  };

  const move = (id: string, by: -1 | 1) => {
    const from = order.indexOf(id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= order.length) return;
    const next = [...order];
    [next[from], next[to]] = [next[to], next[from]];
    setOrder(next);
    save(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <p
        aria-live="polite"
        className="mt-2 flex h-5 items-center gap-1.5 text-sm font-medium"
      >
        {status === "saving" && (
          <span className="text-muted">{t.home.orderSaving}</span>
        )}
        {status === "saved" && (
          <span className="flex items-center gap-1.5 text-accent-ink">
            <CircleCheck className="size-4" />
            {t.home.orderSaved}
          </span>
        )}
        {status === "error" && (
          <span className="flex items-center gap-1.5 text-danger-ink">
            <CircleAlert className="size-4" />
            {t.home.moveFailed}
          </span>
        )}
      </p>
      <Reorder.Group
        as="ol"
        axis="y"
        values={order}
        onReorder={setOrder}
        className="mt-3 grid max-w-3xl grid-cols-1 gap-3"
      >
        {order.map((id, i) => (
          <Row
            key={id}
            id={id}
            index={i}
            onMove={(by) => move(id, by)}
            onDrop={() => save(current.current)}
          >
            {cards.get(id)}
          </Row>
        ))}
      </Reorder.Group>
    </MotionConfig>
  );
}

function Row({
  id,
  index,
  onMove,
  onDrop,
  children,
}: {
  id: string;
  index: number;
  onMove: (by: -1 | 1) => void;
  onDrop: () => void;
  children: ReactNode;
}) {
  const controls = useDragControls();

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      onMove(e.key === "ArrowUp" ? -1 : 1);
    }
  };

  return (
    <Reorder.Item
      as="li"
      value={id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      whileDrag={{ scale: 1.02 }}
      className="relative flex items-stretch gap-1.5 sm:gap-2"
    >
      {/* Drag handle: only this starts a drag, so the card itself still scrolls and opens. */}
      <button
        type="button"
        aria-label={`${index + 1}. ${t.home.drag}`}
        title={t.home.drag}
        onPointerDown={(e) => {
          e.preventDefault();
          controls.start(e);
        }}
        onKeyDown={onKeyDown}
        className="flex w-8 shrink-0 cursor-grab touch-none select-none flex-col items-center justify-center gap-1 rounded-2xl text-muted hover:bg-subtle hover:text-ink active:cursor-grabbing sm:w-9"
      >
        <span className="text-xs font-semibold tabular-nums">{index + 1}</span>
        <GripVertical className="size-5" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  );
}
