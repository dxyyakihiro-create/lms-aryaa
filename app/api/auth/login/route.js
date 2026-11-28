import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "../../../lib/mongodb";
import { User } from "../../../models";

export async function POST(request) {
  try {
    await connectDB();
    const { email, password } = await request.json();

    if (!email?.trim() || !password) {
      return NextResponse.json({ error: "Email dan password wajib diisi" }, { status: 400 });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });

    const cocok = await bcrypt.compare(password, user.password);
    if (!cocok) return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });

    return NextResponse.json({ id: String(user._id), name: user.name, email: user.email, role: user.role });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}
