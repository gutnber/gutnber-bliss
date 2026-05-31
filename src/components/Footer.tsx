import { Link } from "@tanstack/react-router";
import { Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative border-t border-border/30 bg-emerald-deep/30 text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <span className="font-display text-3xl tracking-tight text-foreground">gutnber<span className="text-primary">.</span></span>
            <p className="mt-3 text-sm text-muted-foreground">
              Estudio digital familiar. Artesanal pero escalable. Personal pero técnicamente elite.
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground/90">Servicios</h4>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/servicios" className="hover:text-primary transition-colors">Identidad Corporativa</Link></li>
              <li><Link to="/servicios" className="hover:text-primary transition-colors">Redes Sociales</Link></li>
              <li><Link to="/servicios" className="hover:text-primary transition-colors">CRM & Automatización</Link></li>
              <li><Link to="/servicios" className="hover:text-primary transition-colors">AI Voice & Agents</Link></li>
              <li><Link to="/servicios" className="hover:text-primary transition-colors">Webmaster</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground/90">Empresa</h4>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/nosotros" className="hover:text-primary transition-colors">Nosotros</Link></li>
              <li><Link to="/precios" className="hover:text-primary transition-colors">Planes</Link></li>
              <li><Link to="/contacto" className="hover:text-primary transition-colors">Contacto</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground/90">Contacto</h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                <a href="tel:+526461602827" className="hover:text-primary transition-colors">646 160 2827</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <a href="mailto:ayuda@gutnber.com" className="hover:text-primary transition-colors">ayuda@gutnber.com</a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Ensenada, Baja California, México</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/30 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground/70">
            © {new Date().getFullYear()} Gutnber. Todos los derechos reservados.
          </p>
          <p className="text-xs text-muted-foreground/70">Hecho en Ensenada, BC 🇲🇽</p>
        </div>
      </div>
    </footer>
  );
}
