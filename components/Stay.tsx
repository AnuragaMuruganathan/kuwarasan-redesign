"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { BOOKING, ROOMS, SITE } from "@/lib/content";
import { SHAPES } from "@/lib/shapes";

const STEP: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export default function Stay() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const room = ROOMS[i];

  const onKey = (e: React.KeyboardEvent) => {
    const last = ROOMS.length - 1;
    const n = e.key === "Home" ? 0 : e.key === "End" ? last : STEP[e.key] ? (i + STEP[e.key] + ROOMS.length) % ROOMS.length : -1;
    if (n < 0) return;
    e.preventDefault();
    setI(n);
    tabs.current[n]?.focus();
  };

  return (
    <div className="stay">
      <div className="stay-list">
        <h2 id="stay-h">Rooms and villas</h2>
        <div role="tablist" aria-labelledby="stay-h" aria-orientation="vertical" onKeyDown={onKey}>
          {ROOMS.map((r, n) => (
            <button
              key={r.name}
              ref={(el) => { tabs.current[n] = el; }}
              role="tab"
              id={`room-${n}`}
              aria-controls="room-panel"
              aria-selected={n === i}
              tabIndex={n === i ? 0 : -1}
              onClick={() => setI(n)}
            >
              <span>{r.name}</span>
              <span className="size">{r.size}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="stay-panel" role="tabpanel" id="room-panel" aria-labelledby={`room-${i}`}>
        <div className="window" style={{ clipPath: SHAPES[room.shape] }}>
          {ROOMS.map((r, n) => (
            <Image key={r.img} src={`/img/${r.img}.webp`} width={1080} height={720} alt={n === i ? r.alt : ""} aria-hidden={n !== i} className={n === i ? "on" : undefined} loading="lazy" />
          ))}
        </div>
        <div className="stay-detail">
          <ul>{room.has.map((h) => <li key={h}>{h}</li>)}</ul>
          <div className="actions">
            <a className="btn" href={BOOKING} target="_blank" rel="noopener">Book this room</a>
            <a className="btn quiet" href={SITE + room.href} target="_blank" rel="noopener">Details</a>
          </div>
        </div>
      </div>
    </div>
  );
}
