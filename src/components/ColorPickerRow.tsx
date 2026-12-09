import { Check } from 'lucide-react';
import { FACTION_PALETTES, getColorLabel, SELECTABLE_COLORS } from '../data/factions';
import { Lang, UI_TEXT } from '../i18n/translations';
import { FactionColorId } from '../types/game';

interface ColorPickerRowProps {
  selectedColor: FactionColorId;
  lang: Lang;
  onSelectColor: (color: FactionColorId) => void;
}

export function ColorPickerRow({ selectedColor, lang, onSelectColor }: ColorPickerRowProps) {
  const t = UI_TEXT[lang];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.chooseColor}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">{getColorLabel(selectedColor, lang)}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {SELECTABLE_COLORS.map((colorId) => {
          const pal = FACTION_PALETTES[colorId];
          const isSelected = selectedColor === colorId;
          const label = getColorLabel(colorId, lang);

          return (
            <button
              key={colorId}
              type="button"
              onClick={() => onSelectColor(colorId)}
              aria-label={label}
              title={label}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-transform cursor-pointer border-2 ${
                isSelected
                  ? 'scale-110 border-slate-900 dark:border-white shadow-md'
                  : 'border-slate-300 dark:border-slate-700 hover:scale-105 opacity-85 hover:opacity-100'
              }`}
              style={{ backgroundColor: pal.swatchHex }}
            >
              {isSelected && <Check className="w-4 h-4 text-slate-950 stroke-[3]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
