import { useId, type ReactNode } from "react";
import type { Locale } from "../i18n/strings";

/** A flag's drawing, at 3:2, with ids made unique to each copy (the menu shows the current language's flag twice). */
type Drawing = { viewBox: string; draw: (id: string) => ReactNode };

/** The Union Flag at 3:2, its saltires running corner to corner as in the flag's 3:5 pattern, the red counterchanged. */
const UNION_FLAG: Drawing = {
  viewBox: "0 0 45 30",
  draw: (id) => (
    <>
      <clipPath id={`${id}-t`}>
        <path d="M22.5,15h22.5v15zv15h-22.5zh-22.5v-15zv-15h22.5z" />
      </clipPath>
      <path d="M0,0h45v30h-45z" fill="#012169" />
      <path d="M0,0L45,30M45,0L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0L45,30M45,0L0,30" clipPath={`url(#${id}-t)`} stroke="#c8102e" strokeWidth="4" />
      <path d="M22.5,0v30M0,15h45" stroke="#fff" strokeWidth="10" />
      <path d="M22.5,0v30M0,15h45" stroke="#c8102e" strokeWidth="6" />
    </>
  ),
};

/** 태극기: the 태극 on the diagonal, 건 ☰ and 곤 ☷ on it, 감 ☵ and 리 ☲ on the other, each broken bar cut in white. */
const TAEGUKGI: Drawing = {
  viewBox: "-36 -24 72 48",
  draw: (id) => (
    <>
      <path d="M-36-24h72v48h-72z" fill="#fff" />
      <g transform="rotate(-56.3099325)">
        <g id={`${id}-g`}>
          <path id={`${id}-b`} d="M-6-25H6M-6-22H6M-6-19H6" stroke="#000" strokeWidth="2" />
          <use href={`#${id}-b`} y="44" />
        </g>
        <path d="M0,17v10" stroke="#fff" strokeWidth="1" />
        <circle r="12" fill="#cd2e3a" />
        <path d="M0-12A6,6 0 0 0 0,0A6,6 0 0 1 0,12A12,12 0 0,1 0-12z" fill="#0047a0" />
      </g>
      <g transform="rotate(-123.6900675)">
        <use href={`#${id}-g`} />
        <path d="M0-23.5v3M0,17v3.5M0,23.5v3" stroke="#fff" strokeWidth="1" />
      </g>
    </>
  ),
};

/** 日の丸 as the 1999 national flag act sets it: a red disc three-fifths of the height across, at the centre, on white. */
const HINOMARU: Drawing = {
  viewBox: "-15 -10 30 20",
  draw: () => (
    <>
      <path d="M-15-10h30v20h-30z" fill="#fff" />
      <circle r="6" fill="#bc002d" />
    </>
  ),
};

/**
 * La rojigualda as the Constitution (art. 4.1) and Ley 39/1981 set it: three horizontal stripes, red, yellow and red,
 * the yellow twice as wide as each red, at 3:2. It leaves out the coat of arms, whose detail cannot be drawn legibly
 * at menu size.
 */
const ROJIGUALDA: Drawing = {
  viewBox: "0 0 30 20",
  draw: () => (
    <>
      <path d="M0,0h30v20h-30z" fill="#aa151b" />
      <path d="M0,5h30v10h-30z" fill="#f1bf00" />
    </>
  ),
};

const FLAGS: Record<Locale, Drawing> = { en: UNION_FLAG, ko: TAEGUKGI, ja: HINOMARU, es: ROJIGUALDA };

/**
 * The flag beside an interface language in the language menu: that of the country the language comes from, wherever
 * most of its speakers now live (the United Kingdom's for English, Spain's for Spanish). Drawn here because Windows
 * has no flag emoji (it shows the letters). Decorative: the language's name labels it.
 */
export function Flag({ locale }: { locale: Locale }) {
  const id = `flag${useId().replace(/[^\w-]/g, "")}`;
  const { viewBox, draw } = FLAGS[locale];
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      className="block h-[0.9em] w-[1.35em] shrink-0"
      // A hairline in the text's own colour, so white fields stay visible on the canvas and on the inverted current row.
      style={{ boxShadow: "0 0 0 1px color-mix(in srgb, currentColor 22%, transparent)" }}
    >
      {draw(id)}
    </svg>
  );
}
