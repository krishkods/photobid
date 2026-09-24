// import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
// import { fileTypeFromBuffer } from "file-type";
// import { isValidObjectId } from "mongoose";
// import { NextRequest, NextResponse } from "next/server";
// import sharp from "sharp";

// import { getRequestUserId } from "@/lib/auth";
// import { connectDb } from "@/lib/mongodb";
// import { createDodoCheckout } from "@/lib/payments/dodo/gateway";
// import { enforceRateLimit } from "@/lib/rate-limit";
// import { getUploadIntent } from "@/lib/session";
// import { createStorageClient, getStorageConfig } from "@/lib/storage";
// import { bidToCents, CONTENT_RATINGS, isValidPublishBid, normalizeCaption, normalizeHandle, normalizeSocialUrl } from "@/lib/validation";
// import Payment from "@/models/Payment";
// import Post from "@/models/Post";
// import User from "@/models/User";

// export const runtime = "nodejs";

// export async function POST(request: NextRequest) {
//   try {
//     const ownerId = await getRequestUserId(request);
//     if (!ownerId) return NextResponse.json({ error: "Log in to publish a post." }, { status: 401 });

//     const rateLimit = await enforceRateLimit(request, "post-checkout", 15, 60 * 60, ownerId);
//     if (!rateLimit.allowed) {
//       return NextResponse.json(
//         { error: "Too many checkout attempts. Try again later." },
//         { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } },
//       );
//     }

//     const body: unknown = await request.json();
//     const {
//       postId: rawPostId,
//       handle: rawHandle,
//       socialUrl: rawSocialUrl,
//       caption: rawCaption,
//       bid: rawBid,
//       uploadToken,
//       contentRating: rawContentRating,
//       nsfwConfirmed,
//     } = body as {
//       postId?: unknown;
//       handle?: unknown;
//       socialUrl?: unknown;
//       caption?: unknown;
//       bid?: unknown;
//       uploadToken?: unknown;
//       contentRating?: unknown;
//       nsfwConfirmed?: unknown;
//     };

//     await connectDb();
//     const user = await User.findById(ownerId).select("email name").lean();
//     if (!user) return NextResponse.json({ error: "Account not found." }, { status: 404 });

//     // Mode A: Resume or Retry checkout for an existing unpublished post
//     if (typeof rawPostId === "string" && rawPostId.trim()) {
//       const postId = rawPostId.trim();
//       if (!isValidObjectId(postId)) {
//         return NextResponse.json({ error: "Invalid post identifier." }, { status: 400 });
//       }

//       const post = await Post.findOne({
//         _id: postId,
//         ownerId,
//         status: { $in: ["pending_payment", "payment_failed", "cancelled"] },
//       });
//       if (!post) {
//         return NextResponse.json({ error: "Post not found or already published." }, { status: 404 });
//       }

//       let bidCents = post.bidCents;
//       if (rawBid !== undefined && rawBid !== null) {
//         const parsedBid = bidToCents(rawBid);
//         if (parsedBid !== null && isValidPublishBid(parsedBid)) {
//           bidCents = parsedBid;
//           post.bidCents = bidCents;
//           post.bid = bidCents / 100;
//           await post.save();
//         }
//       }

//       let payment = await Payment.findOne({ postId: post._id, userId: ownerId });
//       if (!payment) {
//         payment = await Payment.create({
//           userId: ownerId,
//           postId: post._id,
//           amountCents: bidCents,
//           currency: "USD",
//           status: "pending",
//           checkoutUrl: "pending",
//         });
//         post.paymentId = payment._id;
//         await post.save();
//       } else {
//         payment.amountCents = bidCents;
//         payment.status = "pending";
//         payment.failureReason = null;
//         await payment.save();
//       }

//       try {
//         const checkout = await createDodoCheckout({
//           paymentId: payment._id.toString(),
//           postId: post._id.toString(),
//           userId: ownerId,
//           amountCents: bidCents,
//           customer: { email: user.email, name: user.name || undefined },
//         });

//         payment.checkoutUrl = checkout.checkoutUrl;
//         payment.checkoutSessionId = checkout.checkoutSessionId;
//         payment.status = "pending";
//         await payment.save();

//         post.status = "pending_payment";
//         post.paymentStatus = "pending";
//         await post.save();

//         return NextResponse.json({ paymentId: payment._id.toString(), checkoutUrl: checkout.checkoutUrl }, { status: 200 });
//       } catch (error) {
//         payment.status = "failed";
//         payment.failureReason = "Checkout could not be created.";
//         await payment.save();

//         post.status = "payment_failed";
//         post.paymentStatus = "failed";
//         await post.save();

//         console.error("Dodo retry checkout creation failed.", {
//           postId: post._id.toString(),
//           error: error instanceof Error ? error.message : "unknown",
//         });
//         return NextResponse.json({ error: "Could not start secure checkout. Please try again." }, { status: 502 });
//       }
//     }

//     // Mode B: Create new post and initial checkout
//     const handle = normalizeHandle(rawHandle);
//     const socialUrl = normalizeSocialUrl(rawSocialUrl ?? "");
//     const caption = normalizeCaption(rawCaption ?? "");
//     const bidCents = bidToCents(rawBid);
//     const contentRating = typeof rawContentRating === "string" && CONTENT_RATINGS.has(rawContentRating) ? rawContentRating : null;
//     const upload = await getUploadIntent(uploadToken);

//     if (
//       !handle ||
//       socialUrl === null ||
//       caption === null ||
//       bidCents === null ||
//       !isValidPublishBid(bidCents) ||
//       !contentRating ||
//       (contentRating === "nsfw" && nsfwConfirmed !== true) ||
//       !upload ||
//       upload.userId !== ownerId ||
//       !upload.key.startsWith(`uploads/${ownerId}/`)
//     ) {
//       return NextResponse.json(
//         { error: "Add a valid image, handle, rating, social link, and bid greater than $1.00." },
//         { status: 400 },
//       );
//     }

//     const { bucket, publicBaseUrl } = getStorageConfig();
//     const storage = createStorageClient();
//     const uploadedObject = await storage.send(new HeadObjectCommand({ Bucket: bucket, Key: upload.key }));
//     if (uploadedObject.ContentType !== upload.contentType || uploadedObject.ContentLength !== upload.size) {
//       return NextResponse.json({ error: "The uploaded image could not be verified." }, { status: 400 });
//     }

//     const storedObject = await storage.send(new GetObjectCommand({ Bucket: bucket, Key: upload.key }));
//     if (!storedObject.Body) return NextResponse.json({ error: "The uploaded image could not be read." }, { status: 400 });
//     const imageBytes = Buffer.from(await storedObject.Body.transformToByteArray());
//     const detectedType = await fileTypeFromBuffer(imageBytes);
//     const metadata = await sharp(imageBytes, { failOn: "error" }).metadata();
//     if (
//       !detectedType ||
//       detectedType.mime !== upload.contentType ||
//       !metadata.width ||
//       !metadata.height ||
//       Math.max(metadata.width, metadata.height) > 50_000 ||
//       metadata.width * metadata.height > 100_000_000
//     ) {
//       return NextResponse.json({ error: "The uploaded image failed type or dimension validation." }, { status: 400 });
//     }

//     const existing = await Post.findOne({ ownerId, imageKey: upload.key, status: "pending_payment" }).select("_id paymentId").lean();
//     if (existing?.paymentId) {
//       const payment = await Payment.findById(existing.paymentId).select("checkoutUrl status").lean();
//       if (payment?.status === "pending" || payment?.status === "processing") {
//         return NextResponse.json({ paymentId: existing.paymentId.toString(), checkoutUrl: payment.checkoutUrl, reused: true });
//       }
//     }

//     const post = await Post.create({
//       ownerId,
//       handle,
//       socialUrl,
//       caption,
//       imageUrl: `${publicBaseUrl}/${upload.key}`,
//       imageKey: upload.key,
//       bid: bidCents / 100,
//       bidCents,
//       currency: "USD",
//       status: "pending_payment",
//       paymentStatus: "pending",
//       contentRating,
//       visibility: "hidden",
//       reviewStatus: "not_reviewed",
//       moderationStatus: "active",
//     });

//     const payment = await Payment.create({
//       userId: ownerId,
//       postId: post._id,
//       amountCents: bidCents,
//       currency: "USD",
//       status: "pending",
//       checkoutUrl: "pending",
//     });
//     await Post.updateOne({ _id: post._id }, { $set: { paymentId: payment._id } });

//     try {
//       const checkout = await createDodoCheckout({
//         paymentId: payment._id.toString(),
//         postId: post._id.toString(),
//         userId: ownerId,
//         amountCents: bidCents,
//         customer: { email: user.email, name: user.name || undefined },
//       });
//       await Payment.updateOne(
//         { _id: payment._id },
//         { $set: { checkoutUrl: checkout.checkoutUrl, checkoutSessionId: checkout.checkoutSessionId } },
//       );
//       return NextResponse.json({ paymentId: payment._id.toString(), checkoutUrl: checkout.checkoutUrl }, { status: 201 });
//     } catch (error) {
//       await Promise.all([
//         Payment.updateOne({ _id: payment._id }, { $set: { status: "failed", failureReason: "Checkout could not be created." } }),
//         Post.updateOne({ _id: post._id }, { $set: { status: "payment_failed", paymentStatus: "failed", visibility: "hidden" } }),
//       ]);
//       console.error("Dodo checkout creation failed.", {
//         paymentId: payment._id.toString(),
//         error: error instanceof Error ? error.message : "unknown",
//       });
//       return NextResponse.json({ error: "Could not start secure checkout. Please try again." }, { status: 502 });
//     }
//   } catch {
//     return NextResponse.json({ error: "Could not start secure checkout. Please try again." }, { status: 500 });
//   }
// }

import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { fileTypeFromBuffer } from "file-type";
import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { createDodoCheckout } from "@/lib/payments/dodo/gateway";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getUploadIntent } from "@/lib/session";
import { createStorageClient, getStorageConfig } from "@/lib/storage";
import {
  bidToCents,
  CONTENT_RATINGS,
  isValidPublishBid,
  normalizeCaption,
  normalizeCategory,
  normalizeHandle,
  normalizeSocialUrl,
} from "@/lib/validation";

import Payment from "@/models/Payment";
import Post from "@/models/Post";
import User from "@/models/User";

export const runtime = "nodejs";

function serializeError(error: unknown) {
  const providerError = error as { name?: unknown; message?: unknown; status?: unknown; code?: unknown };
  return {
    name: typeof providerError?.name === "string" ? providerError.name : "unknown",
    message: typeof providerError?.message === "string" ? providerError.message.slice(0, 300) : "unknown",
    status: typeof providerError?.status === "number" ? providerError.status : undefined,
    code: typeof providerError?.code === "string" ? providerError.code : undefined,
  };
}

export async function POST(request: NextRequest) {
  try {
    const ownerId = await getRequestUserId(request);

    if (!ownerId) {
      return NextResponse.json(
        { error: "Log in to publish a post." },
        { status: 401 },
      );
    }

    const rateLimit = await enforceRateLimit(
      request,
      "post-checkout",
      15,
      60 * 60,
      ownerId,
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        },
      );
    }

    const body: unknown = await request.json();

    const {
      postId: rawPostId,
      handle: rawHandle,
      socialUrl: rawSocialUrl,
      caption: rawCaption,
      category: rawCategory,
      bid: rawBid,
      uploadToken,
      contentRating: rawContentRating,
      nsfwConfirmed,
    } = body as {
      postId?: unknown;
      handle?: unknown;
      socialUrl?: unknown;
      caption?: unknown;
      category?: unknown;
      bid?: unknown;
      uploadToken?: unknown;
      contentRating?: unknown;
      nsfwConfirmed?: unknown;
    };

    await connectDb();

    const user = await User.findById(ownerId)
      .select("email name")
      .lean();

    if (!user) {
      return NextResponse.json(
        { error: "Account not found." },
        { status: 404 },
      );
    }

    // ============================================================
    // MODE A: Resume or retry checkout for an existing unpublished post
    // ============================================================

    if (typeof rawPostId === "string" && rawPostId.trim()) {
      const postId = rawPostId.trim();

      if (!isValidObjectId(postId)) {
        return NextResponse.json(
          { error: "Invalid post identifier." },
          { status: 400 },
        );
      }

      const post = await Post.findOne({
        _id: postId,
        ownerId,
        status: {
          $in: ["pending_payment", "payment_failed", "cancelled"],
        },
      });

      if (!post) {
        return NextResponse.json(
          { error: "Post not found or already published." },
          { status: 404 },
        );
      }

      let bidCents = post.bidCents;

      if (rawBid !== undefined && rawBid !== null) {
        const parsedBid = bidToCents(rawBid);

        if (parsedBid !== null && isValidPublishBid(parsedBid)) {
          bidCents = parsedBid;
          post.bidCents = bidCents;
          post.bid = bidCents / 100;
          await post.save();
        }
      }

      let payment = await Payment.findOne({
        postId: post._id,
        userId: ownerId,
      });

      if (!payment) {
        payment = await Payment.create({
          userId: ownerId,
          postId: post._id,
          amountCents: bidCents,
          currency: "USD",
          status: "pending",
          checkoutUrl: "pending",
        });

        post.paymentId = payment._id;
        await post.save();
      } else if (
        (payment.status === "pending" || payment.status === "processing") &&
        payment.checkoutUrl !== "pending"
      ) {
        return NextResponse.json({
          paymentId: payment._id.toString(),
          checkoutUrl: payment.checkoutUrl,
          reused: true,
        });
      } else {
        const reserved = await Payment.findOneAndUpdate(
          {
            _id: payment._id,
            userId: ownerId,
            status: { $in: ["failed", "cancelled"] },
          },
          {
            $set: {
              amountCents: bidCents,
              status: "pending",
              checkoutUrl: "pending",
              checkoutSessionId: undefined,
              failureReason: null,
            },
          },
          { new: true },
        );

        if (!reserved) {
          return NextResponse.json(
            { error: "A checkout is already being prepared. Please refresh shortly." },
            { status: 409 },
          );
        }

        payment = reserved;
      }

      try {
        const checkout = await createDodoCheckout({
          paymentId: payment._id.toString(),
          postId: post._id.toString(),
          userId: ownerId,
          amountCents: bidCents,
          customer: {
            email: user.email,
            name: user.name || undefined,
          },
        });

        payment.checkoutUrl = checkout.checkoutUrl;
        payment.checkoutSessionId = checkout.checkoutSessionId;
        payment.status = "pending";

        await payment.save();

        post.status = "pending_payment";
        post.paymentStatus = "pending";

        await post.save();

        return NextResponse.json(
          {
            paymentId: payment._id.toString(),
            checkoutUrl: checkout.checkoutUrl,
          },
          { status: 200 },
        );
      } catch (error) {
        payment.status = "failed";
        payment.failureReason = "Checkout could not be created.";

        await payment.save();

        post.status = "payment_failed";
        post.paymentStatus = "failed";

        await post.save();

        console.error("Dodo retry checkout creation failed:", {
          postId: post._id.toString(),
          error: serializeError(error),
        });

        return NextResponse.json(
          {
            error: "Could not start secure checkout. Please try again.",
          },
          { status: 502 },
        );
      }
    }

    // ============================================================
    // MODE B: Create new post and initial checkout
    // ============================================================

    const handle = normalizeHandle(rawHandle);
    const socialUrl = normalizeSocialUrl(rawSocialUrl ?? "");
    const caption = normalizeCaption(rawCaption ?? "");
    const category = normalizeCategory(rawCategory);
    const bidCents = bidToCents(rawBid);

    const contentRating =
      typeof rawContentRating === "string" &&
      CONTENT_RATINGS.has(rawContentRating)
        ? rawContentRating
        : null;

    const upload = await getUploadIntent(uploadToken);

    if (
      !handle ||
      socialUrl === null ||
      caption === null ||
      bidCents === null ||
      !isValidPublishBid(bidCents) ||
      !contentRating ||
      (contentRating === "nsfw" && nsfwConfirmed !== true) ||
      !upload ||
      upload.userId !== ownerId ||
      !upload.key.startsWith(`uploads/${ownerId}/`)
    ) {
      return NextResponse.json(
        {
          error:
            "Add a valid image, handle, rating, social link, and bid greater than $1.00.",
        },
        { status: 400 },
      );
    }

    const { bucket, publicBaseUrl } = getStorageConfig();
    const storage = createStorageClient();

    const uploadedObject = await storage.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: upload.key,
      }),
    );

    if (
      uploadedObject.ContentType !== upload.contentType ||
      uploadedObject.ContentLength !== upload.size
    ) {
      return NextResponse.json(
        { error: "The uploaded image could not be verified." },
        { status: 400 },
      );
    }

    const storedObject = await storage.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: upload.key,
      }),
    );

    if (!storedObject.Body) {
      return NextResponse.json(
        { error: "The uploaded image could not be read." },
        { status: 400 },
      );
    }

    const imageBytes = Buffer.from(
      await storedObject.Body.transformToByteArray(),
    );

    const detectedType = await fileTypeFromBuffer(imageBytes);

    const metadata = await sharp(imageBytes, {
      failOn: "error",
    }).metadata();

    if (
      !detectedType ||
      detectedType.mime !== upload.contentType ||
      !metadata.width ||
      !metadata.height ||
      Math.max(metadata.width, metadata.height) > 50_000 ||
      metadata.width * metadata.height > 100_000_000
    ) {
      return NextResponse.json(
        {
          error:
            "The uploaded image failed type or dimension validation.",
        },
        { status: 400 },
      );
    }

    const existing = await Post.findOne({
      ownerId,
      imageKey: upload.key,
      status: "pending_payment",
    })
      .select("_id paymentId")
      .lean();

    if (existing?.paymentId) {
      const payment = await Payment.findById(existing.paymentId)
        .select("checkoutUrl status")
        .lean();

      if (
        payment?.status === "pending" ||
        payment?.status === "processing"
      ) {
        return NextResponse.json({
          paymentId: existing.paymentId.toString(),
          checkoutUrl: payment.checkoutUrl,
          reused: true,
        });
      }
    }

    let post;
    try {
      post = await Post.create({
        ownerId,
        handle,
        socialUrl,
        caption,
        category,
        imageUrl: `${publicBaseUrl}/${upload.key}`,
        imageKey: upload.key,
        bid: bidCents / 100,
        bidCents,
        currency: "USD",
        status: "pending_payment",
        paymentStatus: "pending",
        contentRating,
        visibility: "hidden",
        reviewStatus: "not_reviewed",
        moderationStatus: "active",
      });
    } catch (error) {
      const isDuplicateImage = Boolean(
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000,
      );
      if (!isDuplicateImage) throw error;

      const existingPost = await Post.findOne({ ownerId, imageKey: upload.key })
        .select("_id paymentId")
        .lean();
      const existingPayment = existingPost?.paymentId
        ? await Payment.findOne({ _id: existingPost.paymentId, userId: ownerId })
          .select("checkoutUrl status")
          .lean()
        : null;

      if (
        existingPost?.paymentId &&
        existingPayment &&
        (existingPayment.status === "pending" || existingPayment.status === "processing") &&
        existingPayment.checkoutUrl !== "pending"
      ) {
        return NextResponse.json({
          paymentId: existingPost.paymentId.toString(),
          checkoutUrl: existingPayment.checkoutUrl,
          reused: true,
        });
      }

      return NextResponse.json(
        { error: "Your checkout is being prepared. Please retry shortly." },
        { status: 409 },
      );
    }

    const payment = await Payment.create({
      userId: ownerId,
      postId: post._id,
      amountCents: bidCents,
      currency: "USD",
      status: "pending",
      checkoutUrl: "pending",
    });

    await Post.updateOne(
      { _id: post._id },
      {
        $set: {
          paymentId: payment._id,
        },
      },
    );

    try {
      const checkout = await createDodoCheckout({
        paymentId: payment._id.toString(),
        postId: post._id.toString(),
        userId: ownerId,
        amountCents: bidCents,
        customer: {
          email: user.email,
          name: user.name || undefined,
        },
      });

      await Payment.updateOne(
        { _id: payment._id },
        {
          $set: {
            checkoutUrl: checkout.checkoutUrl,
            checkoutSessionId: checkout.checkoutSessionId,
          },
        },
      );

      return NextResponse.json(
        {
          paymentId: payment._id.toString(),
          checkoutUrl: checkout.checkoutUrl,
        },
        { status: 201 },
      );
    } catch (error) {
      await Promise.all([
        Payment.updateOne(
          { _id: payment._id },
          {
            $set: {
              status: "failed",
              failureReason: "Checkout could not be created.",
            },
          },
        ),

        Post.updateOne(
          { _id: post._id },
          {
            $set: {
              status: "payment_failed",
              paymentStatus: "failed",
              visibility: "hidden",
            },
          },
        ),
      ]);

      console.error("Dodo checkout creation failed:", {
        paymentId: payment._id.toString(),
        postId: post._id.toString(),
        error: serializeError(error),
      });

      return NextResponse.json(
        {
          error: "Could not start secure checkout. Please try again.",
        },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("CREATE CHECKOUT UNHANDLED ERROR:", {
      error: serializeError(error),
    });

    return NextResponse.json(
      {
        error: "Could not start secure checkout. Please try again.",
      },
      { status: 500 },
    );
  }
}