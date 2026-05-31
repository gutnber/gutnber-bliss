import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

const navLinks = [
  { label: "Servicios", to: "/servicios" },
  { label: "Planes", to: "/precios" },
  { label: "Nosotros", to: "/nosotros" },
  { label: "Contacto", to: "/contacto" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, isAdmin, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/30 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-display text-2xl tracking-tight text-foreground">gutnber<span className="text-primary">.</span></span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeProps={{ className: "text-primary font-semibold" }}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === link.to ? "text-primary" : "text-foreground/80"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Button asChild size="sm" variant="outline">
              <Link to="/admin">
                <LayoutDashboard className="mr-1.5 h-4 w-4" />
                Admin
              </Link>
            </Button>
          )}
          {user ? (
            <Button size="sm" variant="ghost" onClick={() => signOut()}>
              <LogOut className="mr-1.5 h-4 w-4" />
              Salir
            </Button>
          ) : (
            <Button asChild size="sm" variant="ghost">
              <Link to="/login">Iniciar sesión</Link>
            </Button>
          )}
          <Button asChild size="sm" className="ml-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
            <Link to="/precios">Comenzar</Link>
          </Button>
        </nav>

        {/* Mobile toggle */}
        <button
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="border-t border-border/40 bg-background px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`text-sm font-medium ${
                  pathname === link.to ? "text-primary font-semibold" : "text-foreground/80"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-foreground/80">
                Admin
              </Link>
            )}
            {user ? (
              <button
                onClick={() => { signOut(); setMobileOpen(false); }}
                className="text-left text-sm font-medium text-foreground/80"
              >
                Salir
              </button>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-foreground/80">
                Iniciar sesión
              </Link>
            )}
            <Button asChild size="sm" className="mt-2 w-full">
              <Link to="/precios" onClick={() => setMobileOpen(false)}>
                Comenzar
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
