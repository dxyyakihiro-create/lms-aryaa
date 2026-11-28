import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "../../../lib/mongodb";
import { User } from "../../../models";

export async function POST(request) {
  try {
    await connectDB();
    const { name, email, password, role } = await request.json();

    if (!name?.trim() || !email?.trim() || !password || !role) {
      return NextResponse.json({ error: "Nama, email, password, dan peran wajib diisi" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password minimal 6 karakter" }, { status: 400 });
    }

    const ada = await User.findOne({ email: email.toLowerCase().trim() });
    if (ada) return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password: hash, role });
    return NextResponse.json({ id: String(user._id), name: user.name, email: user.email, role: user.role }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}
