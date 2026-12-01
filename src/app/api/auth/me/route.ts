import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
export async function GET() {
  await connection();
  const user = await currentUser(); return user ? NextResponse.json({ user }) : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
