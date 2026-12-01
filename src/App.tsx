import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import {
  DEMO_ORDERS,
  INITIAL_COMPLAINTS,
  MENU_ITEMS,
  type ComplaintRecord,
  type DemoOrder,
  type MenuItem,
} from './data/restaurantData';
import { FoodieLogo } from './components/FoodieBrandMark';
import { LandingSections } from './components/LandingSections';
import { AiChatAssistant } from './components/AiChatAssistant';
import { SmartMenuSection } from './components/SmartMenuSection';
import { FoodRecommender } from './components/FoodRecommender';
import { FoodExplorer } from './components/FoodExplorer';
import { OrderSupportSection } from './components/OrderSupportSection';
import { ComplaintManager } from './components/ComplaintManager';

export default function App() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [orders, setOrders] = useState<DemoOrder[]>(DEMO_ORDERS);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>(INITIAL_COMPLAINTS);

  const [selectedDishId, setSelectedDishId] = useState<string>(MENU_ITEMS[0].id);
  const [activeOrderId, setActiveOrderId] = useState<string>('FB-2089');
  const [queuedChatPrompt, setQueuedChatPrompt] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function syncBackendData() {
      try {
        const [menuRes, ordersRes, complaintsRes] = await Promise.all([
          fetch('/api/menu'),
          fetch('/api/orders'),
          fetch('/api/complaints'),
        ]);
        if (cancelled) return;
        if (menuRes.ok) {
          const data = (await menuRes.json()) as { items?: MenuItem[] };
          if (Array.isArray(data.items) && data.items.length > 0) setMenuItems(data.items);
        }
        if (ordersRes.ok) {
          const data = (await ordersRes.json()) as { orders?: DemoOrder[] };
          if (Array.isArray(data.orders) && data.orders.length > 0) setOrders(data.orders);
        }
        if (complaintsRes.ok) {
          const data = (await complaintsRes.json()) as { complaints?: ComplaintRecord[] };
          if (Array.isArray(data.complaints)) setComplaints(data.complaints);
        }
      } catch {
        // Initial data already loaded cleanly for immediate render
      }
    }
    void syncBackendData();
    return () => {
      cancelled = true;
    };
  }, []);

  function scrollToSection(id: string) {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleStartChatting(initialPrompt?: string) {
    if (initialPrompt) {
      setQueuedChatPrompt(initialPrompt);
    }
    scrollToSection('ai-chat-workspace');
  }

  function handleSelectDishForExplorer(dishId: string) {
    setSelectedDishId(dishId);
    scrollToSection('food-explorer');
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#231A14]">
      {/* Top Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E6DDD0] bg-[#FAF6F0]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D2A]"
          >
            <FoodieLogo size={30} />
            <span className="font-display text-lg font-semibold tracking-tight text-[#231A14]">
              FoodieBot AI
            </span>
          </a>

          {/* Zone 2: 5 Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[#5C4D43] lg:flex"
          >
            <button
              type="button"
              onClick={() => scrollToSection('smart-menu')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231A14] hover:underline hover:underline-offset-4 cursor-pointer"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('recommendations')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231A14] hover:underline hover:underline-offset-4 cursor-pointer"
            >
              Recommendations
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('food-explorer')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231A14] hover:underline hover:underline-offset-4 cursor-pointer"
            >
              Explorer
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('order-support')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231A14] hover:underline hover:underline-offset-4 cursor-pointer"
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('complaint-management')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231A14] hover:underline hover:underline-offset-4 cursor-pointer"
            >
              Complaints
            </button>
          </nav>

          {/* Zone 3: Primary Action + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStartChatting()}
              className="min-h-[40px] rounded-xl bg-[#E85D2A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D24E1E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Chatting
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] text-[#231A14] lg:hidden cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#E6DDD0] bg-[#FFFDF9] px-4 py-3 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {[
                { label: 'AI Chat Assistant', id: 'ai-chat-workspace' },
                { label: 'Smart Menu', id: 'smart-menu' },
                { label: 'Food Recommendations', id: 'recommendations' },
                { label: 'Food Explorer', id: 'food-explorer' },
                { label: 'Order Support', id: 'order-support' },
                { label: 'Complaint Management', id: 'complaint-management' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="min-h-[44px] rounded-lg px-3 py-2 text-left text-sm font-medium text-[#231A14] hover:bg-[#FAF6F0] cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Journey */}
      <main id="top" className="space-y-20 pb-20">
        <LandingSections
          onStartChatting={handleStartChatting}
          onExploreMenu={() => scrollToSection('smart-menu')}
        />

        <AiChatAssistant
          menuItems={menuItems}
          queuedPrompt={queuedChatPrompt}
          onClearQueuedPrompt={() => setQueuedChatPrompt(null)}
          onSelectDishForExplorer={handleSelectDishForExplorer}
          activeDishId={selectedDishId}
          activeOrderId={activeOrderId}
        />

        <SmartMenuSection
          menuItems={menuItems}
          onExploreDish={handleSelectDishForExplorer}
          onAskAiAboutDish={(prompt) => handleStartChatting(prompt)}
        />

        <FoodRecommender onViewDishDetails={handleSelectDishForExplorer} />

        <FoodExplorer
          menuItems={menuItems}
          selectedDishId={selectedDishId}
          onSelectDish={(id) => setSelectedDishId(id)}
        />

        <OrderSupportSection
          orders={orders}
          activeOrderId={activeOrderId}
          onSelectOrderId={(id) => setActiveOrderId(id)}
        />

        <ComplaintManager
          complaints={complaints}
          onComplaintSubmitted={(updatedList) => setComplaints(updatedList)}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E6DDD0] bg-[#FFFDF9]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <FoodieLogo size={26} />
              <span className="font-display text-base font-semibold text-[#231A14]">
                FoodieBot AI
              </span>
            </div>
            <p className="text-xs text-[#5C4D43]">
              Your Smart Food Companion · Demonstration restaurant menu, order records, and support
              triage.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium text-[#5C4D43]">
            <button
              type="button"
              onClick={() => scrollToSection('ai-chat-workspace')}
              className="hover:text-[#231A14] cursor-pointer"
            >
              AI Chat
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('smart-menu')}
              className="hover:text-[#231A14] cursor-pointer"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('recommendations')}
              className="hover:text-[#231A14] cursor-pointer"
            >
              Recommendations
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('food-explorer')}
              className="hover:text-[#231A14] cursor-pointer"
            >
              Food Explorer
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('order-support')}
              className="hover:text-[#231A14] cursor-pointer"
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('complaint-management')}
              className="hover:text-[#231A14] cursor-pointer"
            >
              Complaints
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
