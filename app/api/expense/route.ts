import { NextRequest, NextResponse } from "next/server";
import { getReceiptsForDateRange } from "../../../lib/expenseRepository";

// this endpoint will handle the fetching of expenses from the database for the current month. We would receive the month number as in january being 1, february being 2 and so on in the query params of the request. Then we fetch all the receipts for that month and send back the details of the receipts.
export const GET = async (request: NextRequest) => {
  try {
    const params = request.nextUrl.searchParams;
    const monthStr = params.get("month");

    if (!monthStr) {
      return NextResponse.json(
        { error: "Query param 'month' is required (1-12)." },
        { status: 400 }
      );
    }

    const month = Number(monthStr);
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return NextResponse.json(
        { error: "Invalid 'month'. Provide an integer between 1 and 12." },
        { status: 400 }
      );
    }

    const yearParam = params.get("year");
    const year = yearParam ? Number(yearParam) : new Date().getFullYear();
    if (yearParam && (!Number.isInteger(year) || year < 1970)) {
      return NextResponse.json(
        { error: "Invalid 'year'. Provide a valid integer year." },
        { status: 400 }
      );
    }

    const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const receipts = await getReceiptsForDateRange({ startDate, endDate });

    return NextResponse.json({
      month,
      year,
      count: receipts.length,
      receipts,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[GET /api/expense] Error:", message);
    return NextResponse.json(
      { error: "Failed to fetch receipts." },
      { status: 500 }
    );
  }
};
