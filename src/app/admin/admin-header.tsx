import Link from "next/link";
import { ChevronLeft, LogOut, MountainSnow } from "lucide-react";
import { signOut } from "./actions";
import { t } from "./strings";

export function AdminHeader({ back = false }: { back?: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
        {back ? (
          <Link href="/admin" className="-ml-2 flex items-center gap-1 rounded-full px-2 py-2 text-sm font-semibold hover:bg-subtle">
            <ChevronLeft className="size-5" />
            {t.back}
          </Link>
        ) : (
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-accent text-white">
              <MountainSnow className="size-4" />
            </span>
            <span className="font-bold">{t.panel}</span>
          </Link>
        )}
        <form action={signOut}>
          <button className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted hover:bg-subtle hover:text-ink">
            <LogOut className="size-4" />
            {t.signOut}
          </button>
        </form>
      </div>
    </header>
  );
}
