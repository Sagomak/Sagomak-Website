import Image from "next/image";

/**
 * The Sagomak mark in the header: the simplified dot S (the larger dots
 * only), which still reads as an S at nav size. The full 44-dot mark lives
 * at /sagomak-mark.svg for large uses: link previews and the Organization
 * schema logo.
 */
export function LogoMark({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  /* Navy dots on parchment, parchment dots on ink: the theme picks one. */
  return (
    <>
      <Image
        src="/sagomak-icon.svg"
        width={size}
        height={size}
        alt="Sagomak logo"
        priority
        className={`inline-block dark:hidden ${className}`}
      />
      <Image
        src="/sagomak-icon-dark.svg"
        width={size}
        height={size}
        alt="Sagomak logo"
        priority
        className={`hidden dark:inline-block ${className}`}
      />
    </>
  );
}
