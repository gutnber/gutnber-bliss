import { useEffect, useMemo, useState } from "react";
import { Loader2, CheckCircle2, X } from "lucide-react";
import { createBooking, listBookedSlots } from "@/lib/booking.functions";

// Hours 9..17 (last slot starts at 5pm, ends 6pm)
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const DAYS_AHEAD = 14;
const TZ = "America/Tijuana";

function startOfTodayInTZ(): Date {
  // We compute day buckets in the project's timezone (America/Tijuana).
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const y = Number(parts.find((p) => p.type === "year")?.value);
  const m = Number(parts.find((p) => p.type === "month")?.value);
  const d = Number(parts.find((p) => p.type === "day")?.value);
  // Tijuana is UTC-8 (PST) or UTC-7 (PDT). We construct midnight by going through
  // a string the Date constructor parses as local-to-TZ via Intl below.
  return new Date(Date.UTC(y, m - 1, d, 8, 0, 0)); // approx; we only use for slot generation
}

function buildSlotDate(dayOffset: number, hour: number): Date {
  // Build a Date that represents `hour:00` Tijuana time, on (today + dayOffset).
  const base = startOfTodayInTZ();
  const d = new Date(base);
  d.setUTCDate(base.getUTCDate() + dayOffset);
  // Tijuana = UTC-8 (standard) or UTC-7 (PDT). Use Intl to find current offset.
  const offsetMin = getTZOffsetMinutes(d, TZ);
  // hour local => UTC = hour + (-offset)/60. offsetMin is "minutes east of UTC".
  const utcHour = hour - offsetMin / 60;
  d.setUTCHours(utcHour, 0, 0, 0);
  return d;
}

function getTZOffsetMinutes(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second),
  );
  return (asUTC - date.getTime()) / 60000;
}

function formatDay(d: Date): string {
  return d.toLocaleDateString("es-MX", {
    timeZone: TZ,
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

function formatHour(h: number): string {
  const suffix = h >= 12 ? "pm" : "am";
  const hh = h > 12 ? h - 12 : h;
  return `${hh}:00 ${suffix}`;
}

export function BookingCalendar() {
  const [taken, setTaken] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Date | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const days = useMemo(() => {
    const arr: Date[] = [];
    for (let i = 0; i < DAYS_AHEAD; i++) {
      arr.push(buildSlotDate(i, 9));
    }
    return arr;
  }, []);

  const range = useMemo(() => {
    const first = buildSlotDate(0, 9);
    const last = buildSlotDate(DAYS_AHEAD - 1, 17);
    return { from: first.toISOString(), to: last.toISOString() };
  }, []);

  async function refresh() {
    setLoading(true);
    try {
      const res = await listBookedSlots({ data: range });
      setTaken(new Set(res.slots.map((s) => new Date(s).toISOString())));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const now = Date.now();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    setSubmitting(true);
    try {
      await createBooking({
        data: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          slot_at: selected.toISOString(),
        },
      });
      setDone(true);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "No pudimos guardar tu reserva";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  function closeModal() {
    setSelected(null);
    setDone(false);
    setError(null);
    setForm({ name: "", email: "", phone: "" });
  }

  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">Agenda una llamada</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Slots disponibles de 9:00 am a 6:00 pm (hora de Tijuana). Selecciona un horario y déjanos tus datos.
          </p>
        </div>
        {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>

      <div className="mt-5 max-h-96 space-y-3 overflow-y-auto pr-1">
        {days.map((day, di) => (
          <div key={di}>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {formatDay(day)}
            </p>
            <div className="flex flex-wrap gap-2">
              {HOURS.map((h) => {
                const slot = buildSlotDate(di, h);
                const iso = slot.toISOString();
                const isTaken = taken.has(iso);
                const isPast = slot.getTime() < now;
                const disabled = isTaken || isPast;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => !disabled && setSelected(slot)}
                    disabled={disabled}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      disabled
                        ? "cursor-not-allowed border-border/40 bg-muted text-muted-foreground/50 line-through"
                        : "border-border bg-background text-foreground hover:border-primary hover:bg-primary/5"
                    }`}
                  >
                    {formatHour(h)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  {done ? "¡Reserva confirmada!" : "Confirma tu reserva"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selected.toLocaleString("es-MX", {
                    timeZone: TZ,
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {done ? (
              <div className="mt-5 flex flex-col items-center gap-3 text-center">
                <CheckCircle2 className="h-10 w-10 text-green-500" />
                <p className="text-sm text-foreground">
                  Te contactaremos pronto en <strong>{form.email || "tu correo"}</strong> para confirmar la llamada.
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  Listo
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-5 space-y-3">
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nombre completo"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="Correo electrónico"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Teléfono / WhatsApp"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                {error && <p className="text-xs text-red-500">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Reservar
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
