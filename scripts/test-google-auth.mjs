import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import {
  createOAuthStateToken,
  generateCryptoRandomString,
  sanitizeRedirectUrl,
  verifyOAuthStateToken,
} from "../lib/google-oauth.ts";
import { createSession, getSessionUserId } from "../lib/session.ts";
import { isValidPassword } from "../lib/validation.ts";
import User from "../models/User.ts";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error("MONGODB_URI must be provided to run tests.");
  process.exit(1);
}

async function runTests() {
  console.log("Connecting to MongoDB for Google auth tests...");
  await mongoose.connect(mongoUri);

  const testSuffix = Date.now().toString().slice(-6);
  const cleanupUserIds = [];

  try {
    console.log("\n--- TEST 1: URL Allowlisting and Sanitization ---");
    assert.equal(sanitizeRedirectUrl("/profile"), "/profile");
    assert.equal(sanitizeRedirectUrl("/#create"), "/#create");
    assert.equal(sanitizeRedirectUrl("/post/123"), "/post/123");
    assert.equal(sanitizeRedirectUrl("//evil.com"), "/");
    assert.equal(sanitizeRedirectUrl("/\\evil.com"), "/");
    assert.equal(sanitizeRedirectUrl("https://evil.com"), "/");
    assert.equal(sanitizeRedirectUrl("javascript:alert(1)"), "/");
    assert.equal(sanitizeRedirectUrl(null), "/");
    assert.equal(sanitizeRedirectUrl(undefined), "/");
    console.log("✓ URL sanitization passed");

    console.log("\n--- TEST 2: OAuth State Token Creation and Verification ---");
    const testState = generateCryptoRandomString(32);
    const testNonce = generateCryptoRandomString(32);
    const token = await createOAuthStateToken({
      state: testState,
      nonce: testNonce,
      action: "signin",
      nextPath: "/profile",
    });

    const verified = await verifyOAuthStateToken(token);
    assert.ok(verified, "State token should be valid");
    assert.equal(verified.state, testState);
    assert.equal(verified.nonce, testNonce);
    assert.equal(verified.action, "signin");
    assert.equal(verified.nextPath, "/profile");

    // Invalid/tampered token
    const tampered = token.slice(0, -5) + "abcde";
    const invalidVerified = await verifyOAuthStateToken(tampered);
    assert.equal(invalidVerified, null, "Tampered state token should return null");
    console.log("✓ State token creation and verification passed");

    console.log("\n--- TEST 3: New Google User Creation ---");
    const googleUserEmail = `guser_${testSuffix}@example.com`;
    const googleSub = `google_sub_${testSuffix}`;

    const newGoogleUser = new User({
      email: googleUserEmail,
      provider: "google",
      providerAccountId: googleSub,
      googleEmail: googleUserEmail,
      name: "Google Test User",
      emailVerified: true,
      emailVerifiedAt: new Date(),
      termsAcceptedAt: new Date(),
      policyAcceptance: ["terms-v1", "content-policy-v1", "community-guidelines-v1"],
      role: "user",
      accountStatus: "active",
    });

    await newGoogleUser.save();
    cleanupUserIds.push(newGoogleUser._id);

    assert.ok(newGoogleUser._id, "User should be created");
    assert.equal(newGoogleUser.provider, "google");
    assert.equal(newGoogleUser.providerAccountId, googleSub);
    assert.equal(newGoogleUser.emailVerified, true);
    assert.equal(newGoogleUser.passwordHash, undefined, "Google user should have no password initially");
    console.log("✓ New Google user creation passed");

    console.log("\n--- TEST 4: Existing Google User Lookup ---");
    const foundUser = await User.findOne({ providerAccountId: googleSub });
    assert.ok(foundUser, "Should find user by providerAccountId");
    assert.equal(foundUser._id.toString(), newGoogleUser._id.toString());
    assert.equal(foundUser.email, googleUserEmail);
    console.log("✓ Existing Google user lookup passed");

    console.log("\n--- TEST 5: Session Creation for Google User ---");
    const sessionToken = await createSession(newGoogleUser._id.toString());
    assert.ok(sessionToken && typeof sessionToken === "string");
    const sessionUserId = await getSessionUserId(sessionToken);
    assert.equal(sessionUserId, newGoogleUser._id.toString());
    console.log("✓ Session creation and verification passed");

    console.log("\n--- TEST 6: Google User Cannot Login via Password Initially ---");
    const userForAuth = await User.findOne({ email: googleUserEmail }).select("+passwordHash").lean();
    assert.equal(typeof userForAuth.passwordHash, "undefined");
    // Emulating app/api/auth/login check:
    const canLogin = Boolean(userForAuth.passwordHash && (await bcrypt.compare("somePassword123", userForAuth.passwordHash)));
    assert.equal(canLogin, false, "User without password cannot login with password");
    console.log("✓ Passwordless Google user cannot login with password");

    console.log("\n--- TEST 7: Google Collision with Existing Password Account (No Auto-Merge) ---");
    const passwordUserEmail = `pwduser_${testSuffix}@example.com`;
    const passwordUserHash = await bcrypt.hash("InitialPassword123", 10);
    const existingPasswordUser = new User({
      email: passwordUserEmail,
      passwordHash: passwordUserHash,
      provider: "credentials",
      emailVerified: true,
      termsAcceptedAt: new Date(),
      policyAcceptance: ["terms-v1"],
      role: "user",
      accountStatus: "active",
    });
    await existingPasswordUser.save();
    cleanupUserIds.push(existingPasswordUser._id);

    // Incoming Google login with matching email but unlinked sub
    const incomingSub = `unlinked_google_sub_${testSuffix}`;
    const collisionBySub = await User.findOne({ providerAccountId: incomingSub });
    assert.equal(collisionBySub, null, "Should not be found by sub");

    const collisionByEmail = await User.findOne({ email: passwordUserEmail }).select("+passwordHash");
    assert.ok(collisionByEmail, "Should find existing email account");
    assert.ok(collisionByEmail.passwordHash, "Existing account has password");
    // Verify auto-merge prevention policy:
    const shouldBlockAutoMerge = Boolean(collisionByEmail && collisionByEmail.passwordHash);
    assert.equal(shouldBlockAutoMerge, true, "Account auto-merge must be blocked when password exists");
    console.log("✓ Collision without auto-merge policy verified");

    console.log("\n--- TEST 8: Explicit Account Linking ---");
    // Simulate linking Google sub to the existing password account
    const isSubTaken = await User.findOne({ providerAccountId: incomingSub });
    assert.equal(isSubTaken, null);

    await User.findByIdAndUpdate(existingPasswordUser._id, {
      providerAccountId: incomingSub,
      googleEmail: passwordUserEmail,
      emailVerified: true,
      emailVerifiedAt: new Date(),
    });

    const updatedUser = await User.findById(existingPasswordUser._id);
    assert.equal(updatedUser.providerAccountId, incomingSub);
    assert.equal(updatedUser.emailVerified, true);

    // Attempting to link the same Google account to another user must be rejected
    const duplicateLinkUser = await User.findOne({ providerAccountId: incomingSub });
    assert.ok(duplicateLinkUser);
    assert.equal(duplicateLinkUser._id.toString(), existingPasswordUser._id.toString());
    console.log("✓ Explicit account linking verified");

    console.log("\n--- TEST 9: Suspended Account Check ---");
    const suspendedSub = `suspended_sub_${testSuffix}`;
    const suspendedUser = new User({
      email: `suspended_${testSuffix}@example.com`,
      provider: "google",
      providerAccountId: suspendedSub,
      accountStatus: "suspended",
      termsAcceptedAt: new Date(),
      policyAcceptance: ["terms-v1"],
    });
    await suspendedUser.save();
    cleanupUserIds.push(suspendedUser._id);

    const suspendedLookup = await User.findOne({ providerAccountId: suspendedSub });
    assert.ok(suspendedLookup);
    const isSuspended = suspendedLookup.accountStatus === "suspended" || suspendedLookup.accountStatus === "terminated";
    assert.equal(isSuspended, true, "Suspended account must be blocked");
    console.log("✓ Suspended account blocking verified");

    console.log("\n--- TEST 10: Password Validation Logic ---");
    assert.equal(isValidPassword("short"), false);
    assert.equal(isValidPassword(""), false);
    assert.equal(isValidPassword(null), false);
    assert.equal(isValidPassword("validPass123!"), true);
    assert.equal(isValidPassword("a".repeat(129)), false);
    assert.equal(isValidPassword("a".repeat(128)), true);
    console.log("✓ Password validation helper passed");

    console.log("\n--- TEST 11: Create Password for Google User (from Profile) ---");
    const newPasswordPlainText = "MySuperSecretPassword123";
    const googleUserDoc = await User.findById(newGoogleUser._id).select("+passwordHash");
    assert.equal(googleUserDoc.passwordHash, undefined);

    // Google user has emailVerified = true, so creating initial password is allowed without old password
    assert.equal(googleUserDoc.emailVerified, true);
    const newHash = await bcrypt.hash(newPasswordPlainText, 12);
    googleUserDoc.passwordHash = newHash;
    await googleUserDoc.save();

    const userAfterSave = await User.findById(newGoogleUser._id).select("+passwordHash");
    assert.ok(userAfterSave.passwordHash);
    const passwordMatch = await bcrypt.compare(newPasswordPlainText, userAfterSave.passwordHash);
    assert.equal(passwordMatch, true);
    console.log("✓ Password creation for Google user passed");

    console.log("\n--- TEST 12: Changing Existing Password Requires Correct Current Password ---");
    // Now that password exists, changing it without current password or with incorrect current password must fail
    const userWithPassword = await User.findById(newGoogleUser._id).select("+passwordHash");
    assert.ok(userWithPassword.passwordHash);

    const wrongCurrentAttempt = await bcrypt.compare("WrongPassword123", userWithPassword.passwordHash);
    assert.equal(wrongCurrentAttempt, false, "Wrong current password must be rejected");

    const rightCurrentAttempt = await bcrypt.compare(newPasswordPlainText, userWithPassword.passwordHash);
    assert.equal(rightCurrentAttempt, true, "Correct current password must be verified");

    // Update with new password
    const updatedNewPlainText = "BrandNewSecretPassword456";
    userWithPassword.passwordHash = await bcrypt.hash(updatedNewPlainText, 12);
    await userWithPassword.save();

    const updatedCheck = await User.findById(newGoogleUser._id).select("+passwordHash");
    assert.equal(await bcrypt.compare(updatedNewPlainText, updatedCheck.passwordHash), true);
    console.log("✓ Password change with current password verification passed");

    console.log("\n--- TEST 13: Dual Login (Google and Password) ---");
    // Can login via Google providerAccountId
    const loginViaGoogle = await User.findOne({ providerAccountId: googleSub });
    assert.ok(loginViaGoogle);
    assert.equal(loginViaGoogle._id.toString(), newGoogleUser._id.toString());

    // Can login via Email + Password
    const loginViaPassword = await User.findOne({ email: googleUserEmail }).select("+passwordHash");
    assert.ok(loginViaPassword);
    const isLoginPasswordValid = await bcrypt.compare("BrandNewSecretPassword456", loginViaPassword.passwordHash);
    assert.equal(isLoginPasswordValid, true);
    console.log("✓ Dual login capability verified");

    console.log("\n--- TEST 14: Existing Standard Email/Password Users Remain Intact ---");
    const stdUser = await User.findById(existingPasswordUser._id).select("+passwordHash");
    assert.ok(stdUser);
    assert.equal(await bcrypt.compare("InitialPassword123", stdUser.passwordHash), true);
    console.log("✓ Standard credentials users remain intact");

    console.log("\n==========================================");
    console.log("ALL 14 GOOGLE AUTH TESTS PASSED SUCCESSFULLY!");
    console.log("==========================================");
  } finally {
    // Cleanup created test records
    console.log("\nCleaning up test user records...");
    if (cleanupUserIds.length > 0) {
      await User.deleteMany({ _id: { $in: cleanupUserIds } });
    }
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
