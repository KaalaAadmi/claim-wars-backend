import Claim from "@/app/lib/models/Claims";
import connectMongoDB from "@/app/lib/mongoDbConnect";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (request: NextRequest) => {
  try {
    const data = await request.json();
    console.log("Received data:", data);
    await connectMongoDB();
    const newClaim = new Claim({
      userId: data.userId,
      description: data.description,
      date: new Date(data.date),
      amount: data.amount,
      currency: data.currency,
      category: data.category,
      receiptUrl: data.receiptUrl,
      summary: data.summary,
    });
    await newClaim.save();
    return new NextResponse("Claim uploaded successfully", { status: 201 });
  } catch (error) {
    console.log("Error parsing JSON:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
        error,
      },
      { status: 500 }
    );
  }
};
