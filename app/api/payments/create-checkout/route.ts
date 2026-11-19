import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import { createDodoCheckout } from "@/lib/payments/dodo/gateway";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getCountryByCode } from "@/lib/countries";
import Payment from "@/models/Payment";

export const runtime = "nodejs";

const FIXED_VOTE_CENTS = 100; // $1.00 fixed bid
const PLATFORM_FEE_CENTS = 49; // $0.49 platform fee
const TOTAL_AMOUNT_CENTS = FIXED_VOTE_CENTS + PLATFORM_FEE_CENTS; // $1.49 total per vote

export async function POST(request: NextRequest) {
  try {
    const rateLimit = await enforceRateLimit(
      request,
      "country-vote-checkout",
      25,
      60 * 60
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a moment." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      countryCode?: string;
      countryName?: string;
      voterEmail?: string;
      voterName?: string;
      voterTitle?: string;
    };

    const countryCode = typeof body.countryCode === "string" ? body.countryCode.trim().toUpperCase() : "";
    if (!countryCode || countryCode.length !== 2) {
      return NextResponse.json(
        { error: "Please select a valid country to vote for." },
        { status: 400 }
      );
    }

    const countryData = getCountryByCode(countryCode);
    const countryName = countryData?.name || (typeof body.countryName === "string" ? body.countryName.trim() : countryCode);

    const voterEmail = typeof body.voterEmail === "string" && body.voterEmail.includes("@")
      ? body.voterEmail.trim().toLowerCase()
      : undefined;

    const voterName = typeof body.voterName === "string" && body.voterName.trim().length > 0
      ? body.voterName.trim().slice(0, 80)
      : undefined;

    const voterTitle = typeof body.voterTitle === "string" && body.voterTitle.trim().length > 0
      ? body.voterTitle.trim().slice(0, 60)
      : "Citizen";

    await connectDb();

    // Create payment record in MongoDB for 149 cents ($1.49)
    const payment = await Payment.create({
      countryCode,
      countryName,
      voterEmail: voterEmail || null,
      voterName: voterName || null,
      voterTitle,
      paymentType: "country_vote",
      amountCents: TOTAL_AMOUNT_CENTS,
      voteAmountCents: FIXED_VOTE_CENTS,
      feeAmountCents: PLATFORM_FEE_CENTS,
      currency: "USD",
      status: "pending",
      checkoutUrl: "pending",
    });

    try {
      const checkout = await createDodoCheckout({
        paymentId: payment._id.toString(),
        countryCode,
        countryName,
        amountCents: TOTAL_AMOUNT_CENTS,
        customer: voterEmail
          ? {
              email: voterEmail,
              ...(voterName ? { name: voterName } : {}),
            }
          : undefined,
      });

      await Payment.updateOne(
        { _id: payment._id },
        {
          $set: {
            checkoutUrl: checkout.checkoutUrl,
            checkoutSessionId: checkout.checkoutSessionId,
          },
        }
      );

      return NextResponse.json(
        {
          paymentId: payment._id.toString(),
          checkoutUrl: checkout.checkoutUrl,
          countryCode,
          countryName,
          amount: "1.49",
        },
        { status: 201 }
      );
    } catch (error) {
      await Payment.updateOne(
        { _id: payment._id },
        {
          $set: {
            status: "failed",
            failureReason: "Checkout could not be created.",
          },
        }
      );

      console.error("Dodo checkout creation error:", error);
      return NextResponse.json(
        { error: "Could not create secure payment session. Please try again." },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Unhandled error in create-checkout:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}