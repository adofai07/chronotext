import type { WorkCredit } from "../data";
import { useLocale } from "../i18n/locale";

/**
 * A work's source credit as one small muted line ("출처 대통령기록관"), linked to the source in a new
 * tab. Works without a credit render nothing.
 */
export function SourceCredit({ credit, className = "" }: { credit?: WorkCredit; className?: string }) {
  const { t } = useLocale();
  if (!credit) return null;
  return (
    <p className={`break-words text-xs leading-snug text-muted ${className}`}>
      <span className="mr-1.5 font-semibold">{t.source}</span>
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
