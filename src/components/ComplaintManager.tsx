import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PhoneCall,
} from 'lucide-react';
import type { ComplaintCategory, ComplaintRecord } from '../data/restaurantData';

interface ComplaintManagerProps {
  complaints: ComplaintRecord[];
  onComplaintSubmitted: (updatedList: ComplaintRecord[], newest: ComplaintRecord) => void;
}

const CATEGORIES: Array<'All' | ComplaintCategory> = [
  'All',
  'Food quality',
  'Incorrect order',
  'Missing items',
  'Delayed order',
  'Payment enquiry',
  'Customer service',
  'Other',
];

export function ComplaintManager({
  complaints,
  onComplaintSubmitted,
}: ComplaintManagerProps) {
  const [customerName, setCustomerName] = useState('');
  const [orderId, setOrderId] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestSubmitted, setLatestSubmitted] = useState<ComplaintRecord | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'All' | ComplaintCategory>('All');
  const [selectedRecordId, setSelectedRecordId] = useState<string>(complaints[0]?.id ?? '');

  const filteredComplaints = useMemo(() => {
    if (categoryFilter === 'All') return complaints;
    return complaints.filter((c) => c.category === categoryFilter);
  }, [complaints, categoryFilter]);

  const activeRecord =
    complaints.find((c) => c.id === selectedRecordId) ?? filteredComplaints[0] ?? complaints[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (description.trim().length < 10) {
      setErrorMsg('Please describe your issue in at least 10 characters so FoodieBot AI can analyze it.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          orderId: orderId.trim(),
          description: description.trim(),
        }),
      });
      const data = (await res.json()) as {
        complaint?: ComplaintRecord;
        complaints?: ComplaintRecord[];
        error?: string;
      };

      if (!res.ok || !data.complaint || !data.complaints) {
        throw new Error(data.error || 'Could not analyze or submit your complaint.');
      }

      setLatestSubmitted(data.complaint);
      setSelectedRecordId(data.complaint.id);
      onComplaintSubmitted(data.complaints, data.complaint);
      setCustomerName('');
      setOrderId('');
      setDescription('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit complaint right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="complaint-management" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="border-b border-[#E6DDD0] pb-6">
        <p className="text-sm font-medium text-[#E85D2A]">Complaint Management System</p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#231A14] sm:text-3xl">
          AI-Assisted Feedback Triage &amp; Resolution Dashboard
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#5C4D43]">
          Submit a demonstration complaint below. Google Gemini automatically classifies the issue,
          summarizes key details, drafts an empathetic response, and flags complex cases for a human
          representative.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Submission Form + Confirmation */}
        <div className="space-y-5 lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6"
          >
            <h3 className="font-display text-lg font-semibold text-[#231A14]">
              Submit Customer Feedback
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="cmp-name" className="block text-xs font-semibold text-[#231A14]">
                  Your Name (Optional)
                </label>
                <input
                  id="cmp-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Priya K."
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FAF6F0]/50 px-3.5 py-2 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:bg-[#FFFDF9] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cmp-order" className="block text-xs font-semibold text-[#231A14]">
                  Demo Order ID (Optional)
                </label>
                <input
                  id="cmp-order"
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="e.g., FB-2089"
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FAF6F0]/50 px-3.5 py-2 font-mono text-sm text-[#231A14] placeholder:font-sans placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:bg-[#FFFDF9] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cmp-desc" className="block text-xs font-semibold text-[#231A14]">
                Describe What Happened
              </label>
              <textarea
                id="cmp-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell us about food quality, missing items, delays, billing questions, or service experience..."
                className="mt-1.5 w-full rounded-xl border border-[#DFD4C4] bg-[#FAF6F0]/50 p-3.5 text-sm text-[#231A14] placeholder:text-[#8A7B6F] focus:border-[#E85D2A] focus:bg-[#FFFDF9] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                'The Spicy Paneer Tikka Wrap was missing from my pickup bag.',
                'My order FB-1042 has been delayed over 40 minutes and I was charged twice.',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setDescription(sample)}
                  className="rounded-lg border border-[#E6DDD0] bg-[#FAF6F0] px-2.5 py-1 text-left text-[11px] font-medium text-[#5C4D43] hover:border-[#E85D2A] hover:text-[#231A14] cursor-pointer"
                >
                  Use sample: &ldquo;{sample.slice(0, 42)}...&rdquo;
                </button>
              ))}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-[#C83E2B]/30 bg-[#FDF2F0] px-3.5 py-2.5 text-xs text-[#8C2819]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#E85D2A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D24E1E] disabled:opacity-55 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Analyzing with Gemini...' : 'Submit & Analyze Complaint'}
            </button>
          </form>

          {latestSubmitted && (
            <div className="rounded-2xl border border-[#3A7D5C]/35 bg-[#EAF3ED]/75 p-5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3A7D5C]" />
                <div>
                  <p className="text-sm font-semibold text-[#231A14]">
                    Demonstration Complaint Logged ({latestSubmitted.id})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C4D43]">
                    Classified as <span className="font-semibold text-[#231A14]">{latestSubmitted.category}</span>.
                    Note: No automatic refund or live staff dispatch has been executed in this demo.
                  </p>
                </div>
              </div>
              {latestSubmitted.escalationRequired && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#D89B3C]/40 bg-[#FFF9ED] p-3 text-xs text-[#6B4B16]">
                  <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#C47B15]" />
                  <span>
                    <span className="font-semibold">Human Representative Recommended:</span>{' '}
                    {latestSubmitted.escalationReason}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Demonstration Complaints Dashboard */}
        <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#231A14]">
                Demonstration Complaints Dashboard
              </h3>
              <p className="text-xs text-[#5C4D43]">
                {complaints.length} demonstration records · Select any record to inspect AI triage
              </p>
            </div>
          </div>

          {/* Category Filter Bar */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#231A14] text-white'
                      : 'bg-[#FAF6F0] text-[#5C4D43] hover:text-[#231A14]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* List of Complaints */}
          <div className="mt-4 divide-y divide-[#EFE8DC] rounded-xl border border-[#E6DDD0]">
            {filteredComplaints.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#7A6B5F]">
                No demonstration complaints in &ldquo;{categoryFilter}&rdquo; yet.
              </p>
            ) : (
              filteredComplaints.map((rec) => {
                const isSelected = activeRecord?.id === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedRecordId(rec.id)}
                    className={`block w-full p-4 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#FAF6F0]' : 'bg-[#FFFDF9] hover:bg-[#FAF6F0]/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#231A14]">
                        {rec.id} · {rec.customerName}
                        {rec.orderId ? ` (${rec.orderId})` : ''}
                      </span>
                      <span className="text-[#5C4D43]">
                        <span className="font-semibold text-[#E85D2A]">{rec.category}</span> ·{' '}
                        {rec.escalationRequired ? 'Human Escalation' : 'Standard Triage'} ·{' '}
                        {rec.createdAt}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C4D43]">
                      {rec.summary}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Selected Record AI Analysis Detail */}
          {activeRecord && (
            <div className="mt-5 space-y-3 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs font-semibold text-[#231A14]">
                  AI Triage Analysis · {activeRecord.id}
                </p>
                <span className="text-xs font-semibold text-[#E85D2A]">
                  Category: {activeRecord.category}
                </span>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-[#5C4D43]">Customer Report</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#231A14]">
                  &ldquo;{activeRecord.description}&rdquo;
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-[#5C4D43]">Short Summary</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#231A14]">
                  {activeRecord.summary}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-[#3A7D5C]">
                  Suggested Customer Response
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#231A14]">
                  {activeRecord.suggestedResponse}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-[#5C4D43]">Recommended Resolution</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#231A14]">
                  {activeRecord.recommendedResolution}
                </p>
              </div>

              <div
                className={`rounded-lg border p-3 text-xs ${
                  activeRecord.escalationRequired
                    ? 'border-[#D89B3C]/40 bg-[#FFF9ED] text-[#6B4B16]'
                    : 'border-[#3A7D5C]/25 bg-[#EAF3ED]/70 text-[#2E664A]'
                }`}
              >
                <span className="font-semibold">
                  Escalation Recommendation:{' '}
                  {activeRecord.escalationRequired
                    ? 'Contact Human Representative'
                    : 'Standard Support Follow-Up'}
                </span>{' '}
                — {activeRecord.escalationReason}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
