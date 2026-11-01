import { saveViewPrefs } from "@/actions/view";
import { Select } from "@/components/ui/select";
import {
  inputClass,
  labelClass,
  secondaryButton,
} from "@/components/ui/styles";
import {
  MAX_BAR_MINUTES,
  MIN_BAR_MINUTES,
  RANGE_OPTIONS,
  type ViewPrefs,
} from "@/lib/view-prefs";

const PRESETS = [15, 30, 60, 120, 180, 360, 720, 1440];

export function BarSettings({
  prefs,
  open,
}: {
  prefs: ViewPrefs;
  open?: string;
}) {
  const rangeLabel = RANGE_OPTIONS.find(
    (r) => r.hours === prefs.rangeHours,
  )?.label;

  return (
    <div className="mt-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <form action={saveViewPrefs} className="flex flex-wrap items-end gap-3">
        {open && <input type="hidden" name="open" value={open} />}

        <div className={labelClass}>
          <span>Range</span>
          <Select
            name="range"
            aria-label="Range"
            defaultValue={String(prefs.rangeHours)}
            options={RANGE_OPTIONS.map((r) => ({
              value: String(r.hours),
              label: r.label,
            }))}
            className="w-36"
          />
        </div>

        <label className={labelClass}>
          Minutes per bar
          <input
            name="bar"
            type="number"
            list="bar-presets"
            min={MIN_BAR_MINUTES}
            max={MAX_BAR_MINUTES}
            step={1}
            required
            defaultValue={prefs.requestedBarMinutes}
            className={`${inputClass} w-36`}
          />
          <datalist id="bar-presets">
            {PRESETS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>

        <button className={`${secondaryButton} min-h-10`}>Apply</button>
      </form>

      <p className="mt-3 text-xs text-neutral-500">
        Last {rangeLabel} · {prefs.bars} bars · each bar = {prefs.barMinutes}{" "}
        min.{" "}
        {prefs.adjusted && (
          <span className="text-amber-600 dark:text-amber-400">
            Bar size raised from {prefs.requestedBarMinutes} min so the range
            fits in 120 bars.{" "}
          </span>
        )}
        <span className="text-green-600">Green</span> all checks passed,{" "}
        <span className="text-amber-500">amber</span> some failed,{" "}
        <span className="text-red-600">red</span> mostly failed, grey no data.
      </p>
    </div>
  );
}
