import { ArrowRight, MessageSquareText, UtensilsCrossed } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/restaurantData';

interface LandingSectionsProps {
  onStartChatting: (initialPrompt?: string) => void;
  onExploreMenu: () => void;
}

export function LandingSections({ onStartChatting, onExploreMenu }: LandingSectionsProps) {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#E85D2A]">
              FoodieBot AI · Your Smart Food Companion
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#231A14] [text-wrap:balance]">
              Cravings? Questions? We&apos;ve Got You Covered.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C4D43] sm:text-lg">
              Ask in plain language for spice-matched dishes, explore real ingredients and allergen
              notes, track demonstration orders, and resolve dining feedback with intelligent
              support grounded in our kitchen menu.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onStartChatting()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E85D2A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#D24E1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D2A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareText className="h-4 w-4" />
                Start Chatting
              </button>
              <button
                type="button"
                onClick={onExploreMenu}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-5 py-3 text-sm font-semibold text-[#231A14] transition-colors duration-150 hover:border-[#E85D2A]/50 hover:bg-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A14] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UtensilsCrossed className="h-4 w-4 text-[#E85D2A]" />
                Explore Menu
              </button>
            </div>

            <div className="mt-8 border-t border-[#E6DDD0] pt-5">
              <p className="text-xs font-medium text-[#7A6B5F]">
                Try asking FoodieBot AI right away:
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[
                  'I want something spicy and vegetarian',
                  'What is in the Smoked Butter Chicken Bowl?',
                  'Check demo order FB-2089',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onStartChatting(prompt)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DDD0] bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#5C4D43] transition-colors hover:border-[#E85D2A] hover:text-[#231A14] cursor-pointer"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="h-3 w-3 text-[#E85D2A]" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#EFE8DC] shadow-sm">
              <img
                src={HERO_IMAGE_URL}
                alt="Freshly prepared artisanal dishes including spiced paneer skewers, vegetable noodles, flatbreads, and mango coolers"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#231A14]/85 via-[#231A14]/45 to-transparent p-5 sm:p-6">
                <p className="text-xs font-medium text-[#FAF6F0]/85">
                  14 Kitchen Dishes · Real-Time Gemini Menu Grounding
                </p>
                <p className="mt-1 font-display text-lg font-medium text-white">
                  Honest ingredient guidance, spice matching, and instant dining support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights & How It Works */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-[#E6DDD0] pt-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-[#3A7D5C]">How FoodieBot AI Works</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#231A14] sm:text-3xl [text-wrap:balance]">
                Conversational intelligence grounded in real kitchen data.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5C4D43]">
                Every recommendation, ingredient explanation, and support reply is generated live
                using Google Gemini against our verified menu and demonstration order records—never
                inventing dishes, prices, or allergy claims.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-8">
              <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6">
                <p className="font-mono text-xs font-medium text-[#E85D2A]">01. Taste & Context</p>
                <h3 className="mt-2.5 text-base font-semibold text-[#231A14]">
                  Remembers Your Cravings
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C4D43]">
                  Start broad with &ldquo;something spicy&rdquo;, narrow to vegetarian, or ask for a
                  milder swap—FoodieBot AI keeps full conversational context across turns.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6">
                <p className="font-mono text-xs font-medium text-[#3A7D5C]">02. Menu & Allergens</p>
                <h3 className="mt-2.5 text-base font-semibold text-[#231A14]">
                  Transparent Ingredients
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C4D43]">
                  Breaks down preparation styles, spice profiles, and unfamiliar terms in plain
                  language, with careful staff verification reminders on allergens.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6">
                <p className="font-mono text-xs font-medium text-[#E85D2A]">03. Orders & Care</p>
                <h3 className="mt-2.5 text-base font-semibold text-[#231A14]">
                  Order & Complaint Triage
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C4D43]">
                  Inspect demonstration order statuses in real time and classify guest feedback with
                  empathetic responses and human-escalation routing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Platform */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6 sm:p-8">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-[#E85D2A]">About FoodieBot AI</p>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-[#231A14] sm:text-2xl">
                Built for thoughtful hospitality in modern dining
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5C4D43]">
                Guests often hesitate when menus use unfamiliar culinary terms, unclear spice
                ratings, or hidden allergens. FoodieBot AI bridges kitchen knowledge and front-of-house
                care—helping diners choose confidently while assisting restaurant teams with
                consistent, empathetic support triage.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 border-t border-[#E6DDD0] pt-4 lg:col-span-4 lg:justify-end lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
              <div>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#231A14]">14</p>
                <p className="text-xs text-[#5C4D43]">Menu Dishes</p>
              </div>
              <div className="border-l border-[#E6DDD0] pl-4">
                <p className="font-mono text-xl font-semibold tabular-nums text-[#3A7D5C]">4</p>
                <p className="text-xs text-[#5C4D43]">Demo Orders</p>
              </div>
              <div className="border-l border-[#E6DDD0] pl-4">
                <p className="font-mono text-xl font-semibold tabular-nums text-[#E85D2A]">7</p>
                <p className="text-xs text-[#5C4D43]">Triage Categories</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
