import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Loader2, Inbox, Package, LayoutTemplate, Sparkles, LayoutDashboard, ExternalLink, CreditCard, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Gutnber" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminLayout,
});

const nav: Array<{ to: string; label: string; icon: typeof Inbox; exact?: boolean }> = [
  { to: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { to: "/admin/leads", label: "Contactos", icon: Inbox },
  { to: "/admin/users", label: "Usuarios", icon: Users },
  { to: "/admin/catalog", label: "Catálogo", icon: Package },
  { to: "/admin/subscriptions", label: "Suscripciones", icon: CreditCard },
  { to: "/admin/sections", label: "Secciones", icon: LayoutTemplate },
  { to: "/admin/blocks", label: "Bloques", icon: Sparkles },
];

function AdminLayout() {
  const { user, isAdmin, loading, rolesLoading } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (loading || rolesLoading) return;
    if (!user) {
      navigate({ to: "/login", search: { redirect: undefined }, replace: true });
    } else if (!isAdmin) {
      toast.error("No tienes acceso a esta área");
      navigate({ to: "/", replace: true });
    }
  }, [user, isAdmin, loading, rolesLoading, navigate]);

  if (loading || rolesLoading || !user || !isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:py-12">
      <aside className="lg:w-56 lg:shrink-0">
        <div className="sticky top-20 space-y-1">
          <div className="mb-3 px-2 text-[10px] uppercase tracking-[0.3em] text-foreground/60">Admin</div>
          {nav.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition ${
                  active
                    ? "bg-foreground text-background font-semibold"
                    : "text-foreground/75 hover:bg-foreground/5"
                }`}
              >
                <Icon className="h-4 w-4" /> {item.label}
              </Link>
            );
          })}
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex items-center gap-2 rounded-md px-3 py-2 text-xs text-foreground/60 hover:bg-foreground/5"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Ver sitio público
          </a>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
