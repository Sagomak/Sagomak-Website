import { Reveal } from "./Reveal";
import styles from "./FounderDock.module.css";

/* Each founder gets a step of the amber scale, ink through pale gold, with
   ink or paper initials chosen for contrast on that fill. */
const team = [
  { initials: "LF", fill: "bg-ink text-parchment" },
  { initials: "DF", fill: "bg-amber-800 text-parchment" },
  { initials: "LC", fill: "bg-amber-600 text-ink" },
  { initials: "GR", fill: "bg-amber-400 text-ink" },
  { initials: "LB", fill: "bg-amber-200 text-ink" },
];

export function About() {
  return (
    <section
      id="about"
      className="section-anchor ribbons-about relative border-t border-rule py-24 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <div className="section-rule">
            <div>
              <p className="label-mono mb-1">Studio</p>
              <p className="section-title">About</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-wordmark text-balance leading-[1.05] max-w-5xl text-ink">
            Five people. One studio.
            <br />
            <span className="text-amber-deep">
              iPhone apps with a clear point of view.
            </span>
          </h2>
        </Reveal>
        <Reveal delay={140}>
          <p className="mt-8 max-w-2xl font-sans text-ink-600 leading-relaxed text-lg">
            {/* The studio line, set as on the home page. */}
            We are{" "}
            <span className="bg-gradient-to-r from-amber-800 via-amber-500 to-amber-400 bg-clip-text font-semibold text-transparent">
              Sagomak
            </span>
            , we develop the next generation of{" "}
            <span className="whitespace-nowrap font-semibold">human-to-machine</span>{" "}
            interaction software.
          </p>
        </Reveal>

        <Reveal delay={220}>
          <div className="mt-14 flex items-center gap-4">
            <div className={`${styles.row} -space-x-3`}>
              {team.map(({ initials, fill }) => (
                <div key={initials} className={styles.slot}>
                  {/* Not aria-hidden any more: the initials are the avatar's
                      accessible name. The tooltip repeats them in CSS-adjacent
                      markup because generated content is not reliably exposed. */}
                  <div
                    className={`size-12 rounded-full border-2 border-ink ${fill} grid place-items-center font-mono text-sm font-medium shadow-[2px_2px_0_0_theme(colors.ink.DEFAULT)] ${styles.disc}`}
                  >
                    {initials}
                  </div>
                  <span className={styles.tip} aria-hidden>
                    {initials}
                  </span>
                </div>
              ))}
            </div>
            <p className="font-mono text-sm text-muted">
              The five founders: design, engineering, product.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
