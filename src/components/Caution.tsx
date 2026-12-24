import { TriangleAlert } from "lucide-react";
import type { CautionReason } from "../data";
import { useLocale } from "../i18n/locale";

/**
 * The warning sign of a work whose text may hold errors (WorkMeta.caution), in orange, right after its title on the
 * card. Its accessible name, and the tooltip a pointer shows, is the explanation the reader and the round give in
 * full. Works without a caution render nothing.
 */
export function CautionSign({ caution, size = 18, className = "" }: { caution?: CautionReason; size?: number; className?: string }) {
  const { locale, t } = useLocale();
  if (!caution) return null;
  const note = t.cautions[caution];
  // The explanation is in the interface's language, while the card around it may be marked with the work's.
  return (
    <span role="img" aria-label={note} title={note} lang={locale} className={`inline-flex text-caution ${className}`}>
      <TriangleAlert size={size} strokeWidth={2} aria-hidden="true" />
    </span>
  );
}

/**
 * The explanation of a work's caution as one small muted line under its source credit, behind the same sign.
 * Works without a caution render nothing.
 */
export function CautionNote({ caution, className = "" }: { caution?: CautionReason; className?: string }) {
  const { locale, t } = useLocale();
  if (!caution) return null;
  // The round sets its heading in the work's language; the note is in the interface's.
  return (
    <p lang={locale} className={`flex gap-1.5 text-xs leading-snug text-muted ${className}`}>
      <TriangleAlert size={14} strokeWidth={2} aria-hidden="true" className="mt-px shrink-0 text-caution" />
      <span>{t.cautions[caution]}</span>
    </p>
  );
}
