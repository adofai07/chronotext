import { useLocale } from "../i18n/locale";

export interface TimelineMarker {
  key: string;
  percent: number;
  /** 1–6 block colour; omitted markers use the current text colour. */
  colorIndex?: number;
  label?: string;
}

interface TimelineBarProps {
  markers: TimelineMarker[];
  /** Show the 0% / 50% / 100% scale under the track. */
  showScale?: boolean;
  /** Show each marker's percentage next to it (single-marker card use). */
  showValue?: boolean;
  /** Glide markers to new positions (e.g. the reader's position following the scroll). */
  animate?: boolean;
  /** Decimal places for the `showValue` percentage. */
  decimals?: number;
  className?: string;
  ariaLabel?: string;
}

const TICKS = [0, 25, 50, 75, 100];

function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/** Sleek Swiss horizontal progress track marking where passages fall across the whole work. */
export function TimelineBar({ markers, showScale = false, showValue = false, animate = false, decimals = 0, className = "", ariaLabel }: TimelineBarProps) {
  const { t } = useLocale();
  return (
    <div className={className} role="img" aria-label={ariaLabel ?? markers.map((m) => `${Math.round(m.percent)}%`).join(", ")}>
      <div className="relative h-5">
        <div className="absolute inset-x-0 top-1/2 h-px bg-current opacity-60" />
        {TICKS.map((tick) => (
          <div
            key={tick}
            className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-current opacity-60"
            style={{ left: `${tick}%` }}
          />
        ))}
        {markers.map((marker) => (
          <div
            key={marker.key}
            className={`absolute top-0 flex h-5 -translate-x-1/2 items-center ${animate ? "motion-safe:transition-[left] motion-safe:duration-200 motion-safe:ease-out" : ""}`}
            style={{ left: `${clamp(marker.percent)}%` }}
          >
            <div
              className="h-5 w-[3px]"
              style={{ background: marker.colorIndex ? `var(--block-${marker.colorIndex}-bg)` : "currentColor" }}
            />
            {marker.label && (
              <span
                className="micro tnum absolute -top-4 left-1/2 -translate-x-1/2 px-1"
                style={{
                  background: marker.colorIndex ? `var(--block-${marker.colorIndex}-bg)` : "currentColor",
                  color: marker.colorIndex ? `var(--block-${marker.colorIndex}-ink)` : "inherit",
                }}
              >
                {marker.label}
              </span>
            )}
          </div>
        ))}
      </div>
      {(showScale || showValue) && (
        <div className="micro tnum mt-1 flex justify-between opacity-80">
          <span>0%</span>
          {showValue && markers[0] ? (
            <span className="font-bold opacity-100">{t.through(markers[0].percent.toFixed(decimals))}</span>
          ) : (
            <span>50%</span>
          )}
          <span>100%</span>
        </div>
      )}
    </div>
  );
}
