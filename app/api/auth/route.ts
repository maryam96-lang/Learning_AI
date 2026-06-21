import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (username === "admin" && password === "admin") {
    return NextResponse.json({ token: "admin:admin" });
  }
  return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
}
