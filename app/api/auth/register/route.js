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
    const { name, email, password } = await req.json();
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Data tidak lengkap atau password minimal 6 karakter." },
        { status: 400 }
      );
    }

    client = new MongoClient(uri);
    await client.connect();
    const users = client.db("lms").collection("users");
    const emailBersih = String(email).trim().toLowerCase();

    if (await users.findOne({ email: emailBersih })) {
      return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
    }

    // Peran SELALU Siswa dari server, apa pun yang dikirim dari form
    const role = "Siswa";
    const hasil = await users.insertOne({
      name: name.trim(),
      email: emailBersih,
      password: await bcrypt.hash(password, 10),
      role,
      createdAt: new Date(),
    });

    return NextResponse.json({
      id: hasil.insertedId.toString(),
      name: name.trim(),
      email: emailBersih,
      role,
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return NextResponse.json({ error: "Error server: " + err.message }, { status: 500 });
  } finally {
    if (client) await client.close();
  }
}
