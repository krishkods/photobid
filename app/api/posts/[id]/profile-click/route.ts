import { createHash } from "crypto";
import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import {
  enforceRateLimit,
  getClientAddress,
} from "@/lib/rate-limit";
import {
  SESSION_COOKIE,
  getSessionUserId,
} from "@/lib/session";

import Post from "@/models/Post";
import PostProfileVisit from "@/models/PostProfileVisit";

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  console.log("PROFILE CLICK API HIT");

  try {
    const { id } = await context.params;

    // console.log("PROFILE CLICK POST ID:", id);

    // Validate post ID
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          error: "Invalid post.",
        },
        {
          status: 400,
        }
      );
    }

    // Rate limit profile-click requests
    const rateLimit = await enforceRateLimit(
      request,
      "profile-click",
      120,
      60 * 60
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too many profile clicks.",
        },
        {
          status: 429,
        }
      );
    }

    await connectDb();

    // Verify that the post exists and is eligible
    const post = await Post.findOne({
      _id: id,
      visibility: "public",
      status: "published",
      reviewStatus: {
        $ne: "rejected",
      },
      moderationStatus: "active",
      socialUrl: {
        $exists: true,
        $nin: ["", null],
      },
    })
      .select(
        "_id ownerId profileClickCount socialUrl visibility status moderationStatus reviewStatus"
      )
      .lean();

    console.log("PROFILE CLICK POST RESULT:", {
      found: Boolean(post),
      postId: id,
      post,
    });

    if (!post) {
      console.warn("Profile visit rejected: post not eligible", {
        postId: id,
      });

      return NextResponse.json(
        {
          error: "Post not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Identify logged-in user if available
    const sessionToken = request.cookies.get(
      SESSION_COOKIE
    )?.value;

    const userId = await getSessionUserId(sessionToken);

    // console.log("PROFILE CLICK SESSION:", {
    //   sessionTokenExists: Boolean(sessionToken),
    //   userId: userId?.toString() ?? null,
    //   ownerId: post.ownerId?.toString() ?? null,
    // });

    // Do not count the creator visiting their own social profile
    const isOwner =
      Boolean(userId) &&
      Boolean(post.ownerId) &&
      post.ownerId.toString() === userId.toString();

    // console.log("PROFILE CLICK OWNER CHECK:", {
    //   isOwner,
    // });

    if (isOwner) {
      // console.log("PROFILE CLICK IGNORED: OWNER");

      return NextResponse.json({
        profileClickCount: post.profileClickCount ?? 0,
        unique: false,
        isOwner: true,
      });
    }

    /**
     * Generate visitor identity.
     *
     * Logged-in users:
     * user:<userId>
     *
     * Anonymous users:
     * IP + User-Agent hash
     *
     * No localStorage or x-visitor-id required.
     */
    const clientIp = getClientAddress(request);
    const userAgent =
      request.headers.get("user-agent") || "unknown";

    let visitorHash: string;

    if (userId) {
      visitorHash = `user:${userId.toString()}`;
    } else {
      const visitorSeed = `${clientIp}:${userAgent}`;

      visitorHash = `anon:${createHash("sha256")
        .update(visitorSeed)
        .digest("hex")}`;
    }

    // console.log("PROFILE VISIT IDENTITY CREATED:", {
    //   postId: id,
    //   userId: userId?.toString() ?? null,
    //   visitorType: userId ? "authenticated" : "anonymous",
    // });

    let isUnique = false;

    // Create unique visit record
    try {
      const visit = await PostProfileVisit.create({
        postId: id,
        visitorHash,
        visitedAt: new Date(),
      });

      isUnique = true;

      // console.log("PROFILE VISIT DOCUMENT CREATED:", {
      //   visitId: visit._id.toString(),
      //   postId: id,
      // });
    } catch (error: unknown) {
      // Duplicate key means this visitor already visited this post
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        (error as { code?: number }).code === 11000
      ) {
        isUnique = false;

        console.log("PROFILE VISIT DUPLICATE:", {
          postId: id,
        });
      } else {
        console.error("PROFILE VISIT CREATION ERROR:", error);
        throw error;
      }
    }

    /**
     * Increase the counter only for a unique visit.
     */
    let updatedCount = post.profileClickCount ?? 0;

    if (isUnique) {
      const updatedPost = await Post.findByIdAndUpdate(
        id,
        {
          $inc: {
            profileClickCount: 1,
          },
        },
        {
          returnDocument: "after",
          projection: {
            profileClickCount: 1,
          },
        }
      )
        .lean()
        .exec();

      updatedCount =
        updatedPost?.profileClickCount ??
        updatedCount + 1;
    }

    // console.log("PROFILE VISIT PROCESSED:", {
    //   postId: id,
    //   unique: isUnique,
    //   profileClickCount: updatedCount,
    //   isOwner: false,
    // });

    return NextResponse.json({
      profileClickCount: updatedCount,
      unique: isUnique,
      isOwner: false,
    });
  } catch (error: unknown) {
    console.error("Could not record profile click:", error);

    return NextResponse.json(
      {
        error: "Could not record profile click.",
      },
      {
        status: 500,
      }
    );
  }
}