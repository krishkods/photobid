import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import Payment from "@/models/Payment";
import Receipt from "@/models/Receipt";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ paymentId: string }> }) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) return NextResponse.json({ error: "Log in to view this receipt." }, { status: 401 });

    const { paymentId } = await context.params;
    if (!isValidObjectId(paymentId)) return NextResponse.json({ error: "Invalid payment." }, { status: 400 });

    await connectDb();
    const payment = await Payment.findOne({ _id: paymentId, userId, status: "paid" }).select("_id").lean();
    if (!payment) return NextResponse.json({ error: "Receipt not found." }, { status: 404 });

    const receipt = await Receipt.findOne({ paymentId: payment._id, userId }).lean();
    if (!receipt) return NextResponse.json({ error: "Receipt is being generated. Please refresh shortly." }, { status: 404 });

    return NextResponse.json({
      receipt: {
        receiptNumber: receipt.receiptNumber,
        amountCents: receipt.amountCents,
        currency: receipt.currency,
        provider: receipt.provider,
        providerPaymentId: receipt.providerPaymentId,
        issuedAt: receipt.issuedAt,
        invoiceUrl: receipt.invoiceUrl ?? null,
        invoiceId: receipt.invoiceId ?? null,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not load receipt." }, { status: 500 });
  }
}