"use client";
import { useEffect, useRef, useState } from "react";
import { BOOKING } from "@/lib/content";

// Dates are plain "YYYY-MM-DD" strings, so they compare and sort as text.
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const plus = (s: string, days: number) => { const d = parse(s); d.setDate(d.getDate() + days); return iso(d); };
const plusMonth = (s: string, n: number) => {
  const d = parse(s), last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return iso(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)));
};
const weekday = (s: string) => (parse(s).getDay() + 6) % 7; // Monday first
const show = (s: string, o: Intl.DateTimeFormatOptions) => (s ? new Intl.DateTimeFormat("en-GB", o).format(parse(s)) : "\u00a0");
const count = (n: number, one: string, many = `${one}s`) => `${n}\u00a0${n === 1 ? one : many}`;

const PARTY = [
  { key: "adults", label: "Adults", min: 1, max: 10 },
  { key: "children", label: "Children", min: 0, max: 5 },
  { key: "rooms", label: "Rooms", min: 1, max: 5 },
] as const;
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MOVES: Record<string, (s: string) => string> = {
  ArrowLeft: (s) => plus(s, -1), ArrowRight: (s) => plus(s, 1), ArrowUp: (s) => plus(s, -7), ArrowDown: (s) => plus(s, 7),
  Home: (s) => plus(s, -weekday(s)), End: (s) => plus(s, 6 - weekday(s)), PageUp: (s) => plusMonth(s, -1), PageDown: (s) => plusMonth(s, 1),
};

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

type Panel = "in" | "out" | "guests" | null;

export default function BookingBar() {
  const [today, setToday] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [party, setParty] = useState({ adults: 2, children: 0, rooms: 1 });
  const [panel, setPanel] = useState<Panel>(null);
  const [cursor, setCursor] = useState(""); // the day that holds keyboard focus, and the month on show
  const [hover, setHover] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => { const t = iso(new Date()); setToday(t); setFrom(t); setTo(plus(t, 1)); setCursor(t); }, []);

  useEffect(() => {
    if (!panel) return;
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest(".pop, .seg")) setPanel(null); };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [panel]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    form.current?.querySelector<HTMLElement>(panel === "guests" ? ".pop button:not(:disabled)" : ".pop [tabindex='0']")?.focus({ preventScroll: true });
  }, [panel, cursor]);

  const trigger = (p: Panel) => form.current?.querySelector<HTMLElement>(`[data-for="${p}"]`);
  const toggle = (p: Exclude<Panel, null>) => {
    if (panel === p) { setPanel(null); return; }
    moveFocus.current = true;
    if (p !== "guests") setCursor(p === "in" ? from : to);
    setPanel(p);
  };
  const close = () => { trigger(panel)?.focus({ preventScroll: true }); setPanel(null); };

  const pick = (day: string) => {
    setHover("");
    if (panel === "in" || day <= from) {
      setFrom(day);
      if (to <= day) setTo(plus(day, 1));
      moveFocus.current = true;
      setCursor(day);
      setPanel("out");
    } else {
      setTo(day);
      close();
    }
  };
  const turn = (n: number) => { const d = plusMonth(cursor, n); setCursor(d < today ? today : d); };
  const onDayKey = (e: React.KeyboardEvent) => {
    const move = MOVES[e.key];
    if (!move) return;
    e.preventDefault();
    const d = move(cursor);
    moveFocus.current = true;
    setCursor(d < today ? today : d);
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const url = new URL(BOOKING);
    const [route, query = ""] = url.hash.slice(1).split("?");
    const q = new URLSearchParams(query);
    q.set("checkIn", from);
    q.set("checkOut", to);
    for (const { key } of PARTY) q.set(key, String(party[key]));
    url.hash = `${route}?${q}`;
    window.open(url.href, "_blank", "noopener");
  }

  const nights = from && to ? Math.round((parse(to).getTime() - parse(from).getTime()) / 864e5) : 0;
  const dates = panel === "in" || panel === "out";
  const end = panel === "out" && hover > from ? hover : to;
  const month = cursor.slice(0, 7);
  const first = `${month}-01`;
  const total = cursor ? new Date(+month.slice(0, 4), +month.slice(5), 0).getDate() : 0;

  const segment = (p: Exclude<Panel, null>, label: string, value: string, note: string) => (
    <button type="button" className="seg" data-for={p} aria-haspopup="dialog" aria-expanded={panel === p} onClick={() => toggle(p)}>
      <span className="seg-label">{label}</span>
      <span className="seg-value">{value}</span>
      <span className="seg-note">{note}</span>
    </button>
  );

  return (
    <form ref={form} className="book" onSubmit={submit} aria-label="Check availability"
      onKeyDown={(e) => { if (e.key === "Escape" && panel) { e.stopPropagation(); close(); } }}
      onBlur={(e) => { if (panel && e.relatedTarget && !(e.relatedTarget as Element).closest(".pop, .seg")) setPanel(null); }}>
      {segment("in", "Check in", show(from, { day: "numeric", month: "short" }), show(from, { weekday: "long" }))}
      {segment("out", "Check out", show(to, { day: "numeric", month: "short" }), nights ? count(nights, "night") : "\u00a0")}

      {dates && (
        <div className="pop pop-dates" role="dialog" aria-label="Choose your dates">
          <div className="cal-head">
            <button type="button" aria-label="Previous month" disabled={month <= today.slice(0, 7)} onClick={() => turn(-1)}><Icon d="M15 5l-7 7 7 7" /></button>
            <p aria-live="polite"><strong>{show(cursor, { month: "long", year: "numeric" })}</strong> {panel === "in" ? "Choose your check-in day" : "Choose your check-out day"}</p>
            <button type="button" aria-label="Next month" onClick={() => turn(1)}><Icon d="M9 5l7 7-7 7" /></button>
          </div>
          <div className="cal" onKeyDown={onDayKey} onPointerLeave={() => setHover("")}>
            {DAYS.map((d) => <span key={d} className="cal-day" aria-hidden="true">{d}</span>)}
            {Array.from({ length: total }, (_, i) => {
              const day = `${month}-${String(i + 1).padStart(2, "0")}`;
              const edge = day === from ? "from" : day === end ? "to" : day > from && day < end ? "mid" : undefined;
              return (
                <button key={day} type="button" data-edge={edge} disabled={day < today} tabIndex={day === cursor ? 0 : -1}
                  style={i ? undefined : { gridColumnStart: weekday(first) + 1 }}
                  aria-label={show(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                  aria-pressed={day === from || day === to} aria-current={day === today ? "date" : undefined}
                  onPointerEnter={() => setHover(day)} onClick={() => pick(day)}>
                  <span>{i + 1}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {segment("guests", "Guests", count(party.adults + party.children, "guest"), count(party.rooms, "room"))}
      {panel === "guests" && (
        <div className="pop pop-guests" role="dialog" aria-label="Choose guests and rooms">
          {PARTY.map(({ key, label, min, max }) => (
            <div className="step" key={key} role="group" aria-label={label}>
              <span>{label}</span>
              <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={party[key] <= min} onClick={() => setParty({ ...party, [key]: party[key] - 1 })}><Icon d="M6 12h12" /></button>
              <output aria-live="polite">{party[key]}</output>
              <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={party[key] >= max} onClick={() => setParty({ ...party, [key]: party[key] + 1 })}><Icon d="M6 12h12M12 6v12" /></button>
            </div>
          ))}
          <button type="button" className="btn quiet" onClick={close}>Done</button>
        </div>
      )}

      <button className="book-go" type="submit">Check availability</button>
    </form>
  );
}
