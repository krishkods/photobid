import { DeleteObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import { syncPaymentFromDodo } from "@/lib/payments/processor";
import { createReceiptIfMissing } from "@/lib/payments/receipts";
import { createStorageClient, getStorageConfig } from "@/lib/storage";
import Payment from "@/models/Payment";
import PaymentWebhookEvent from "@/models/PaymentWebhookEvent";
import Post from "@/models/Post";
import Receipt from "@/models/Receipt";
import User from "@/models/User";

export const runtime = "nodejs";

const STALE_PAYMENT_MS = 24 * 60 * 60 * 1000;
const STALE_WEBHOOK_MS = 10 * 60 * 1000;
const UPLOAD_RETENTION_MS = 24 * 60 * 60 * 1000;

function receiptRetryAfter(retryCount: number) {
  return new Date(Date.now() + Math.min(60 * 60 * 1000, 60_000 * 2 ** Math.min(retryCount, 6)));
}

export async function POST(request: NextRequest) {
  try {
    if (!(await getAdminUserId(request))) {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }

    await connectDb();
    const now = new Date();
    const stalePaymentBefore = new Date(now.getTime() - STALE_PAYMENT_MS);
    const staleWebhookBefore = new Date(now.getTime() - STALE_WEBHOOK_MS);
    const staleUploadBefore = new Date(now.getTime() - UPLOAD_RETENTION_MS);
    const storage = createStorageClient();
    const { bucket } = getStorageConfig();

    const candidatePosts = await Post.find({
      status: "pending_payment",
      createdAt: { $lte: stalePaymentBefore },
    }).select("_id paymentId imageKey").lean();

    // Verify against Dodo before expiring in case webhooks were delayed
    let recoveredPaidCount = 0;
    const trulyAbandonedPosts: typeof candidatePosts = [];

    for (const candidate of candidatePosts) {
      if (candidate.paymentId) {
        try {
          const synced = await syncPaymentFromDodo(candidate.paymentId.toString());
          if (synced && synced.status === "paid") {
            recoveredPaidCount += 1;
            continue;
          }
        } catch {
          // Sync failed, proceed with evaluation
        }
      }
      trulyAbandonedPosts.push(candidate);
    }

    const paymentIds = trulyAbandonedPosts.map((post) => post.paymentId).filter(Boolean);
    const [expiredPayments, expiredPosts] = await Promise.all([
      Payment.updateMany(
        { _id: { $in: paymentIds }, status: { $in: ["pending", "processing"] } },
        { $set: { status: "expired", failureReason: "Checkout expired before payment confirmation." } },
      ),
      Post.updateMany(
        { _id: { $in: trulyAbandonedPosts.map((post) => post._id) }, status: "pending_payment" },
        { $set: { status: "cancelled", paymentStatus: "expired", visibility: "hidden" } },
      ),
    ]);

    const deletedPendingImages = await Promise.allSettled(
      trulyAbandonedPosts.map((post) => storage.send(new DeleteObjectCommand({ Bucket: bucket, Key: post.imageKey }))),
    );

    const staleWebhookRecords = await PaymentWebhookEvent.updateMany(
      { processedAt: null, processingStartedAt: { $lte: staleWebhookBefore } },
      { $set: { processingError: "Processing lock expired; eligible for retry." }, $unset: { processingStartedAt: 1 } },
    );

    const dueReceiptPayments = await Payment.find({
      status: "paid",
      providerPaymentId: { $type: "string" },
      $or: [{ receiptRetryAfter: null }, { receiptRetryAfter: { $lte: now } }],
    }).select("_id userId postId providerPaymentId amountCents currency receiptRetryCount").limit(100).lean();

    const existingReceiptPaymentIds = new Set(
      (await Receipt.find({ paymentId: { $in: dueReceiptPayments.map((payment) => payment._id) } }).select("paymentId").lean())
        .map((receipt) => receipt.paymentId.toString()),
    );

    let receiptsCreated = 0;
    let receiptRetryFailures = 0;
    for (const payment of dueReceiptPayments) {
      if (existingReceiptPaymentIds.has(payment._id.toString())) continue;
      try {
        const user = await User.findById(payment.userId).select("_id").lean();
        if (!user) throw new Error("Payment owner no longer exists.");
        await createReceiptIfMissing({
          paymentId: payment._id.toString(),
          userId: payment.userId.toString(),
          postId: payment.postId.toString(),
          providerPaymentId: payment.providerPaymentId,
          amountCents: payment.amountCents,
          currency: payment.currency,
        });
        await Payment.updateOne(
          { _id: payment._id },
          { $set: { receiptRetryCount: 0, receiptLastError: null, receiptRetryAfter: null } },
        );
        receiptsCreated += 1;
      } catch (error) {
        const retryCount = payment.receiptRetryCount + 1;
        await Payment.updateOne(
          { _id: payment._id },
          {
            $set: {
              receiptLastError: error instanceof Error ? error.message.slice(0, 1000) : "Receipt generation failed.",
              receiptRetryAfter: receiptRetryAfter(retryCount),
            },
            $inc: { receiptRetryCount: 1 },
          },
        );
        receiptRetryFailures += 1;
      }
    }

    const listed = await storage.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: "uploads/", MaxKeys: 1000 }));
    const candidateKeys = (listed.Contents ?? [])
      .filter((object) => object.Key && object.LastModified && object.LastModified <= staleUploadBefore)
      .map((object) => object.Key as string);
    const referencedKeys = new Set(
      (await Post.find({ imageKey: { $in: candidateKeys } }).select("imageKey").lean()).map((post) => post.imageKey),
    );
    const orphanedKeys = candidateKeys.filter((key) => !referencedKeys.has(key));
    const deletedOrphanedUploads = await Promise.allSettled(
      orphanedKeys.map((key) => storage.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))),
    );

    return NextResponse.json({
      recoveredPaidPosts: recoveredPaidCount,
      expiredPayments: expiredPayments.modifiedCount,
      cancelledPosts: expiredPosts.modifiedCount,
      deletedPendingImages: deletedPendingImages.filter((result) => result.status === "fulfilled").length,
      releasedWebhookLocks: staleWebhookRecords.modifiedCount,
      receiptsCreated,
      receiptRetryFailures,
      deletedOrphanedUploads: deletedOrphanedUploads.filter((result) => result.status === "fulfilled").length,
    });
  } catch (error) {
    console.error("Payment reconciliation failed.", { error: error instanceof Error ? error.message : "unknown" });
    return NextResponse.json({ error: "Payment reconciliation failed." }, { status: 500 });
  }
}