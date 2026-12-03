import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(req) {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return NextResponse.json(
      { error: "MONGODB_URI kosong. Cek .env.local lalu restart server." },
      { status: 500 }
    );
  }

  let client;
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email dan password wajib diisi." }, { status: 400 });
    }

    client = new MongoClient(uri);
    await client.connect();
    const user = await client
      .db("lms")
      .collection("users")
      .findOne({ email: String(email).trim().toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    return NextResponse.json({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return NextResponse.json({ error: "Error server: " + err.message }, { status: 500 });
  } finally {
    if (client) await client.close();
  }
}
