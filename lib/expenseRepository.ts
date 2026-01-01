// filepath: /Users/arnavbhattacharya/Documents/CODES/claimwars-backend/lib/expenseRepository.ts
// Repository layer for expenses using Mongoose.
import connectMongoDB from "../app/lib/mongoDbConnect";
import Claim from "../app/lib/models/Claims";

export type DateRange = {
  startDate: Date;
  endDate: Date;
};

export type Receipt = {
  id: string;
  date: string; // ISO string
  amount: number;
  currency?: string;
  category?: string;
  description?: string;
  receiptUrl?: string;
  summary?: string;
};

// Shape of a Claim document when using `lean()`
type ClaimLean = {
  _id: unknown;
  date: Date | string;
  amount: number;
  currency?: string;
  category?: string;
  description?: string;
  receiptUrl?: string;
  summary?: string;
};

export async function getReceiptsForDateRange({ startDate, endDate }: DateRange): Promise<Receipt[]> {
  await connectMongoDB();

  const claims = (await Claim.find({
    date: {
      $gte: startDate,
      $lte: endDate,
    },
  })
    .sort({ date: -1 })
    .lean()) as ClaimLean[];

  return claims.map((c) => ({
    id: String(c._id),
    date: new Date(c.date).toISOString(),
    amount: c.amount,
    currency: c.currency,
    category: c.category,
    description: c.description,
    receiptUrl: c.receiptUrl,
    summary: c.summary,
  }));
}
