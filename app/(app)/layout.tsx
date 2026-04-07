import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { QueryProvider } from "@/components/QueryProvider";
import { SignOutButton } from "@/components/SignOutButton";
import { LayoutDashboard, Package, Store, Wand2 } from "lucide-react";

const nav = [
  { href: "/", label: "대시보드", icon: LayoutDashboard },
  { href: "/products", label: "상품", icon: Package },
  { href: "/sets/simulator", label: "세트 시뮬레이터", icon: Wand2 },
  { href: "/platforms", label: "플랫폼", icon: Store },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <QueryProvider>
      <div className="flex min-h-screen flex-1">
        <aside className="hidden w-64 flex-col border-r border-neutral-200 bg-white p-5 md:flex dark:border-neutral-800 dark:bg-neutral-950">
          <div className="mb-6 px-2">
            <div className="text-xl font-semibold tracking-tight">ProfitLab</div>
            <div className="text-sm text-neutral-500">{user.email}</div>
          </div>
          <nav className="flex flex-1 flex-col gap-1">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-base text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
              >
                <n.icon className="h-5 w-5" /> {n.label}
              </Link>
            ))}
          </nav>
          <SignOutButton />
        </aside>
        <main className="flex-1 bg-neutral-50 p-8 dark:bg-neutral-950">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </QueryProvider>
  );
}
