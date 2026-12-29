import type { WorkCredit } from "../data";
import { useLocale } from "../i18n/locale";
import { STRINGS } from "../i18n/strings";

/** The words the interfaces label a credit with: "Source" (in English and in French), "출처", "出典", "Fuente", "Quelle". */
const LABELS = [...new Set(Object.values(STRINGS).map((strings) => strings.source))];

const escapeRegExp = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A label of the credit's own at the start of its text: a label word of any interface, or its plural (Sources,
 * Fuentes, Quellen), as a word of its own, alone or followed by up to four words saying what it is the source of, then
 * a colon (French sets a no-break space before it; Japanese may write its own ：). BOE's required wording opens "Fuente
 * de los datos: …", which after the label would read "Fuente Fuente de los datos", and "Source : DILA" would read
 * "Source Source". Without the colon a label word is part of the credit's own text ("Source vive (revue)", "Fuente
 * Ovejuna"), as is a word that only begins with one ("Fuenteovejuna"), and the credit is labelled: French labels its
 * credits "Source", a word many a name opens with, and such a credit keeps its label.
 */
const OWN_LABEL = new RegExp(`^(?:${LABELS.map(escapeRegExp).join("|")})(?:s|n)?(?:\\s+[\\p{L}\\p{M}’'-]+){0,4}\\s*[:：]`, "u");

/**
 * A work's source credit as one small muted line ("출처 대통령기록관"), linked to the source in a new
 * tab, labelled unless its text opens with a label of its own (see OWN_LABEL). Works without a credit
 * render nothing.
 */
export function SourceCredit({ credit, className = "" }: { credit?: WorkCredit; className?: string }) {
  const { t } = useLocale();
  if (!credit) return null;
  return (
    <p className={`break-words text-xs leading-snug text-muted ${className}`}>
      {OWN_LABEL.test(credit.text) ? null : <span className="mr-1.5 font-semibold">{t.source}</span>}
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
