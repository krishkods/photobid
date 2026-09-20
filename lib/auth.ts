import { NextRequest } from "next/server";

import { getSessionUserId, SESSION_COOKIE } from "@/lib/session";

export async function getRequestUserId(request: NextRequest) {
  return getSessionUserId(request.cookies.get(SESSION_COOKIE)?.value);
}
