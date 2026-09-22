// import { isValidObjectId } from "mongoose";
// import { NextRequest, NextResponse } from "next/server";

// import { getRequestUserId } from "@/lib/auth";
// import { connectDb } from "@/lib/mongodb";
// import { createReceiptPdf } from "@/lib/payments/receipts";
// import Payment from "@/models/Payment";
// import Post from "@/models/Post";
// import Receipt from "@/models/Receipt";
// import User from "@/models/User";

// export const runtime = "nodejs";

// export async function GET(request: NextRequest, context: { params: Promise<{ paymentId: string }> }) {
//   try {
//     const userId = await getRequestUserId(request);
//     if (!userId) return NextResponse.json({ error: "Log in to download this receipt." }, { status: 401 });

//     const { paymentId } = await context.params;
//     if (!isValidObjectId(paymentId)) return NextResponse.json({ error: "Invalid payment." }, { status: 400 });

//     await connectDb();
//     const payment = await Payment.findOne({ _id: paymentId, userId, status: "paid" }).lean();
//     if (!payment) return NextResponse.json({ error: "Receipt not found." }, { status: 404 });

//     const [receipt, user, post] = await Promise.all([
//       Receipt.findOne({ paymentId: payment._id, userId }).lean(),
//       User.findById(userId).select("email name").lean(),
//       Post.findOne({ _id: payment.postId, ownerId: userId }).select("handle").lean(),
//     ]);
//     if (!receipt || !user || !post) return NextResponse.json({ error: "Receipt is not available." }, { status: 404 });

//     const pdf = createReceiptPdf({
//       receiptNumber: receipt.receiptNumber,
//       issuedAt: receipt.issuedAt,
//       customerName: user.name ?? "",
//       customerEmail: user.email,
//       username: post.handle,
//       postId: payment.postId.toString(),
//       providerPaymentId: receipt.providerPaymentId,
//       amountCents: receipt.amountCents,
//       currency: receipt.currency,
//     });

//     return new NextResponse(pdf, {
//       headers: {
//         "Content-Type": "application/pdf",
//         "Content-Disposition": `attachment; filename="${receipt.receiptNumber}.pdf"`,
//         "Cache-Control": "private, no-store",
//       },
//     });
//   } catch {
//     return NextResponse.json({ error: "Could not generate receipt." }, { status: 500 });
//   }
// }

import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { createReceiptPdf } from "@/lib/payments/receipts";

import Payment from "@/models/Payment";
import Post from "@/models/Post";
import Receipt from "@/models/Receipt";
import User from "@/models/User";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ paymentId: string }>;
  },
) {
  try {
    const userId = await getRequestUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: "Log in to download this receipt." },
        { status: 401 },
      );
    }

    const { paymentId } = await context.params;

    if (!isValidObjectId(paymentId)) {
      return NextResponse.json(
        { error: "Invalid payment." },
        { status: 400 },
      );
    }

    await connectDb();

    const payment = await Payment.findOne({
      _id: paymentId,
      userId,
      status: "paid",
    }).lean();

    if (!payment) {
      return NextResponse.json(
        { error: "Receipt not found." },
        { status: 404 },
      );
    }

    const [receipt, user, post] = await Promise.all([
      Receipt.findOne({
        paymentId: payment._id,
        userId,
      }).lean(),

      User.findById(userId)
        .select("email name")
        .lean(),

      Post.findOne({
        _id: payment.postId,
        ownerId: userId,
      })
        .select("handle")
        .lean(),
    ]);

    if (!receipt || !user || !post) {
      return NextResponse.json(
        { error: "Receipt is not available." },
        { status: 404 },
      );
    }

    const pdf = await createReceiptPdf({
      receiptNumber: receipt.receiptNumber,
      issuedAt: receipt.issuedAt,
      customerName: user.name ?? "",
      customerEmail: user.email ?? "",
      username: post.handle ?? "",
      postId: payment.postId.toString(),
      providerPaymentId: receipt.providerPaymentId,
      amountCents: receipt.amountCents,
      currency: receipt.currency,
      invoiceId: receipt.invoiceId ?? null,
      invoiceUrl: receipt.invoiceUrl ?? null,
    });

    return new NextResponse(pdf as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${receipt.receiptNumber}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Receipt generation error:", error);

    return NextResponse.json(
      { error: "Could not generate receipt." },
      { status: 500 },
    );
  }
}