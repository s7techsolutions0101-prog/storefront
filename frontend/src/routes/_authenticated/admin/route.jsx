import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { ArrowLeft, LayoutDashboard, LogOut, MessageSquare, Milk, Package, Users } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { site } from "@/lib/site";
// Admin-only area. This check only hides the pages: the database rules are what
// actually stop a non-admin from reading or changing anything.
export const Route = createFileRoute("/_authenticated/admin")({
    beforeLoad: async ({ context }) => {
        const { data, error } = await api.rpc("has_role", {
            _user_id: context.userId,
            _role: "admin",
        });
        if (error || data !== true)
            throw redirect({ to: "/" });
    },
    head: () => ({
        meta: [{ title: `Admin — ${site.name}` }, { name: "robots", content: "noindex" }],
    }),
    component: AdminLayout,
});
const links = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { to: "/admin/products", label: "Products", icon: Milk, exact: false },
    { to: "/admin/orders", label: "Orders", icon: Package, exact: false },
    { to: "/admin/customers", label: "Customers", icon: Users, exact: false },
    { to: "/admin/messages", label: "Messages", icon: MessageSquare, exact: false },
];
function AdminLayout() {
    const { signOut, user } = useAuth();
    return (<div className="min-h-screen bg-muted lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <Logo tone="light"/>
          <span className="rounded-full bg-sidebar-primary px-2.5 py-0.5 text-xs font-semibold text-sidebar-primary-foreground">
            Admin
          </span>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {links.map((link) => (<Link key={link.to} to={link.to} activeOptions={{ exact: link.exact }} className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}>
              <link.icon className="size-4" aria-hidden="true"/>
              {link.label}
            </Link>))}
        </nav>
        <div className="hidden border-t border-sidebar-border p-4 lg:block">
          <p className="truncate text-xs text-sidebar-foreground/70">{user?.email}</p>
          <div className="mt-3 flex flex-col gap-1">
            <Link to="/" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-sidebar-accent">
              <ArrowLeft className="size-4" aria-hidden="true"/> Back to shop
            </Link>
            <button type="button" onClick={() => void signOut()} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-sidebar-accent">
              <LogOut className="size-4" aria-hidden="true"/> Sign out
            </button>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center justify-end gap-2 border-b border-border bg-card px-4 py-2 lg:hidden">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <ArrowLeft aria-hidden="true"/> Back to shop
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
        <div className="mx-auto w-full max-w-6xl p-5 sm:p-8">
          <Outlet />
        </div>
      </div>
    </div>);
}
