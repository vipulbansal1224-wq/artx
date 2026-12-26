import { NextResponse } from "next/server";

/**
 * POST /api/callback
 * Public webhook receiver required by api.sunoapi.org/api/v1/generate (`callBackUrl`).
 * Our frontend polls GET /api/status?taskId=... for live MP3 completion.
 */
export async function POST() {
  return NextResponse.json({ code: 200, msg: "received" });
}
