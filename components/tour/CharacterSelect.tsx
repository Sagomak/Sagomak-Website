"use client";

import { useState } from "react";

export type Character = {
  initials: string;
  name: string;
  power: string;
  stats: [string, number][];
};

/**
 * The founders as the roster of a game: five drawn characters standing on
 * their pedestals, breathing like idle game sprites. Pointing at one (or
 * tapping, or focusing it with the keyboard) lights its pedestal and opens
 * its card right below it.
 */
export function CharacterSelect({ cast }: { cast: Character[] }) {
  const [on, setOn] = useState<number | null>(null);
  const n = cast.length;
  const c = on === null ? null : cast[on];

  return (
    <div className="charsel relative" style={{ "--n": n, "--i": on ?? 0 } as React.CSSProperties} onMouseLeave={() => setOn(null)}>
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {cast.map((p, i) => (
          <li key={p.initials} data-on={on === i || undefined} className="charsel-slot">
            <button
              type="button"
              aria-label={p.name || p.initials}
              aria-expanded={on === i}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onClick={() => setOn(i)}
              className="block w-full outline-none"
            >
              <Figure v={i} />
            </button>
          </li>
        ))}
      </ul>

      {/* The card, under whoever is pointed at. */}
      <div className="charsel-cardzone relative" aria-live="polite">
        {c ? (
          <>
            <span aria-hidden className="charsel-caret" />
            <div
              key={on}
              data-sketch="card"
              className="charsel-card absolute top-4 rounded-[14px] border border-rule bg-surface p-5"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-hand text-xl text-[color:var(--sk-note)]">player {String(on! + 1).padStart(2, "0")}</span>
                <span className="label-mono !text-[10px]">founder</span>
              </div>
              <p className="mt-1 font-serif text-2xl font-bold leading-tight text-ink">{c.name || `“${c.initials}”`}</p>
              {c.power && <p className="mt-1 font-hand text-lg leading-snug text-[color:var(--sk-note)]">{c.power}</p>}
              {c.stats.length > 0 && (
              <dl className="mt-4 grid gap-2 text-xs text-muted">
                {c.stats.map(([k, v]) => (
                  <div key={k} className="flex items-center gap-3">
                    <dt className="w-16">{k}</dt>
                    <dd className="flex gap-1.5" aria-label={`${v} of 5`}>
                      {Array.from({ length: 5 }, (_, j) => (
                        <span key={j} className={`size-3 rotate-12 rounded-[2px] border border-ink ${j < v ? "bg-amber" : ""}`} />
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              )}
            </div>
          </>
        ) : (
          <p className="pt-8 text-center font-hand text-xl text-muted">point at someone to see their card</p>
        )}
      </div>
    </div>
  );
}

/* Fixed colours, like a sticker: the same in both themes. */
const INK = "#0a0f1e";
const SKIN = "#f7efe0";
const PANTS = "#2e3f5c";
const SHIRT = ["#e8a020", "#2f8f83", "#d0643a", "#f5d98a", "#7d8fb3"];
const HAIR = ["#6b4423", "#a0612b", "#4a3b30", "#8a5a2b", "#d0643a"];

/* An outlined limb: a thick dark stroke under a thinner coloured one. */
function Limb({ d, color, w = 7 }: { d: string; color: string; w?: number }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + 3.2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </>
  );
}

/* A drawn character and its pedestal in one picture, so the feet stand
   exactly on the pedestal's top. Each has its own haircut, shirt, pose
   and something in hand. */
function Figure({ v }: { v: number }) {
  const shirt = SHIRT[v];
  /* Arms from the shoulders (47,93) and (73,93): [left, right, hands]. */
  const pose: [string, string, [number, number][]][] = [
    ["M47 93 L43 109 L44 124", "M73 93 L80 108 L69 112", [[44, 124], [69, 112]]],
    ["M47 93 L37 106 L46 118", "M73 93 L81 109 L71 105", [[46, 118], [71, 105]]],
    ["M47 93 L36 106 L45 118", "M73 93 L84 106 L75 118", [[45, 118], [75, 118]]],
    ["M47 93 L43 109 L45 124", "M73 93 L80 110 L71 113", [[45, 124], [71, 113]]],
    ["M47 93 L41 109 L41 124", "M73 93 L79 109 L79 124", [[41, 124], [79, 124]]],
  ];
  const [la, ra, hands] = pose[v];
  const glasses = v === 1 || v === 3;
  const hair = [
    <path key="h" d="M46 63 L47 50 L53 56 L56 45 L60 53 L64 44 L67 54 L72 48 L74 63 Q60 55 46 63 Z" />,
    <path key="h" d="M45 65 Q41 55 49 52 Q51 44 60 46 Q69 42 72 51 Q80 54 75 65 Q60 55 45 65 Z" />,
    <path key="h" d="M46 65 Q44 50 60 49 Q75 49 75 63 Q66 54 51 59 Z" />,
    <g key="h">
      <circle cx="60" cy="47" r="5.5" />
      <path d="M46 63 Q47 51 60 51 Q73 51 74 63 Q60 55 46 63 Z" />
    </g>,
    <g key="h">
      <path d="M45 62 Q45 46 60 46 Q75 46 75 62 Z" fill={shirt} />
      <path d="M44 62 Q60 58 76 62" strokeWidth="4" stroke={INK} />
      <circle cx="60" cy="44" r="3.4" fill={SKIN} />
    </g>,
  ][v];

  return (
    <svg viewBox="0 0 120 210" aria-hidden className="charsel-fig mx-auto block w-full max-w-[170px]">
      {/* The pedestal. */}
      <g className="charsel-ped">
        <path className="charsel-ped-side" d="M12 178 v20 q48 22 96 0 v-20" />
        <ellipse className="charsel-ped-top" cx="60" cy="178" rx="48" ry="11" />
        <path className="charsel-ped-line" d="M12 178 v20 q48 22 96 0 v-20" />
      </g>
      <ellipse cx="60" cy="179" rx="20" ry="3.5" fill={INK} opacity="0.25" />

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Legs and shoes stay planted. */}
        <Limb d="M53 128 L52 173" color={PANTS} w={9} />
        <Limb d="M67 128 L68 173" color={PANTS} w={9} />
        <ellipse cx="50" cy="176" rx="7.5" ry="3.6" fill={INK} />
        <ellipse cx="70" cy="176" rx="7.5" ry="3.6" fill={INK} />

        {/* Everything above the waist breathes. */}
        <g className="charsel-breathe">
          <Limb d={la} color={shirt} />
          <Limb d={ra} color={shirt} />
          <path d="M45 88 Q60 81 75 88 L77 131 Q60 135 43 131 Z" fill={shirt} stroke={INK} strokeWidth="2.4" />
          <path d="M54 86 Q60 92 66 86" stroke={INK} strokeWidth="2" />
          <path d="M60 96 v28" stroke={INK} strokeWidth="1.4" opacity="0.35" />
          {hands.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.8" fill={SKIN} stroke={INK} strokeWidth="2" />
          ))}

          {/* What each one holds. */}
          {v === 0 && <path d="M64 121 L74 101" stroke={INK} strokeWidth="5" />}
          {v === 0 && <path d="M64 121 L74 101" stroke="#e8a020" strokeWidth="2.6" />}
          {v === 1 && <rect x="66" y="94" width="9" height="14" rx="2" fill={INK} />}
          {v === 3 && (
            <g stroke={INK} strokeWidth="2">
              <path d="M64 106 h11 l-1 12 h-9 z" fill="#ffffff" />
              <path d="M75 109 q5 0 4 4 q-1 3 -4 3" />
              <path d="M67 103 q-2 -3 0 -5 M71 103 q-2 -3 0 -5" opacity="0.6" />
            </g>
          )}

          <g className="charsel-head">
            <rect x="56" y="76" width="8" height="10" fill={SKIN} stroke={INK} strokeWidth="2" />
            <circle cx="60" cy="66" r="14" fill={SKIN} stroke={INK} strokeWidth="2.4" />
            <g fill={HAIR[v]} stroke={INK} strokeWidth="2.2">
              {hair}
            </g>
            <g className="charsel-eyes" fill={INK}>
              <circle cx="55" cy="67" r="1.5" />
              <circle cx="65" cy="67" r="1.5" />
            </g>
            {glasses && (
              <g stroke={INK} strokeWidth="1.8">
                <circle cx="55" cy="67" r="4" />
                <circle cx="65" cy="67" r="4" />
                <path d="M59 67 h2" />
              </g>
            )}
            <path d="M55.5 73 q4.5 3.4 9 0" stroke={INK} strokeWidth="2" />
            <circle cx="50" cy="72" r="2.2" fill="#e8a020" opacity="0.35" />
            <circle cx="70" cy="72" r="2.2" fill="#e8a020" opacity="0.35" />
          </g>
        </g>
      </g>
    </svg>
  );
}
