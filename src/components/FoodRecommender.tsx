import { useState } from 'react';
import { AlertCircle, ArrowUpRight, Loader2, SlidersHorizontal } from 'lucide-react';
import { formatINR, type MenuItem } from '../data/restaurantData';
import { DishVisual } from './FoodieBrandMark';

interface RecommendationResult {
  dish: MenuItem;
  matchReason: string;
}

interface FoodRecommenderProps {
  onViewDishDetails: (dishId: string) => void;
}

const CRAVING_EXAMPLES = [
  'Something spicy and vegetarian',
  'A light meal',
  'Something sweet',
  'A quick snack',
  'Something with paneer',
  'A filling lunch',
];

export function FoodRecommender({ onViewDishDetails }: FoodRecommenderProps) {
  const [craving, setCraving] = useState('Something spicy and vegetarian');
  const [dietary, setDietary] = useState('Any');
  const [spiceTolerance, setSpiceTolerance] = useState('Any');
  const [maxBudget, setMaxBudget] = useState('');
  const [avoidIngredients, setAvoidIngredients] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [summaryNote, setSummaryNote] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);

  async function fetchRecommendations(customCraving?: string) {
    const queryCraving = (customCraving ?? craving).trim();
    if (!queryCraving) {
      setErrorMsg('Please describe what you are in the mood for.');
      return;
    }
    if (customCraving) setCraving(customCraving);

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          craving: queryCraving,
          dietary,
          spiceTolerance,
          maxBudget: maxBudget.trim(),
          avoidIngredients: avoidIngredients.trim(),
        }),
      });
      const data = (await res.json()) as {
        summaryNote?: string;
        recommendations?: RecommendationResult[];
        error?: string;
      };
      if (!res.ok || !data.recommendations) {
        throw new Error(data.error || 'Could not generate recommendations.');
      }
      setSummaryNote(data.summaryNote ?? null);
      setRecommendations(data.recommendations);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach FoodieBot AI right now.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section id="recommendations" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="border-b border-[#E6DDD0] pb-6">
        <p className="text-sm font-medium text-[#E85D2A]">Intelligent Food Recommendations</p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#231A14] sm:text-3xl">
          Describe Your Craving, Get Three Tailored Dishes
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#5C4D43]">
          Gemini weighs your dietary preference, spice comfort, budget, and ingredients to avoid,
          matching strictly against our actual restaurant menu and prices.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchRecommendations();
          }}
          className="space-y-5"
        >
          <div>
            <label htmlFor="craving-input" className="block text-xs font-semibold text-[#231A14]">
              What are you craving right now?
            </label>
            <input
              id="craving-input"
              type="text"
              value={craving}
              onChange={(e) => setCraving(e.target.value)}
              placeholder="e.g., Something warm, comforting, and mildly spiced under ₹350"
              className="mt-2 min-h-[44px] w-full rounded-xl border border-[#DFD4C4] bg-[#FAF6F0]/60 px-4 py-2.5 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:bg-[#FFFDF9] focus:outline-none"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {CRAVING_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => void fetchRecommendations(ex)}
                  disabled={isLoading}
                  className="rounded-lg border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-1.5 text-xs font-medium text-[#5C4D43] transition-colors hover:border-[#E85D2A] hover:text-[#231A14] disabled:opacity-50 cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="rec-dietary" className="block text-xs font-semibold text-[#231A14]">
                Dietary Preference
              </label>
              <select
                id="rec-dietary"
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-3 py-2 text-sm text-[#231A14] focus:border-[#E85D2A] focus:outline-none"
              >
                <option value="Any">Any (Veg &amp; Non-Veg)</option>
                <option value="Vegetarian">Vegetarian Only</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>

            <div>
              <label htmlFor="rec-spice" className="block text-xs font-semibold text-[#231A14]">
                Spice Tolerance
              </label>
              <select
                id="rec-spice"
                value={spiceTolerance}
                onChange={(e) => setSpiceTolerance(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-3 py-2 text-sm text-[#231A14] focus:border-[#E85D2A] focus:outline-none"
              >
                <option value="Any">Any Spice Level</option>
                <option value="Mild / None">Mild or No Spice</option>
                <option value="Medium">Medium Spice</option>
                <option value="Spicy / Fiery">Spicy to Fiery</option>
              </select>
            </div>

            <div>
              <label htmlFor="rec-budget" className="block text-xs font-semibold text-[#231A14]">
                Max Budget (₹ INR)
              </label>
              <input
                id="rec-budget"
                type="number"
                min="50"
                step="10"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                placeholder="e.g., 300"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-3 py-2 text-sm tabular-nums text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="rec-avoid" className="block text-xs font-semibold text-[#231A14]">
                Ingredients to Avoid
              </label>
              <input
                id="rec-avoid"
                type="text"
                value={avoidIngredients}
                onChange={(e) => setAvoidIngredients(e.target.value)}
                placeholder="e.g., nuts, sesame, dairy"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-3 py-2 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE8DC] pt-4">
            <p className="inline-flex items-center gap-1.5 text-xs text-[#5C4D43]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#3A7D5C]" />
              Recommendations are always validated against real menu prices &amp; availability.
            </p>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E85D2A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D24E1E] disabled:opacity-55 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? 'Matching Dishes...' : 'Find 3 Matches'}
            </button>
          </div>
        </form>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#C83E2B]/30 bg-[#FDF2F0] px-4 py-3 text-sm text-[#8C2819]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="mt-6 space-y-5">
          {summaryNote && (
            <div className="rounded-xl border border-[#3A7D5C]/25 bg-[#EAF3ED]/70 px-5 py-3.5 text-sm text-[#231A14]">
              <span className="font-semibold text-[#2E664A]">FoodieBot AI Pairing Note:</span>{' '}
              {summaryNote}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {recommendations.map(({ dish, matchReason }, idx) => (
              <article
                key={dish.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9]"
              >
                <DishVisual item={dish} className="aspect-[4/3] w-full" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-xs font-medium text-[#E85D2A]">
                    Match 0{idx + 1} · {dish.dietary} · {dish.spiceLevel}
                  </p>
                  <div className="mt-1.5 flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#231A14]">
                      {dish.name}
                    </h3>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#231A14] shrink-0">
                      {formatINR(dish.price)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#5C4D43]">
                    {dish.description}
                  </p>

                  <div className="mt-3 rounded-xl bg-[#FAF6F0] p-3">
                    <p className="text-[11px] font-semibold text-[#231A14]">
                      Why it matches your craving
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C4D43]">{matchReason}</p>
                  </div>

                  <p className="mt-3 text-xs text-[#7A6B5F]">
                    <span className="font-semibold text-[#5C4D43]">Main ingredients:</span>{' '}
                    {dish.ingredients.slice(0, 4).join(', ')}
                  </p>

                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => onViewDishDetails(dish.id)}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#DFD4C4] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#231A14] transition-colors hover:border-[#E85D2A] hover:text-[#E85D2A] cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
