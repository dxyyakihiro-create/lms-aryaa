import { NextResponse } from "next/server";
import { run, list, create, stats, body } from "../../../../lib/lms.js";

export const runtime = "nodejs";

export async function GET(req, { params }) {
  const { resource } = await params;
  return run(async () => NextResponse.json(resource === "stats" ? await stats(req) : await list(req, resource)));
}

export async function POST(req, { params }) {
  const { resource } = await params;
  return run(async () => NextResponse.json(await create(req, resource, await body(req)), { status: 201 }));
}
