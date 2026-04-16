import { scalekit } from "@/lib/scalekit";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`;

  if (!code) {
    return NextResponse.json({ message: "code not found" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("auth_state")?.value;

  if (!returnedState || !savedState || returnedState !== savedState) {
    return NextResponse.json({ message: "invalid state" }, { status: 400 });
  }

  const session = await scalekit.authenticateWithCode(code, redirectUri);

  const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}`);

  response.cookies.set("access_token", session.accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });

  if (session.refreshToken) {
    response.cookies.set("refresh_token", session.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  if (session.idToken) {
    response.cookies.set("id_token", session.idToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
  }

  response.cookies.delete("auth_state");

  return response;
}