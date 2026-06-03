import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail, Phone, MapPin, MessageCircle, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FadeIn } from "@/components/FadeIn";
import { submitContactLead } from "@/lib/contact.functions";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: [
      { title: "Contacto — Gutnber" },
      { name: "description", content: "Contacta a Gutnber en Ensenada, BC. Agenda una llamada con Henry, escríbenos por WhatsApp o envía el formulario — sin intermediarios." },
      { property: "og:title", content: "Contacto — Gutnber" },
      { property: "og:description", content: "Contacta a Gutnber en Ensenada, BC. Agenda una llamada directa con Henry." },
      { property: "og:url", content: "https://www.gutnber.com/contacto" },
    ],
    links: [
      { rel: "canonical", href: "https://www.gutnber.com/contacto" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Gutnber",
          url: "https://www.gutnber.com",
          email: "ayuda@gutnber.com",
          telephone: "+52-646-160-2827",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Ensenada",
            addressRegion: "BC",
            addressCountry: "MX",
          },
        }),
      },
    ],
  }),
  component: ContactoPage,
});

function ContactoPage() {
  const [submitted, setSubmitted] = useState(false);
  const [selectedService, setSelectedService] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const submitLead = useServerFn(submitContactLead);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await submitLead({
        data: {
          name: String(fd.get("name") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          phone: String(fd.get("phone") || "").trim() || null,
          message: String(fd.get("message") || "").trim(),
          interested_in: selectedService || null,
        },
      });
      setSubmitted(true);
      toast.success("¡Mensaje enviado! Te responderemos pronto.");
    } catch (err) {
      toast.error((err as Error).message || "No se pudo enviar. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Contacto
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            ¿Tienes un proyecto en mente? Platiquemos. Henry responde directamente.
          </p>
        </div>
      </FadeIn>

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        {/* Form */}
        <FadeIn direction="left">
          {submitted ? (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Send className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-foreground">¡Mensaje enviado!</h2>
              <p className="mt-2 text-muted-foreground">
                Gracias por contactarnos. Henry te responderá lo antes posible.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label htmlFor="name">Nombre</Label>
                <Input id="name" name="name" placeholder="Tu nombre completo" required />
              </div>
              <div>
                <Label htmlFor="email">Correo electrónico</Label>
                <Input id="email" name="email" type="email" placeholder="hola@ejemplo.com" required />
              </div>
              <div>
                <Label htmlFor="phone">Teléfono</Label>
                <Input id="phone" name="phone" type="tel" placeholder="646 123 4567" />
              </div>
              <div>
                <Label htmlFor="service">Servicio de interés</Label>
                <Select name="service" value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger id="service">
                    <SelectValue placeholder="Selecciona un servicio" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="identidad">Identidad Corporativa</SelectItem>
                    <SelectItem value="redes">Redes Sociales</SelectItem>
                    <SelectItem value="suite">Suite Mayor</SelectItem>
                    <SelectItem value="webmaster">Webmaster / Sitios</SelectItem>
                    <SelectItem value="video">Video + IA</SelectItem>
                    <SelectItem value="ai">AI Voice / Agents</SelectItem>
                    <SelectItem value="crm">CRM / Automatización</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="message">Mensaje</Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Cuéntanos sobre tu proyecto..."
                  rows={5}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Enviar mensaje
                  </>
                )}
              </Button>
            </form>
          )}
        </FadeIn>

        {/* Contact info */}
        <FadeIn direction="right">
          <div className="space-y-8">
            <div className="rounded-2xl border border-border/50 bg-card p-6">
              <h2 className="text-lg font-semibold text-card-foreground">Información de contacto</h2>
              <ul className="mt-4 space-y-4">
                <li className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Teléfono</p>
                    <a href="tel:+526461602827" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      646 160 2827
                    </a>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Correo</p>
                    <a href="mailto:ayuda@gutnber.com" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      ayuda@gutnber.com
                    </a>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Ubicación</p>
                    <p className="text-sm text-muted-foreground">Ensenada, Baja California, México</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* WhatsApp CTA */}
            <a
              href="https://wa.me/526461602827"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/5 p-6 transition-colors hover:bg-[#25D366]/10"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white">
                <MessageCircle className="h-6 w-6 fill-current" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Escríbenos por WhatsApp</p>
                <p className="text-sm text-muted-foreground">Respuesta rápida, sin intermediarios.</p>
              </div>
            </a>

            {/* Calendly placeholder */}
            <div className="rounded-2xl border border-border/50 bg-card p-6">
              <h2 className="text-lg font-semibold text-card-foreground">Agenda una llamada</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Usa nuestro calendario para reservar un espacio con Henry.
              </p>
              <div className="mt-4 flex h-48 items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
                <p>Calendly embed — configúralo en /admin</p>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
