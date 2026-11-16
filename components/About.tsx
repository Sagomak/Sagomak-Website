import { Reveal } from "./Reveal";
import styles from "./FounderDock.module.css";

const team = ["LF", "DF", "LC", "GR", "LB"];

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
            Sagomak is an independent iOS studio. We build apps the way we
            wish more apps were built: small in scope, generous in detail, and
            built to live on your home screen for years.
          </p>
        </Reveal>

        <Reveal delay={220}>
          <div className="mt-14 flex items-center gap-4">
            <div className={`${styles.row} -space-x-3`}>
              {team.map((initials) => (
                <div key={initials} className={styles.slot}>
                  {/* Not aria-hidden any more: the initials are the avatar's
                      accessible name. The tooltip repeats them in CSS-adjacent
                      markup because generated content is not reliably exposed. */}
                  <div
                    className={`size-12 rounded-full border-2 border-ink bg-surface grid place-items-center font-mono text-sm font-medium text-ink shadow-[2px_2px_0_0_theme(colors.ink.DEFAULT)] ${styles.disc}`}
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
