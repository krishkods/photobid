import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { getPaymentsSupportEmail } from "@/lib/payments/support";
import Payment from "@/models/Payment";
import Receipt from "@/models/Receipt";

export const runtime = "nodejs";
const PAGE_SIZE = 20;

export async function GET(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) return NextResponse.json({ error: "Log in to view payment history." }, { status: 401 });
    const requestedPage = Number(request.nextUrl.searchParams.get("page"));
    const page = Number.isInteger(requestedPage) ? Math.max(1, Math.min(requestedPage, 10_000)) : 1;

    await connectDb();
    const [payments, total] = await Promise.all([
      Payment.find({ userId }).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).populate("postId", "handle caption imageUrl").lean(),
      Payment.countDocuments({ userId }),
    ]);
    const receiptByPaymentId = new Map((await Receipt.find({ userId, paymentId: { $in: payments.map((payment) => payment._id) } }).lean()).map((receipt) => [receipt.paymentId.toString(), receipt]));

    return NextResponse.json({
      page,
      pageSize: PAGE_SIZE,
      total,
      payments: payments.map((payment) => {
        const receipt = receiptByPaymentId.get(payment._id.toString());
        const post = payment.postId && typeof payment.postId === "object" && "_id" in payment.postId ? payment.postId : null;
        return {
          id: payment._id.toString(),
          status: payment.status,
          amountCents: payment.amountCents,
          currency: payment.currency,
          provider: payment.provider,
          createdAt: payment.createdAt,
          processedAt: payment.processedAt,
          checkoutUrl: payment.status === "pending" || payment.status === "processing"
            ? (payment.checkoutUrl !== "pending" ? payment.checkoutUrl : null)
            : null,
          post: post ? { id: post._id.toString(), handle: post.handle, caption: post.caption ?? "" } : null,
          receipt: receipt ? {
            receiptNumber: receipt.receiptNumber,
            issuedAt: receipt.issuedAt,
            invoiceUrl: receipt.invoiceUrl ?? payment.invoiceUrl ?? null,
            invoiceId: receipt.invoiceId ?? payment.invoiceId ?? null,
          } : null,
          invoiceUrl: payment.invoiceUrl ?? receipt?.invoiceUrl ?? null,
          invoiceId: payment.invoiceId ?? receipt?.invoiceId ?? null,
          paymentMethod: payment.paymentMethod ?? null,
          cardLastFour: payment.cardLastFour ?? null,
        };
      }),
      supportEmail: getPaymentsSupportEmail(),
    });
  } catch {
    return NextResponse.json({ error: "Could not load payment history." }, { status: 500 });
  }
}