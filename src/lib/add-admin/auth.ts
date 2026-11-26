import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || "kaishi_admin_secret_super_key_2026";

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (err) {
    return null;
  }
}

export async function getAuthUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function verifyAdminRequest(req: NextRequest): Promise<{ user: TokenPayload | null; errorResponse: NextResponse | null }> {
  let token = req.cookies.get("admin_token")?.value;
  if (!token) {
    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, message: "Unauthorized access. Valid admin token required." },
        { status: 401, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      ),
    };
  }

  const user = verifyToken(token);
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, message: "Invalid or expired session. Please log in again." },
        { status: 401, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      ),
    };
  }

  return { user, errorResponse: null };
}
