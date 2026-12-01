import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  RotateCcw,
  Send,
  User,
} from 'lucide-react';
import { formatINR, type MenuItem } from '../data/restaurantData';
import { DishVisual, FoodieLogo } from './FoodieBrandMark';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mentionedDishIds?: string[];
  timestamp: string;
}

interface AiChatAssistantProps {
  menuItems: MenuItem[];
  queuedPrompt: string | null;
  onClearQueuedPrompt: () => void;
  onSelectDishForExplorer: (dishId: string) => void;
  activeDishId?: string;
  activeOrderId?: string;
}

const SUGGESTED_QUESTIONS = [
  'I want something spicy',
  'What is inside the Crispy Honey-Chili Lotus Stem?',
  'Do you have any nut-free desserts?',
  'Check status of demo order FB-2089',
  'Do you serve sushi or ramen?',
  'My order arrived missing an item, what should I do?',
];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  content:
    "Hi! I'm FoodieBot AI, your smart food companion. Tell me what you're craving, ask about ingredients or spice levels, or share a demonstration order ID (like FB-2089) and I'll help right away.",
  timestamp: 'Now',
};

export function AiChatAssistant({
  menuItems,
  queuedPrompt,
  onClearQueuedPrompt,
  onSelectDishForExplorer,
  activeDishId,
  activeOrderId,
}: AiChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isLoading]);

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowTime,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      // Send only real conversational turns (skip static greeting if it's first)
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome-msg')
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          activeDishId,
          activeOrderId,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        mentionedDishIds?: string[];
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Unable to get a response from FoodieBot AI.');
      }

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        mentionedDishIds: data.mentionedDishIds ?? [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'FoodieBot AI is currently unavailable. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (queuedPrompt) {
      void sendMessage(queuedPrompt);
      onClearQueuedPrompt();
      inputRef.current?.focus();
    }
  }, [queuedPrompt]);

  function handleClearConversation() {
    setMessages([WELCOME_MESSAGE]);
    setErrorMsg(null);
    inputRef.current?.focus();
  }

  return (
    <section
      id="ai-chat-workspace"
      className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
      aria-label="FoodieBot AI Chat Assistant"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] shadow-sm">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DDD0] bg-[#FAF6F0]/70 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <FoodieLogo size={36} />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#231A14]">
                FoodieBot AI Assistant
              </h2>
              <p className="text-xs text-[#5C4D43]">
                Conversational menu guide · Ingredient & allergen Q&amp;A · Order &amp; support help
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClearConversation}
            disabled={isLoading || messages.length <= 1}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DFD4C4] bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#5C4D43] transition-colors hover:border-[#E85D2A] hover:text-[#231A14] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Conversation
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Main Chat Thread */}
          <div className="flex flex-col lg:col-span-8">
            <div className="h-[460px] space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const linkedDishes = (msg.mentionedDishIds ?? [])
                  .map((id) => menuItems.find((item) => item.id === id))
                  .filter((item): item is MenuItem => Boolean(item));

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    {isUser ? (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DFD4C4] bg-[#EFE8DC] text-[#231A14]">
                        <User className="h-4 w-4" />
                      </div>
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E85D2A]/20 bg-[#FAF6F0]">
                        <FoodieLogo size={24} />
                      </div>
                    )}

                    {/* Bubble + Linked Dishes */}
                    <div className={`max-w-[82%] space-y-2.5 ${isUser ? 'items-end text-right' : ''}`}>
                      <div
                        className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                          isUser
                            ? 'rounded-tr-sm bg-[#231A14] text-[#FFFDF9] text-left'
                            : 'rounded-tl-sm border border-[#E6DDD0] bg-[#FAF6F0] text-[#231A14]'
                        }`}
                      >
                        {msg.content}
                      </div>

                      {!isUser && linkedDishes.length > 0 && (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {linkedDishes.map((dish) => (
                            <button
                              key={dish.id}
                              type="button"
                              onClick={() => onSelectDishForExplorer(dish.id)}
                              className="group flex items-center gap-3 rounded-xl border border-[#E6DDD0] bg-[#FFFDF9] p-2.5 text-left transition-colors hover:border-[#E85D2A] cursor-pointer"
                            >
                              <DishVisual
                                item={dish}
                                className="h-12 w-14 shrink-0 rounded-lg"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#231A14] group-hover:text-[#E85D2A]">
                                  {dish.name}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#5C4D43] tabular-nums">
                                  {formatINR(dish.price)} · {dish.dietary} · {dish.spiceLevel}
                                </p>
                              </div>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C4D43] group-hover:text-[#E85D2A]" />
                            </button>
                          ))}
                        </div>
                      )}

                      <p
                        className={`px-1 text-[11px] text-[#7A6B5F] ${
                          isUser ? 'text-right' : 'text-left'
                        }`}
                      >
                        {isUser ? 'You' : 'FoodieBot AI'} · {msg.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E85D2A]/20 bg-[#FAF6F0]">
                    <FoodieLogo size={24} />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm border border-[#E6DDD0] bg-[#FAF6F0] px-4 py-3">
                    <div className="flex items-center gap-1.5" aria-label="FoodieBot AI is typing">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#E85D2A] [animation-delay:-0.25s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#E85D2A] [animation-delay:-0.12s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#E85D2A]" />
                      <span className="ml-2 text-xs text-[#5C4D43]">
                        Checking kitchen menu &amp; context...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mx-4 mb-3 flex items-center gap-2.5 rounded-xl border border-[#C83E2B]/30 bg-[#FDF2F0] px-4 py-2.5 text-xs text-[#8C2819] sm:mx-6"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="border-t border-[#E6DDD0] bg-[#FAF6F0]/50 p-4 sm:px-6"
            >
              <div className="flex items-center gap-2.5">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about spicy dishes, ingredients, allergies, or a demo order ID..."
                  disabled={isLoading}
                  className="min-h-[44px] flex-1 rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E85D2A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D24E1E] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Send</span>
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Suggested Prompts & Multi-Turn Context Guide */}
          <aside className="border-t border-[#E6DDD0] bg-[#FAF6F0]/45 p-5 lg:col-span-4 lg:border-t-0 lg:border-l">
            <p className="text-xs font-semibold text-[#231A14]">Suggested Questions</p>
            <p className="mt-1 text-xs text-[#5C4D43]">
              Click any prompt to test multi-turn follow-ups, menu rules, or order support.
            </p>

            <div className="mt-4 space-y-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void sendMessage(q)}
                  className="w-full rounded-xl border border-[#E6DDD0] bg-[#FFFDF9] px-3.5 py-2.5 text-left text-xs font-medium text-[#231A14] transition-colors hover:border-[#E85D2A] hover:bg-[#FAF6F0] disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="mt-6 border-t border-[#E6DDD0] pt-4">
              <p className="text-xs font-semibold text-[#3A7D5C]">Try a Follow-Up Chain</p>
              <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5C4D43]">
                <li>1. Ask &ldquo;I want something spicy&rdquo;</li>
                <li>2. Reply &ldquo;Vegetarian&rdquo;</li>
                <li>3. Reply &ldquo;Something less spicy?&rdquo;</li>
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
