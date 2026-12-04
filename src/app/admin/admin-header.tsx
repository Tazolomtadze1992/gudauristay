import Link from "next/link";
import {
  ChevronLeft,
  CircleUserRound,
  LogOut,
  MountainSnow,
} from "lucide-react";
import { signOut } from "./actions";
import { t } from "./strings";

/** `back` shows a link to the apartments list; pass "site" to go back to the site settings instead. */
export function AdminHeader({ back = false }: { back?: boolean | "site" }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
        {back ? (
          <Link
            href={back === "site" ? "/admin/site" : "/admin"}
            className="-ml-2 flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-2 text-sm font-semibold hover:bg-subtle"
          >
            <ChevronLeft className="size-5" />
            {back === "site" ? t.site.back : t.back}
          </Link>
        ) : (
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-accent text-white">
              <MountainSnow className="size-4" />
            </span>
            <span className="font-bold">{t.panel}</span>
          </Link>
        )}
        <div className="flex items-center gap-1">
          <Link
            href="/admin/account"
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-muted hover:bg-subtle hover:text-ink"
          >
            <CircleUserRound className="size-4 shrink-0" />
            {t.account.link}
          </Link>
          <form action={signOut}>
            <button className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-muted hover:bg-subtle hover:text-ink">
              <LogOut className="size-4 shrink-0" />
              {t.signOut}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
