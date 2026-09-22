import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import Payment from "@/models/Payment";
import Receipt from "@/models/Receipt";
import User from "@/models/User";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const adminId = await getAdminUserId(request);
    if (!adminId) {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }

    const { searchParams } = request.nextUrl;
    const requestedPage = Number(searchParams.get("page"));
    const requestedPageSize = Number(searchParams.get("pageSize"));
    const page = Number.isInteger(requestedPage) ? Math.max(1, Math.min(requestedPage, 10_000)) : 1;
    const pageSize = Number.isInteger(requestedPageSize) ? Math.max(1, Math.min(requestedPageSize, 100)) : 20;

    const statusFilter = searchParams.get("status")?.trim().toLowerCase();
    const search = searchParams.get("search")?.trim() ?? "";

    await connectDb();

    const query: Record<string, unknown> = {};

    if (statusFilter && statusFilter !== "all") {
      query.status = statusFilter;
    }

    if (search) {
      const orConditions: Array<Record<string, unknown>> = [];

      if (isValidObjectId(search)) {
        orConditions.push({ _id: search }, { postId: search }, { userId: search });
      }

      orConditions.push(
        { providerPaymentId: { $regex: search, $options: "i" } },
        { checkoutSessionId: { $regex: search, $options: "i" } },
      );

      const matchingUsers = await User.find({
        $or: [
          { email: { $regex: search, $options: "i" } },
          { name: { $regex: search, $options: "i" } },
        ],
      }).select("_id").limit(50).lean();

      if (matchingUsers.length) {
        orConditions.push({ userId: { $in: matchingUsers.map((u) => u._id) } });
      }

      query.$or = orConditions;
    }

    const [payments, total, statsAgg] = await Promise.all([
      Payment.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .populate("postId", "handle caption imageUrl bid visibility status")
        .populate("userId", "email name")
        .lean(),
      Payment.countDocuments(query),
      Payment.aggregate([
        {
          $group: {
            _id: null,
            totalPaidVolumeCents: {
              $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amountCents", 0] },
            },
            totalPaidCount: {
              $sum: { $cond: [{ $eq: ["$status", "paid"] }, 1, 0] },
            },
            totalRefundedCount: {
              $sum: { $cond: [{ $eq: ["$status", "refunded"] }, 1, 0] },
            },
            totalDisputedCount: {
              $sum: { $cond: [{ $eq: ["$status", "disputed"] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const paymentIds = payments.map((p) => p._id);
    const receipts = await Receipt.find({ paymentId: { $in: paymentIds } }).lean();
    const receiptMap = new Map(receipts.map((r) => [r.paymentId.toString(), r]));

    const stats = statsAgg[0] ?? {
      totalPaidVolumeCents: 0,
      totalPaidCount: 0,
      totalRefundedCount: 0,
      totalDisputedCount: 0,
    };

    return NextResponse.json({
      page,
      pageSize,
      total,
      stats: {
        totalPaidVolumeCents: stats.totalPaidVolumeCents,
        totalPaidCount: stats.totalPaidCount,
        totalRefundedCount: stats.totalRefundedCount,
        totalDisputedCount: stats.totalDisputedCount,
      },
      payments: payments.map((payment) => {
        const receipt = receiptMap.get(payment._id.toString());
        const post = payment.postId && typeof payment.postId === "object" && "_id" in payment.postId ? payment.postId : null;
        const user = payment.userId && typeof payment.userId === "object" && "_id" in payment.userId ? payment.userId : null;

        return {
          id: payment._id.toString(),
          status: payment.status,
          amountCents: payment.amountCents,
          currency: payment.currency,
          provider: payment.provider,
          providerPaymentId: payment.providerPaymentId ?? null,
          checkoutSessionId: payment.checkoutSessionId ?? null,
          checkoutUrl: payment.checkoutUrl,
          createdAt: payment.createdAt,
          processedAt: payment.processedAt,
          failureReason: payment.failureReason,
          invoiceUrl: payment.invoiceUrl ?? receipt?.invoiceUrl ?? null,
          invoiceId: payment.invoiceId ?? receipt?.invoiceId ?? null,
          paymentMethod: payment.paymentMethod ?? null,
          cardLastFour: payment.cardLastFour ?? null,
          cardNetwork: payment.cardNetwork ?? null,
          user: user
            ? {
                id: user._id.toString(),
                email: user.email,
                name: user.name ?? "",
              }
            : null,
          post: post
            ? {
                id: post._id.toString(),
                handle: post.handle,
                caption: post.caption,
                imageUrl: post.imageUrl,
                visibility: post.visibility,
                status: post.status,
              }
            : null,
          receipt: receipt
            ? {
                receiptNumber: receipt.receiptNumber,
                issuedAt: receipt.issuedAt,
                invoiceUrl: receipt.invoiceUrl ?? null,
              }
            : null,
        };
      }),
    });
  } catch (error) {
    console.error("Admin payments list failed.", { error: error instanceof Error ? error.message : "unknown" });
    return NextResponse.json({ error: "Could not load admin payments." }, { status: 500 });
  }
}
