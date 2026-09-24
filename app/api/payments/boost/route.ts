import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { createDodoCheckout } from "@/lib/payments/dodo/gateway";
import { enforceRateLimit } from "@/lib/rate-limit";
import { bidToCents, isValidPublishBid } from "@/lib/validation";
import Payment from "@/models/Payment";
import Post from "@/models/Post";
import User from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Log in to boost a post." },
        { status: 401 }
      );
    }

    const rateLimit = await enforceRateLimit(
      request,
      "boost-checkout",
      25,
      60 * 60,
      userId
    );
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfter) },
        }
      );
    }

    const body = await request.json() as { postId?: unknown; amount?: unknown };
    const { postId: rawPostId, amount: rawAmount } = body;

    if (typeof rawPostId !== "string" || !isValidObjectId(rawPostId)) {
      return NextResponse.json(
        { error: "Invalid post identifier." },
        { status: 400 }
      );
    }

    const boostCents = bidToCents(rawAmount);
    if (boostCents === null || !isValidPublishBid(boostCents)) {
      return NextResponse.json(
        { error: "Enter a valid boost amount greater than $1.00." },
        { status: 400 }
      );
    }

    await connectDb();
    const user = await User.findById(userId).select("email name").lean();
    if (!user) {
      return NextResponse.json({ error: "User account not found." }, { status: 404 });
    }

    const post = await Post.findOne({
      _id: rawPostId,
      status: "published",
      visibility: { $in: ["public", "under_review"] },
    });
    if (!post) {
      return NextResponse.json(
        { error: "Post not found or cannot be boosted." },
        { status: 404 }
      );
    }

    // Create payment record for this boost
    const payment = await Payment.create({
      userId,
      postId: post._id,
      paymentType: "boost",
      amountCents: boostCents,
      currency: "USD",
      status: "pending",
      checkoutUrl: "pending",
    });

    try {
      const checkout = await createDodoCheckout({
        paymentId: payment._id.toString(),
        postId: post._id.toString(),
        userId,
        amountCents: boostCents,
        customer: {
          email: user.email,
          name: user.name || undefined,
        },
      });

      payment.checkoutUrl = checkout.checkoutUrl;
      payment.checkoutSessionId = checkout.checkoutSessionId;
      await payment.save();

      return NextResponse.json({
        paymentId: payment._id.toString(),
        checkoutUrl: checkout.checkoutUrl,
        boostCents,
        newEstimatedBid: post.bid + boostCents / 100,
      });
    } catch (checkoutError) {
      payment.status = "failed";
      payment.failureReason = "Checkout creation failed";
      await payment.save();

      console.error("Dodo boost checkout failed", {
        postId: post._id.toString(),
        error: checkoutError instanceof Error ? checkoutError.message : "unknown",
      });

      return NextResponse.json(
        { error: "Could not initiate payment with Dodo. Please try again." },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Boost API error", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { error: "Could not initiate boost payment." },
      { status: 500 }
    );
  }
}
