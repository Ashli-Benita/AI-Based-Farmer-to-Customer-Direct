import { Check } from 'lucide-react';
import { VISUAL_CROPS } from '../data/visualCrops';
import { speakTamil } from '../services/speechService';

/**
 * Large picture-tap crop selector so farmers with minimal literacy can choose crops
 * without typing. Automatically maps to the matching MySQL category and speaks selection aloud.
 */
export default function VisualCropPicker({
  selectedNameEn,
  categories = [],
  onSelectCrop,
  speakOnTap = true,
}) {
  const resolveCategoryId = (categoryEn) => {
    const match = categories.find(
      (c) => c.nameEn?.toLowerCase() === categoryEn?.toLowerCase()
    );
    return match?.id ? String(match.id) : categories[0]?.id ? String(categories[0].id) : '';
  };

  const handleTap = (crop) => {
    if (speakOnTap) {
      speakTamil(`${crop.nameTa} தேர்வு செய்யப்பட்டது`, { lang: 'ta-IN' });
    }
    onSelectCrop({
      ...crop,
      categoryId: resolveCategoryId(crop.categoryEn),
    });
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
      {VISUAL_CROPS.map((crop) => {
        const isSelected =
          selectedNameEn?.trim().toLowerCase() === crop.nameEn.toLowerCase();

        return (
          <button
            key={crop.id}
            type="button"
            onClick={() => handleTap(crop)}
            className={`relative flex flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition active:scale-[0.97] ${
              isSelected
                ? 'border-emerald-700 bg-emerald-50 shadow-sm'
                : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40'
            }`}
          >
            {isSelected && (
              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-700 text-white">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            )}
            <span className="text-3xl leading-none" role="img" aria-hidden="true">
              {crop.emoji}
            </span>
            <span className="mt-2 block text-sm font-extrabold text-slate-900">
              {crop.nameTa}
            </span>
            <span className="mt-0.5 block text-[11px] font-medium text-slate-500">
              {crop.nameEn}
            </span>
          </button>
        );
      })}
    </div>
  );
}
