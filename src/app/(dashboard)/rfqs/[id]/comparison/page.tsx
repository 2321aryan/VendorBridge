'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { calculateVendorRecommendations, VendorScore } from '@/lib/ai-engine';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Award, 
  ThumbsUp, 
  DollarSign, 
  Truck, 
  Star, 
  FileSignature, 
  Check
} from 'lucide-react';

export default function BidComparison({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const rfqId = resolvedParams.id;
  const { rfqs, quotations, addApproval, user } = useStore();

  const [scores, setScores] = useState<VendorScore[]>([]);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [remarks, setRemarks] = useState('');
  const [isSubmittingApproval, setIsSubmittingApproval] = useState(false);

  const rfq = rfqs.find(r => r.id === rfqId);
  const rfqQuotes = quotations.filter(q => q.rfq_id === rfqId && q.status === 'submitted');

  useEffect(() => {
    const quotes = quotations.filter(q => q.rfq_id === rfqId && q.status === 'submitted');
    if (quotes.length > 0) {
      // Map quotations for AI recommendations
      const itemsForScoring = quotes.map(q => ({
        vendorId: q.vendor_id,
        companyName: q.company_name || 'Apex Vendor',
        rating: q.rating || 4.5,
        price: Number(q.price),
        deliveryDays: q.delivery_days
      }));

      const results = calculateVendorRecommendations(itemsForScoring);
      setScores(results);
    }
  }, [rfqId, quotations]);

  if (!rfq || rfqQuotes.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
        <p className="text-slate-400">No submitted quotations to compare.</p>
        <Link href={`/rfqs/${rfqId}`} className="text-indigo-400 hover:underline mt-2 inline-block text-sm">
          Return to RFQ details
        </Link>
      </div>
    );
  }

  // 1. Identify highlights
  const prices = rfqQuotes.map(q => Number(q.price));
  const minPrice = Math.min(...prices);
  
  const deliveries = rfqQuotes.map(q => q.delivery_days);
  const minDelivery = Math.min(...deliveries);

  const bestScore = scores[0];

  // 2. Trigger approval routing
  const handleRequestApproval = async () => {
    if (!selectedQuoteId) return;
    setIsSubmittingApproval(true);
    try {
      await addApproval({
        quotation_id: selectedQuoteId,
        manager_id: user?.id || 'manager-id',
        remarks: remarks || 'Forwarded for final manager authorization based on AI score indices.',
        status: 'pending'
      });
      router.push('/approvals');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingApproval(false);
    }
  };

  const isOfficerOrAdmin = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link href={`/rfqs/${rfqId}`} className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-xs text-slate-500 font-medium">Comparison Portal</span>
          <h1 className="text-xl font-bold text-slate-100">Quotation Matrix Analysis</h1>
        </div>
      </div>

      {/* AI Recommendation Banner */}
      {bestScore && (
        <div className="bg-gradient-to-r from-indigo-950/40 via-indigo-900/10 to-slate-900/60 border border-indigo-500/30 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <Award className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">AI Intelligent Recommendation</span>
                  <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold px-2 py-0.5 rounded">
                    Score: {bestScore.totalScore}/100
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-100 mt-1">{bestScore.companyName}</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Highly recommended due to optimized cost vs. speed ratio. Scoring factors: Price Efficiency ({bestScore.priceScore}%), Delivery turnaround speed ({bestScore.deliveryScore}%), and Rating ({bestScore.ratingScore}%).
                </p>
              </div>
            </div>
            {isOfficerOrAdmin && (
              <button
                onClick={() => {
                  setSelectedQuoteId(rfqQuotes.find(q => q.vendor_id === bestScore.vendorId)?.id || null);
                  setRemarks(`AI recommended: ${bestScore.companyName} (Score ${bestScore.totalScore}/100)`);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white transition whitespace-nowrap"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                Select AI Suggestion
              </button>
            )}
          </div>
        </div>
      )}

      {/* Comparison Grid Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-sm text-slate-200">Side-by-Side Bids</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Supplier name</th>
                <th className="py-3 px-3">Quoted Price</th>
                <th className="py-3 px-3">Lead Time</th>
                <th className="py-3 px-3">Quality Rating</th>
                <th className="py-3 px-3">Notes</th>
                <th className="py-3 px-3 text-center">AI Recommendation Score</th>
                {isOfficerOrAdmin && <th className="py-3 px-4 text-right">Select</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rfqQuotes.map((quote) => {
                const isLowestPrice = Number(quote.price) === minPrice;
                const isFastestDelivery = quote.delivery_days === minDelivery;
                const scoreObj = scores.find(s => s.vendorId === quote.vendor_id);
                
                return (
                  <tr 
                    key={quote.id} 
                    className={`hover:bg-slate-950/40 transition 
                      ${selectedQuoteId === quote.id ? 'bg-indigo-950/10' : ''}
                    `}
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-200">
                      {quote.company_name}
                    </td>
                    
                    <td className="py-3.5 px-3">
                      <div className="space-y-1">
                        <span className="font-bold text-slate-100">₹{Number(quote.price).toLocaleString('en-IN')}</span>
                        {isLowestPrice && (
                          <span className="flex items-center gap-0.5 text-[9px] font-semibold text-emerald-400 bg-emerald-950/20 border border-emerald-900/40 px-1.5 py-0.2 rounded w-fit">
                            <DollarSign className="w-2.5 h-2.5" />
                            Lowest Quote
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="space-y-1">
                        <span className="text-slate-300 font-medium">{quote.delivery_days} days</span>
                        {isFastestDelivery && (
                          <span className="flex items-center gap-0.5 text-[9px] font-semibold text-indigo-400 bg-indigo-950/20 border border-indigo-900/40 px-1.5 py-0.2 rounded w-fit">
                            <Truck className="w-2.5 h-2.5" />
                            Fastest Delivery
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                        <span className="font-semibold text-slate-300">{Number(quote.rating || 0).toFixed(1)}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 max-w-[200px] truncate text-slate-400" title={quote.notes}>
                      {quote.notes || 'No description notes.'}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-indigo-900/60 bg-slate-950 text-indigo-400 font-extrabold text-[11px]">
                        {scoreObj?.totalScore || 0}%
                      </div>
                    </td>

                    {isOfficerOrAdmin && (
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedQuoteId(quote.id);
                            setRemarks(`Forwarded bid from ${quote.company_name} (Price ₹${Number(quote.price).toLocaleString('en-IN')}) for approval.`);
                          }}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center cursor-pointer transition ml-auto
                            ${selectedQuoteId === quote.id 
                              ? 'border-indigo-400 bg-indigo-500 text-white' 
                              : 'border-slate-700 bg-slate-800 hover:border-indigo-500'
                            }
                          `}
                        >
                          {selectedQuoteId === quote.id && <Check className="w-3.5 h-3.5 font-bold" />}
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Select Approval Requisition Action Form */}
      {selectedQuoteId && isOfficerOrAdmin && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm text-slate-200">Submit Selected Quote for Manager Authorization</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Remarks / Procurement Justification</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Describe your reasoning for selecting this vendor bid (e.g. Lowest quotation / Fastest delivery / AI recommend)..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSelectedQuoteId(null)}
                className="px-4 py-2 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-900 font-semibold text-sm transition"
              >
                Clear Selection
              </button>
              <button
                onClick={handleRequestApproval}
                disabled={isSubmittingApproval}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm text-white transition"
              >
                {isSubmittingApproval ? 'Submitting...' : 'Request Manager Sign-off'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
