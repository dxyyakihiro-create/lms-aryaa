import { NextResponse } from "next/server";
import { run, requireUser } from "../../../../lib/lms.js";

export const runtime = "nodejs";

export async function GET(req) {
  return run(async () => NextResponse.json(await requireUser(req)));
}
