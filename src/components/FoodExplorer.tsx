import { useState } from 'react';
import { AlertCircle, AlertTriangle, Loader2, Send } from 'lucide-react';
import { formatINR, type MenuItem } from '../data/restaurantData';
import { DishVisual } from './FoodieBrandMark';

interface FoodExplorerProps {
  menuItems: MenuItem[];
  selectedDishId: string;
  onSelectDish: (dishId: string) => void;
}

const EXPLORER_PROMPTS = [
  'Explain unfamiliar ingredients in simple words',
  'How is this dish prepared and what does it taste like?',
  'What should someone with food allergies know before ordering?',
];

export function FoodExplorer({
  menuItems,
  selectedDishId,
  onSelectDish,
}: FoodExplorerProps) {
  const dish = menuItems.find((m) => m.id === selectedDishId) ?? menuItems[0];
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!dish) return null;

  async function askAboutDish(promptText: string) {
    const cleanQ = promptText.trim();
    if (!cleanQ || isLoading) return;
    setQuestion(cleanQ);
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/explore/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dishId: dish.id, question: cleanQ }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !data.answer) {
        throw new Error(data.error || 'Could not get an explanation from FoodieBot AI.');
      }
      setAiAnswer(data.answer);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach FoodieBot AI.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section id="food-explorer" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DDD0] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-[#3A7D5C]">Interactive Food Explorer</p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#231A14] sm:text-3xl">
            Ingredients, Craft &amp; Allergen Transparency
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#5C4D43]">
            Select any dish to inspect its preparation method, flavour profile, and known
            allergens—or ask FoodieBot AI to translate culinary terms into plain language.
          </p>
        </div>

        <div className="w-full md:w-72">
          <label htmlFor="explorer-dish-select" className="block text-xs font-semibold text-[#5C4D43]">
            Choose Dish to Inspect
          </label>
          <select
            id="explorer-dish-select"
            value={dish.id}
            onChange={(e) => {
              onSelectDish(e.target.value);
              setAiAnswer(null);
              setErrorMsg(null);
            }}
            className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-3.5 py-2 text-sm font-medium text-[#231A14] focus:border-[#E85D2A] focus:outline-none"
          >
            {menuItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({formatINR(item.price)})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Dish Detail Card */}
        <div className="overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] lg:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-12">
            <DishVisual
              item={dish}
              className="aspect-[4/3] sm:col-span-5 sm:aspect-auto sm:h-full"
            />
            <div className="p-6 sm:col-span-7">
              <p className="text-xs font-medium text-[#5C4D43]">
                {dish.category} ·{' '}
                <span
                  className={
                    dish.dietary === 'Vegetarian'
                      ? 'font-semibold text-[#3A7D5C]'
                      : 'font-semibold text-[#E85D2A]'
                  }
                >
                  {dish.dietary}
                </span>{' '}
                · {dish.cuisine}
              </p>

              <div className="mt-1.5 flex items-baseline justify-between gap-3">
                <h3 className="font-display text-2xl font-semibold text-[#231A14]">
                  {dish.name}
                </h3>
                <span className="font-mono text-base font-semibold tabular-nums text-[#231A14] shrink-0">
                  {formatINR(dish.price)}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#5C4D43]">{dish.description}</p>

              <dl className="mt-5 space-y-3 border-t border-[#EFE8DC] pt-4 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-[#231A14]">Preparation Style</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-[#5C4D43]">
                    {dish.preparationStyle}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-xs font-semibold text-[#231A14]">Flavour Profile</dt>
                    <dd className="mt-0.5 text-xs leading-relaxed text-[#5C4D43]">
                      {dish.flavorProfile}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#231A14]">Spice Level</dt>
                    <dd className="mt-0.5 text-xs text-[#5C4D43]">
                      {dish.spiceLevel} · Prep ~{dish.prepTime}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          <div className="border-t border-[#EFE8DC] bg-[#FAF6F0]/60 px-6 py-5">
            <p className="text-xs font-semibold text-[#231A14]">Main Ingredients</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C4D43]">
              {dish.ingredients.join(' · ')}
            </p>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#D89B3C]/35 bg-[#FFF9ED] p-3.5 text-xs text-[#6B4B16]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C47B15]" />
              <div>
                <p className="font-semibold">
                  Known Allergens:{' '}
                  {dish.allergensKnown
                    ? dish.allergensKnown.join(', ')
                    : 'Not fully verified — confirm directly with staff'}
                </p>
                <p className="mt-1 leading-relaxed">
                  {dish.allergenNote} Allergen-free safety cannot be guaranteed without direct
                  confirmation from restaurant kitchen staff.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Ingredient Explainer Panel */}
        <div className="flex flex-col rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6 lg:col-span-5">
          <p className="text-xs font-semibold text-[#E85D2A]">Ask FoodieBot AI</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#231A14]">
            Decode Ingredients &amp; Technique
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5C4D43]">
            Wondering what &ldquo;kasuri methi&rdquo;, &ldquo;kala namak&rdquo;, or &ldquo;roomali
            flatbread&rdquo; means? Ask about {dish.name}.
          </p>

          <div className="mt-4 space-y-2">
            {EXPLORER_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                disabled={isLoading}
                onClick={() => void askAboutDish(p)}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3.5 py-2 text-left text-xs font-medium text-[#231A14] transition-colors hover:border-[#E85D2A] disabled:opacity-50 cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askAboutDish(question);
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask anything about ${dish.name}...`}
              disabled={isLoading}
              className="min-h-[42px] flex-1 rounded-xl border border-[#DFD4C4] bg-[#FAF6F0]/50 px-3.5 py-2 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:bg-[#FFFDF9] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !question.trim()}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#231A14] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3B2D24] disabled:opacity-45 cursor-pointer shrink-0"
              aria-label="Ask AI about dish"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-[#C83E2B]/30 bg-[#FDF2F0] px-3.5 py-2.5 text-xs text-[#8C2819]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mt-4 flex-1 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]/70 p-4">
            {isLoading ? (
              <div className="flex items-center gap-2 text-xs text-[#5C4D43]">
                <Loader2 className="h-4 w-4 animate-spin text-[#E85D2A]" />
                <span>FoodieBot AI is explaining {dish.name}...</span>
              </div>
            ) : aiAnswer ? (
              <div className="space-y-1.5 text-sm leading-relaxed whitespace-pre-line text-[#231A14]">
                <p className="text-xs font-semibold text-[#3A7D5C]">FoodieBot AI Explanation</p>
                <p>{aiAnswer}</p>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-[#7A6B5F]">
                Select a quick prompt above or type your own question to get a clear, plain-language
                culinary explanation powered by Gemini.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
