"use client";

import { useCallback, useState } from "react";
import {
  AlarmSmoke, ArrowUpDown, Baby, Bath, BriefcaseMedical, Coffee, CookingPot, Droplets, Fence,
  FlameKindling, Heater, KeyRound, Laptop, LayoutGrid, Microwave, Mountain, ParkingMeter,
  Refrigerator, BedSingle, Shirt, Snowflake, Sparkles, Tv, Utensils, WashingMachine, Wifi, Wind, X,
  type LucideIcon,
} from "lucide-react";
import type { Amenity } from "@/lib/listings";
import { Dialog } from "../ui/dialog";

export const amenityIcons: Record<Amenity, LucideIcon> = {
  wifi: Wifi, kitchen: CookingPot, heating: Heater, washer: WashingMachine, tv: Tv, elevator: ArrowUpDown,
  fridge: Refrigerator, hotWater: Droplets, linens: BedSingle, toiletries: Sparkles, parking: ParkingMeter,
  skiStorage: Snowflake, balcony: Fence, mountainView: Mountain, fireplace: FlameKindling, dishwasher: Utensils,
  coffee: Coffee, hairdryer: Wind, iron: Shirt, workspace: Laptop, crib: Baby, smokeAlarm: AlarmSmoke,
  firstAid: BriefcaseMedical, selfCheckIn: KeyRound, microwave: Microwave, bathtub: Bath,
};

const PREVIEW = 12;

export function Amenities({
  items,
  labels,
  t,
}: {
  items: Amenity[];
  labels: Record<Amenity, string>;
  t: { whatsHere: string; showAllAmenities: string; close: string };
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const row = (a: Amenity) => {
    const Icon = amenityIcons[a];
    return (
      <li key={a} className="flex items-center gap-3 text-[15px] text-ink/90">
        <Icon className="size-5 shrink-0 text-ink/70" />
        {labels[a]}
      </li>
    );
  };

  return (
    <>
      <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">{items.slice(0, PREVIEW).map(row)}</ul>
      {items.length > PREVIEW && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-7 flex items-center gap-2 rounded-full border border-ink/80 px-5 py-2.5 text-sm font-semibold text-ink press hover:bg-subtle"
        >
          {t.showAllAmenities} ({items.length})
          <LayoutGrid className="size-4" />
        </button>
      )}

      <Dialog open={open} onClose={close} label={t.whatsHere} className="w-[576px]">
        <div className="flex items-center justify-between border-b border-line py-2 pl-6 pr-3 sm:py-3">
          <h2 className="text-lg font-semibold">{t.whatsHere}</h2>
          <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full press hover:bg-subtle" aria-label={t.close}>
            <X className="size-5" />
          </button>
        </div>
        <ul className="grid gap-5 overflow-y-auto overscroll-contain px-6 py-6 sm:grid-cols-2">{items.map(row)}</ul>
      </Dialog>
    </>
  );
}
