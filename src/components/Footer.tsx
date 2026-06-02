import { Link } from "@tanstack/react-router";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { BraceWordmark } from "@/components/BraceMark";

export function Footer() {
  return (
    <footer className="border-t border-foreground/20 bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-foreground/60">
          <span>007 — <span className="brace">COLOFON</span></span>
          <span>31.8667° N, 116.5964° W</span>
        </div>

        <div className="mt-8 grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2">
              <BraceMark className="h-6 w-6" />
              <span className="text-sm font-bold lowercase tracking-[0.05em]">gutnber</span>
            </div>
            <p className="mt-3 text-sm text-foreground/70">
              Estudio digital familiar. Artesanal pero escalable. Personal pero técnicamente elite.
            </p>
          </div>

          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-foreground/80"><span className="brace">SERVICIOS</span></h4>
            <ul className="mt-4 space-y-2 text-sm">
              {["Identidad Corporativa", "Redes Sociales", "CRM & Automatización", "AI Voice & Agents", "Webmaster"].map((s) => (
                <li key={s}>
                  <Link to="/servicios" className="hover:marker-bg hover:px-1 transition-all inline-flex items-center gap-1">
                    {s} <ArrowUpRight className="h-3 w-3 opacity-50" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-foreground/80"><span className="brace">EMPRESA</span></h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/nosotros" className="hover:underline underline-offset-4">Nosotros</Link></li>
              <li><Link to="/precios" className="hover:underline underline-offset-4">Planes</Link></li>
              <li><Link to="/contacto" className="hover:underline underline-offset-4">Contacto</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-foreground/80"><span className="brace">CONTACTO</span></h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5" />
                <a href="tel:+526461602827" className="hover:underline underline-offset-4">646 160 2827</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" />
                <a href="mailto:ayuda@gutnber.com" className="hover:underline underline-offset-4">ayuda@gutnber.com</a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5" />
                <span>Ensenada, BC, México</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-foreground/15 pt-6 text-[10px] uppercase tracking-[0.3em] text-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GUTNBER · ALL RIGHTS RESERVED</p>
          <p><span className="brace">HECHO EN ENSENADA, BC · MX</span></p>
        </div>
      </div>
    </footer>
  );
}
