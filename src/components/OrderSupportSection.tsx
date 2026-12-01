import { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, Search, Send } from 'lucide-react';
import { formatINR, type DemoOrder, type OrderStatus } from '../data/restaurantData';

interface OrderSupportSectionProps {
  orders: DemoOrder[];
  activeOrderId: string;
  onSelectOrderId: (orderId: string) => void;
}

const ORDER_STAGES: OrderStatus[] = [
  'Order received',
  'Preparing',
  'Ready for pickup',
  'Completed',
];

export function OrderSupportSection({
  orders,
  activeOrderId,
  onSelectOrderId,
}: OrderSupportSectionProps) {
  const [lookupInput, setLookupInput] = useState(activeOrderId || 'FB-2089');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);

  const selectedOrder =
    orders.find((o) => o.orderId.toUpperCase() === activeOrderId.toUpperCase()) ?? orders[1] ?? orders[0];

  function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    const found = orders.find((o) => o.orderId.toUpperCase() === cleaned);
    if (!found) {
      setLookupError(
        `Demonstration order "${cleaned || 'empty'}" not found. Try FB-1042, FB-2089, FB-3150, or FB-4091.`
      );
      return;
    }
    setLookupError(null);
    setAiAnswer(null);
    onSelectOrderId(found.orderId);
  }

  async function askOrderAi(promptText?: string) {
    const cleanQ = (promptText ?? question).trim();
    if (!cleanQ || !selectedOrder || isAsking) return;
    if (promptText) setQuestion(promptText);
    setIsAsking(true);
    setAskError(null);

    try {
      const res = await fetch('/api/orders/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: selectedOrder.orderId, question: cleanQ }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !data.answer) {
        throw new Error(data.error || 'Could not retrieve order assistance.');
      }
      setAiAnswer(data.answer);
    } catch (err) {
      setAskError(err instanceof Error ? err.message : 'Order AI assistant unavailable.');
    } finally {
      setIsAsking(false);
    }
  }

  const stageIndex = selectedOrder ? ORDER_STAGES.indexOf(selectedOrder.status) : 0;

  return (
    <section id="order-support" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DDD0] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-[#E85D2A]">Order Support Assistant</p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#231A14] sm:text-3xl">
            Simulated Order Lookup &amp; Status Help
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#5C4D43]">
            Enter a demonstration order ID to review items, totals, and status, or ask FoodieBot AI
            about preparation details and next steps.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#3A7D5C]/30 bg-[#EAF3ED] px-3.5 py-2 text-xs font-medium text-[#2E664A]">
          <Info className="h-4 w-4 shrink-0" />
          <span>Demonstration Data Only — Not Connected to Live POS</span>
        </div>
      </div>

      {/* Lookup Bar + Quick Sample IDs */}
      <div className="mt-6 rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 sm:p-6">
        <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A6B5F]" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter demo order ID (e.g., FB-2089)"
              aria-label="Demonstration Order ID"
              className="min-h-[44px] w-full rounded-xl border border-[#DFD4C4] bg-[#FAF6F0]/50 py-2.5 pr-4 pl-10 font-mono text-sm text-[#231A14] placeholder:font-sans placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:bg-[#FFFDF9] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#231A14] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3A2D24] cursor-pointer whitespace-nowrap shrink-0"
          >
            Check Demo Order
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#5C4D43]">Sample Demo IDs:</span>
          {orders.map((order) => {
            const active = selectedOrder?.orderId === order.orderId;
            return (
              <button
                key={order.orderId}
                type="button"
                onClick={() => {
                  setLookupInput(order.orderId);
                  setLookupError(null);
                  setAiAnswer(null);
                  onSelectOrderId(order.orderId);
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E85D2A] bg-[#E85D2A]/10 text-[#C94718]'
                    : 'border-[#E6DDD0] bg-[#FAF6F0] text-[#5C4D43] hover:border-[#E85D2A] hover:text-[#231A14]'
                }`}
              >
                {order.orderId} · {order.status}
              </button>
            );
          })}
        </div>

        {lookupError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-[#C83E2B]/30 bg-[#FDF2F0] px-4 py-2.5 text-xs text-[#8C2819]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{lookupError}</span>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Order Details & Status Tracker */}
          <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE8DC] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#3A7D5C]">
                  Demonstration Order · {selectedOrder.placedAt}
                </p>
                <h3 className="mt-1 font-mono text-xl font-semibold text-[#231A14]">
                  {selectedOrder.orderId}
                </h3>
                <p className="mt-1 text-xs text-[#5C4D43]">
                  Guest: {selectedOrder.customerAlias} · {selectedOrder.pickupCounter}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-[#5C4D43]">Current Status</p>
                <p className="mt-0.5 text-sm font-semibold text-[#E85D2A]">
                  {selectedOrder.status}
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#5C4D43]">
                  {selectedOrder.estimatedReady}
                </p>
              </div>
            </div>

            {/* 4-Stage Progress */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ORDER_STAGES.map((stage, idx) => {
                const completed = idx <= stageIndex;
                const current = idx === stageIndex;
                return (
                  <div
                    key={stage}
                    className={`rounded-xl border p-3 ${
                      current
                        ? 'border-[#E85D2A] bg-[#E85D2A]/8'
                        : completed
                          ? 'border-[#3A7D5C]/30 bg-[#EAF3ED]/70'
                          : 'border-[#E6DDD0] bg-[#FAF6F0]/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          current
                            ? 'text-[#E85D2A]'
                            : completed
                              ? 'text-[#3A7D5C]'
                              : 'text-[#B4A79A]'
                        }`}
                      />
                      <span className="font-mono text-[11px] text-[#7A6B5F]">0{idx + 1}</span>
                    </div>
                    <p
                      className={`mt-1 text-xs font-semibold ${
                        completed ? 'text-[#231A14]' : 'text-[#8A7B6F]'
                      }`}
                    >
                      {stage}
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-sm text-[#5C4D43]">{selectedOrder.summary}</p>

            {/* Items Table */}
            <div className="mt-5 border-t border-[#EFE8DC] pt-4">
              <p className="text-xs font-semibold text-[#231A14]">Items Ordered</p>
              <ul className="mt-3 divide-y divide-[#EFE8DC]">
                {selectedOrder.items.map((line) => (
                  <li key={line.dishId} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                    <div>
                      <p className="font-medium text-[#231A14]">
                        <span className="font-mono tabular-nums">{line.quantity}x</span> {line.name}
                      </p>
                      {line.notes && (
                        <p className="mt-0.5 text-xs text-[#7A6B5F]">Note: {line.notes}</p>
                      )}
                    </div>
                    <span className="font-mono text-sm tabular-nums text-[#231A14]">
                      {formatINR(line.unitPrice * line.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 space-y-1 border-t border-[#E6DDD0] pt-3 text-xs text-[#5C4D43]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatINR(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span className="font-mono tabular-nums">{formatINR(selectedOrder.tax)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold text-[#231A14]">
                  <span>Order Total</span>
                  <span className="font-mono tabular-nums">{formatINR(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order AI Q&A */}
          <div className="flex flex-col rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6 lg:col-span-5">
            <p className="text-xs font-semibold text-[#E85D2A]">AI Order Assistant</p>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#231A14]">
              Questions About {selectedOrder.orderId}?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C4D43]">
              Ask about allergens in your order items, pickup timing, or what to do if you need a
              modification.
            </p>

            <div className="mt-4 space-y-2">
              {[
                `What allergens are in order ${selectedOrder.orderId}?`,
                'Where and when do I pick up this demonstration order?',
                'Can I change spice level or cancel an item right now?',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={isAsking}
                  onClick={() => void askOrderAi(preset)}
                  className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-3.5 py-2 text-left text-xs font-medium text-[#231A14] transition-colors hover:border-[#E85D2A] disabled:opacity-50 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askOrderAi();
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={`Ask about ${selectedOrder.orderId}...`}
                disabled={isAsking}
                className="min-h-[42px] flex-1 rounded-xl border border-[#DFD4C4] bg-[#FAF6F0]/50 px-3.5 py-2 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:bg-[#FFFDF9] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isAsking || !question.trim()}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#E85D2A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D24E1E] disabled:opacity-45 cursor-pointer shrink-0"
                aria-label="Ask AI about order"
              >
                {isAsking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>

            {askError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-[#C83E2B]/30 bg-[#FDF2F0] px-3.5 py-2.5 text-xs text-[#8C2819]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{askError}</span>
              </div>
            )}

            <div className="mt-4 flex-1 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]/70 p-4">
              {isAsking ? (
                <div className="flex items-center gap-2 text-xs text-[#5C4D43]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#E85D2A]" />
                  <span>Reviewing demonstration order {selectedOrder.orderId}...</span>
                </div>
              ) : aiAnswer ? (
                <div className="space-y-1.5 text-sm leading-relaxed whitespace-pre-line text-[#231A14]">
                  <p className="text-xs font-semibold text-[#3A7D5C]">
                    FoodieBot AI Order Guidance
                  </p>
                  <p>{aiAnswer}</p>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-[#7A6B5F]">
                  Ask a question above to see how FoodieBot AI explains order contents, pickup
                  details, and support boundaries using demonstration order records.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
