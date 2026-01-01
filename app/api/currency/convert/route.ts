import { NextRequest, NextResponse } from "next/server";

export const GET = async (request: NextRequest) => {
  try {
    const { searchParams } = request.nextUrl;
    const amountStr = searchParams.get("amount");
    const fromCurrency = searchParams.get("fromCurrency");
    const toCurrency = searchParams.get("toCurrency");

    if (!amountStr || !fromCurrency || !toCurrency) {
      return NextResponse.json(
        {
          error:
            "Missing required query parameters: amount, fromCurrency, toCurrency",
        },
        { status: 400 }
      );
    }

    const amount = parseFloat(amountStr);
    if (isNaN(amount)) {
      return NextResponse.json(
        { error: "Invalid amount parameter" },
        { status: 400 }
      );
    }

    const apiKey = process.env.CURRENCY_FREAKS_API_KEY;
    if (!apiKey) {
      console.error("CURRENCY_FREAKS_API_KEY is not set.");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://api.currencyfreaks.com/v2.0/rates/latest?apikey=${apiKey}`
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("CurrencyFreaks API error:", errorBody);
      return NextResponse.json(
        { error: "Failed to fetch exchange rates from external API" },
        { status: response.status }
      );
    }

    const data = await response.json();
    const rates = data.rates;

    if (!rates || typeof rates !== "object") {
      return NextResponse.json(
        { error: "Invalid response from currency API" },
        { status: 500 }
      );
    }

    const rateFrom = rates[fromCurrency.toUpperCase()];
    const rateTo = rates[toCurrency.toUpperCase()];

    if (!rateFrom || !rateTo) {
      return NextResponse.json(
        {
          error: `One or both currencies not supported: ${fromCurrency}, ${toCurrency}`,
        },
        { status: 400 }
      );
    }

    // The API provides rates based on USD.
    // To convert from A to B, we convert A to USD, then USD to B.
    const amountInUSD = amount / parseFloat(rateFrom);
    const convertedAmount = amountInUSD * parseFloat(rateTo);

    return NextResponse.json({ convertedAmount });
  } catch (error) {
    console.error("Error in currency conversion route:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};
