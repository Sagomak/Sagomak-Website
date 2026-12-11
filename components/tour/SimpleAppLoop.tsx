/**
 * A drawn phone running an app with three buttons, on a loop: a hand taps
 * the middle one, the app finishes loading what was a skeleton on the
 * screen, and a big tick takes its place. No words and no particular app:
 * one press, the machine sorts out the rest. Pure SVG and CSS (see
 * .apploop in globals.css); with reduced motion it rests on its last frame.
 */
export function SimpleAppLoop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 440"
      role="img"
      aria-label="A hand presses one of three buttons on a phone; the loading screen clears and a tick appears."
      className={`apploop ${className}`}
    >
      <defs>
        {/* A slight tremor on every line, as if drawn by hand. */}
        <filter id="apploop-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
        <clipPath id="apploop-screen">
          <rect x="52" y="58" width="196" height="178" rx="16" />
        </clipPath>
      </defs>

      <g filter="url(#apploop-rough)">
        {/* The phone. */}
        <rect x="30" y="16" width="240" height="410" rx="38" className="al-body" />
        <rect x="36" y="22" width="228" height="398" rx="33" className="al-line al-faint" />
        <path d="M128 36 h44" className="al-line" />

        {/* The screen, still loading: an empty frame and wavy lines where
            the text will be, gently pulsing. */}
        <rect x="52" y="58" width="196" height="178" rx="16" className="al-line al-faint" />
        <g className="al-mess">
          <g className="al-skel">
            <rect x="72" y="76" width="156" height="72" rx="10" className="al-skel-box" />
            {SKELETON.map(([y, len]) => (
              <path key={y} d={wavy(72, y, len)} className="al-skel-line" />
            ))}
          </g>
        </g>

        {/* The look: a line sweeping down the screen. */}
        <g clipPath="url(#apploop-screen)">
          <g className="al-scan">
            <rect x="52" y="60" width="196" height="22" className="al-scan-glow" />
            <path d="M56 82 h188" className="al-scan-line" />
          </g>
        </g>

        {/* Done. */}
        <g className="al-done">
          <circle cx="150" cy="147" r="38" className="al-done-ring" />
          <path d="M131 148 l13 13 l26 -28" className="al-done-tick" />
        </g>

        {/* Three buttons: the whole app. */}
        <rect x="52" y="256" width="196" height="40" rx="20" className="al-btn" />
        <rect x="52" y="308" width="196" height="40" rx="20" className="al-btn al-btn-hit" />
        <rect x="52" y="360" width="196" height="40" rx="20" className="al-btn" />
        <circle cx="150" cy="276" r="7" className="al-icon" />
        <path d="M150 316 q2 10 12 12 q-10 2 -12 12 q-2 -10 -12 -12 q10 -2 12 -12 z" className="al-icon al-icon-hit" />
        <path d="M140 380 h20 M153 373 l7 7 l-7 7" className="al-icon" />
      </g>

      {/* The hand: a finger that comes in, presses once, and leaves. */}
      <g className="al-hand">
        <g filter="url(#apploop-rough)">
          <path
            d="M170 317 q0 -6 6 -6 q6 0 6 6 V336 q0 -6 6 -6 q6 0 6 6 q0 -5 6 -5 q6 0 6 5 q0 -4 5 -4 q5 0 5 5 V356 q0 20 -18 26 H184 q-10 0 -16 -8 L156 356 q-4 -7 2 -10 q6 -3 10 3 L170 352 Z"
            className="al-hand-shape"
          />
          <path d="M182 336 v9 M194 336 v9 M206 336 v8" className="al-line al-faint" />
        </g>
      </g>
    </svg>
  );
}

/* Lines of placeholder text: where each sits and how long it is. */
const SKELETON: [number, number][] = [
  [170, 150],
  [188, 128],
  [206, 144],
  [222, 90],
];

/* A gently wavy line from x, at height y, of the given length. */
function wavy(x: number, y: number, len: number) {
  const step = 12;
  let d = `M${x} ${y} q${step / 2} -3 ${step} 0`;
  for (let l = step; l + step <= len; l += step) d += ` t${step} 0`;
  return d;
}
