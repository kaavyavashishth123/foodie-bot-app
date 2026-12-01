import { useMemo, useState } from 'react';
import { MessageSquareText, Search } from 'lucide-react';
import { formatINR, type MenuItem } from '../data/restaurantData';
import { DishVisual } from './FoodieBrandMark';

interface SmartMenuSectionProps {
  menuItems: MenuItem[];
  onExploreDish: (dishId: string) => void;
  onAskAiAboutDish: (dishName: string) => void;
}

const MENU_FILTERS = [
  'All',
  'Starters',
  'Main Course',
  'Vegetarian',
  'Non-Vegetarian',
  'Snacks',
  'Desserts',
  'Beverages',
] as const;

type MenuFilter = (typeof MENU_FILTERS)[number];

export function SmartMenuSection({
  menuItems,
  onExploreDish,
  onAskAiAboutDish,
}: SmartMenuSectionProps) {
  const [activeFilter, setActiveFilter] = useState<MenuFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesFilter =
        activeFilter === 'All' ||
        item.category === activeFilter ||
        item.dietary === activeFilter;

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.cuisine.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [menuItems, activeFilter, searchQuery]);

  return (
    <section id="smart-menu" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DDD0] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-[#E85D2A]">Smart Menu Assistant</p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#231A14] sm:text-3xl">
            Kitchen Menu &amp; Verified Ingredients
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#5C4D43]">
            Browse all demonstration restaurant dishes. FoodieBot AI references this exact menu and
            pricing—never inventing items or hidden charges.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A6B5F]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dish or ingredient..."
            aria-label="Search menu dishes or ingredients"
            className="min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] py-2 pr-4 pl-10 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:outline-none"
          />
        </div>
      </div>

      {/* Category & Dietary Filter Tabs */}
      <div className="mt-5 flex flex-wrap gap-1.5 rounded-xl bg-[#EFE8DC]/70 p-1.5">
        {MENU_FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#FFFDF9] text-[#231A14] shadow-sm'
                  : 'text-[#5C4D43] hover:text-[#231A14]'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-10 text-center">
          <p className="font-display text-lg font-medium text-[#231A14]">
            No menu items match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="mt-1.5 text-sm text-[#5C4D43]">
            Try clearing your search or ask FoodieBot AI for the closest available option.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('All');
            }}
            className="mt-4 rounded-lg border border-[#DFD4C4] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#231A14] hover:border-[#E85D2A] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm"
            >
              <DishVisual item={item} className="aspect-[4/3] w-full" />

              <div className="flex flex-1 flex-col p-5">
                {/* Unboxed metadata with typographic separators */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#5C4D43]">
                  <span className="truncate">
                    {item.category} ·{' '}
                    <span
                      className={
                        item.dietary === 'Vegetarian'
                          ? 'font-semibold text-[#3A7D5C]'
                          : 'font-semibold text-[#E85D2A]'
                      }
                    >
                      {item.dietary}
                    </span>{' '}
                    · {item.spiceLevel === 'None' ? 'No Spice' : `${item.spiceLevel} Spice`}
                  </span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold text-[#231A14]">
                    {item.name}
                  </h3>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#231A14] shrink-0">
                    {formatINR(item.price)}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5C4D43]">
                  {item.description}
                </p>

                <p className="mt-3 text-xs text-[#7A6B5F]">
                  <span className="font-semibold text-[#5C4D43]">Key ingredients:</span>{' '}
                  {item.ingredients.slice(0, 4).join(', ')}
                  {item.ingredients.length > 4 ? ` +${item.ingredients.length - 4} more` : ''}
                </p>

                <div className="mt-auto flex items-center gap-2 border-t border-[#EFE8DC] pt-4 mt-4">
                  <button
                    type="button"
                    onClick={() => onExploreDish(item.id)}
                    className="min-h-[40px] flex-1 rounded-xl border border-[#DFD4C4] bg-[#FAF6F0] px-3 py-2 text-xs font-semibold text-[#231A14] transition-colors hover:border-[#E85D2A] cursor-pointer whitespace-nowrap"
                  >
                    Explore Details
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAiAboutDish(`Tell me more about the ${item.name} and its allergens.`)
                    }
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#E85D2A]/10 px-3.5 py-2 text-xs font-semibold text-[#C94718] transition-colors hover:bg-[#E85D2A] hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    Ask AI
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
