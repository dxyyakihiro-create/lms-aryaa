import { NextResponse } from "next/server";
import { run, update, remove, body } from "../../../../../lib/lms.js";

export const runtime = "nodejs";

export async function PUT(req, { params }) {
  const { resource, id } = await params;
  return run(async () => NextResponse.json(await update(req, resource, id, await body(req))));
}

export async function DELETE(req, { params }) {
  const { resource, id } = await params;
  return run(async () => NextResponse.json(await remove(req, resource, id)));
}
