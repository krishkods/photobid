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
    if (!userId) return NextResponse.json({ error: "Log in to view this payment." }, { status: 401 });

    const { paymentId } = await context.params;
    if (!isValidObjectId(paymentId)) return NextResponse.json({ error: "Invalid payment." }, { status: 400 });

    await connectDb();
    const payment = await Payment.findOne({ _id: paymentId, userId }).populate("postId", "handle caption").lean();
    if (!payment) return NextResponse.json({ error: "Payment not found." }, { status: 404 });

    const receipt = await Receipt.findOne({ paymentId: payment._id, userId }).lean();
    const post = payment.postId && typeof payment.postId === "object" && "_id" in payment.postId ? payment.postId : null;

    return NextResponse.json({
      payment: {
        id: payment._id.toString(),
        status: payment.status,
        amountCents: payment.amountCents,
        currency: payment.currency,
        provider: payment.provider,
        createdAt: payment.createdAt,
        processedAt: payment.processedAt,
        failureReason: payment.failureReason,
        post: post ? { id: post._id.toString(), handle: post.handle, caption: post.caption ?? "" } : null,
        receipt: receipt ? { receiptNumber: receipt.receiptNumber, issuedAt: receipt.issuedAt } : null,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not load payment." }, { status: 500 });
  }
}