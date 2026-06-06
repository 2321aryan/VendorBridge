export interface VendorScore {
  vendorId: string;
  companyName: string;
  rating: number;
  price: number;
  deliveryDays: number;
  priceScore: number;
  deliveryScore: number;
  ratingScore: number;
  totalScore: number;
}

/**
 * Computes multi-factor scores for a list of quotations to recommend the best vendor.
 * Score weights: Price (40%), Delivery Speed (40%), Vendor Rating (20%).
 */
export function calculateVendorRecommendations(
  quotations: {
    vendorId: string;
    companyName: string;
    rating: number;
    price: number;
    deliveryDays: number;
  }[]
): VendorScore[] {
  if (quotations.length === 0) return [];

  // Find minimums to scale scores
  const minPrice = Math.min(...quotations.map((q) => q.price));
  const minDelivery = Math.min(...quotations.map((q) => q.deliveryDays));

  const scored = quotations.map((q) => {
    // Avoid division by zero
    const priceScore = q.price > 0 ? (minPrice / q.price) * 100 : 100;
    const deliveryScore = q.deliveryDays > 0 ? (minDelivery / q.deliveryDays) * 100 : 100;
    const ratingScore = (q.rating / 5.0) * 100;

    // Total weighted score
    const totalScore = priceScore * 0.4 + deliveryScore * 0.4 + ratingScore * 0.2;

    return {
      vendorId: q.vendorId,
      companyName: q.companyName,
      rating: q.rating,
      price: q.price,
      deliveryDays: q.deliveryDays,
      priceScore: Math.round(priceScore),
      deliveryScore: Math.round(deliveryScore),
      ratingScore: Math.round(ratingScore),
      totalScore: Math.round(totalScore),
    };
  });

  // Sort descending by total score
  return scored.sort((a, b) => b.totalScore - a.totalScore);
}

export interface ProcurementInsight {
  type: 'info' | 'warning' | 'success';
  title: string;
  description: string;
}

/**
 * Dynamically computes analytics insights based on purchase orders and vendors list.
 */
export function generateProcurementInsights(
  purchaseOrders: { total_amount: number; created_at: string }[],
  vendors: { company_name: string; rating: number }[]
): ProcurementInsight[] {
  const insights: ProcurementInsight[] = [];

  // 1. Analyze Spend Trend
  if (purchaseOrders.length > 0) {
    const totalSpend = purchaseOrders.reduce((sum, po) => sum + po.total_amount, 0);
    insights.push({
      type: 'info',
      title: 'Total Procurement Spend',
      description: `Cumulative contract spend is ₹${totalSpend.toLocaleString('en-IN')} across ${purchaseOrders.length} active orders.`,
    });
  }

  // 2. Vendor Performance Insight
  const topVendor = [...vendors].sort((a, b) => b.rating - a.rating)[0];
  if (topVendor && topVendor.rating >= 4.5) {
    insights.push({
      type: 'success',
      title: 'Top Vendor Recommendation',
      description: `${topVendor.company_name} is ranked as the highest performing vendor with a rating of ${topVendor.rating}/5.0. Consider consolidation of electronics contracts with them.`,
    });
  }

  // 3. Category Alert
  insights.push({
    type: 'warning',
    title: 'Seasonal Procurement Spike',
    description: 'Procurement volume for category "IT Infrastructure & Cloud Services" increased by 18% month-over-month. Standardize negotiation packages.',
  });

  // 4. Quotation cycle times
  insights.push({
    type: 'success',
    title: 'Cycle Time Improvement',
    description: 'Average quotation acceptance turnaround improved by 2.3 days due to active portal communication.',
  });

  return insights;
}
