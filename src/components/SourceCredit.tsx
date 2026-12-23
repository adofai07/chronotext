import type { WorkCredit } from "../data";
import { useLocale } from "../i18n/locale";
import { STRINGS } from "../i18n/strings";

/** The word each interface labels a credit with: "Source", "출처", "出典", "Fuente". */
const LABELS = Object.values(STRINGS).map((strings) => strings.source);

/**
 * True when a credit's own text opens with a label word, in any interface's language: BOE's required wording
 * opens "Fuente de los datos: …", which after the label would read "Fuente Fuente de los datos". A word that
 * only begins with one ("Fuenteovejuna") is no label.
 */
const opensWithLabel = (text: string) => LABELS.some((word) => text.startsWith(word) && !/[\p{L}\p{N}]/u.test(text.charAt(word.length)));

/**
 * A work's source credit as one small muted line ("출처 대통령기록관"), linked to the source in a new
 * tab, labelled unless its text already opens with a label word of its own (see opensWithLabel). Works
 * without a credit render nothing.
 */
export function SourceCredit({ credit, className = "" }: { credit?: WorkCredit; className?: string }) {
  const { t } = useLocale();
  if (!credit) return null;
  return (
    <p className={`break-words text-xs leading-snug text-muted ${className}`}>
      {opensWithLabel(credit.text) ? null : <span className="mr-1.5 font-semibold">{t.source}</span>}
      {credit.url ? (
        <a href={credit.url} target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink hover:decoration-current">
          {credit.text}
        </a>
      ) : (
        credit.text
      )}
    </p>
  );
}
