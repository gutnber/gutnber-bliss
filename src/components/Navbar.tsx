import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, LogOut, LayoutDashboard, ArrowUpRight, User as UserIcon } from "lucide-react";
import { BraceMark } from "@/components/BraceMark";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { listSections } from "@/lib/catalog-api";

const baseNavLinks = [
  { label: "Servicios", to: "/servicios", n: "01" },
  { label: "Planes", to: "/precios", n: "02" },
  { label: "Nosotros", to: "/nosotros", n: "03" },
  { label: "Contacto", to: "/contacto", n: "04" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, isAdmin, signOut } = useAuth();
  const { data: sections } = useQuery({
    queryKey: ["public", "sections"],
    queryFn: listSections,
  });
  const coursesVisible = sections?.some((s) => s.section_key === "courses" && s.is_visible);
  const navLinks = coursesVisible
    ? [...baseNavLinks.slice(0, 2), { label: "Cursos", to: "/cursos", n: "03" }, ...baseNavLinks.slice(2).map((l, i) => ({ ...l, n: String(i + 4).padStart(2, "0") }))]
    : baseNavLinks;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-foreground/20 bg-background/85 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="group flex items-center"
          aria-label="Gutnber — inicio"
        >
          <BraceMark className="h-8 w-8 transition-transform duration-500 group-hover:scale-105" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className="group flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em]"
              >
                <span className="opacity-50">{link.n}</span>
                <span className={`${active ? "marker-bg px-1" : "hover:underline underline-offset-4"}`}>
                  {link.label}
                </span>
              </Link>
            );
          })}
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:underline underline-offset-4">
              <LayoutDashboard className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
          {user ? (
            <>
              <Link
                to="/cuenta"
                className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:underline underline-offset-4"
              >
                <UserIcon className="h-3.5 w-3.5" /> Mi cuenta
              </Link>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:underline underline-offset-4"
              >
                <LogOut className="h-3.5 w-3.5" /> Salir
              </button>
            </>
          ) : (
            <Link to="/login" search={{ redirect: undefined }} className="text-[11px] uppercase tracking-[0.25em] hover:underline underline-offset-4">
              Login
            </Link>
          )}
          <Link
            to="/precios"
            className="marker-bg inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] hover:brightness-95 transition"
          >
            Comenzar <ArrowUpRight className="h-3 w-3" />
          </Link>
        </nav>

        <button
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-foreground/20 bg-background px-4 py-5 md:hidden">
          <nav className="flex flex-col gap-3 text-[11px] uppercase tracking-[0.25em]">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2"
              >
                <span className="opacity-50">{link.n}</span>
                <span className={pathname === link.to ? "marker-bg px-1" : ""}>{link.label}</span>
              </Link>
            ))}
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)}>Admin</Link>
            )}
            {user ? (
              <>
                <Link to="/cuenta" onClick={() => setMobileOpen(false)}>Mi cuenta</Link>
                <button onClick={() => { signOut(); setMobileOpen(false); }} className="text-left">Salir</button>
              </>
            ) : (
              <Link to="/login" search={{ redirect: undefined }} onClick={() => setMobileOpen(false)}>Login</Link>
            )}
            <Link
              to="/precios"
              onClick={() => setMobileOpen(false)}
              className="marker-bg mt-2 inline-flex items-center justify-center px-3 py-2 font-bold"
            >
              Comenzar
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
