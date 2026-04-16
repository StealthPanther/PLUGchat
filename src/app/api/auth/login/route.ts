import { scalekit } from "@/lib/scalekit";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function GET(req: NextRequest) {
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`;
    const state = crypto.randomUUID();

    const cookieStore = await cookies();
    cookieStore.set("auth_state", state, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 10,
    });

    const baseUrl = scalekit.getAuthorizationUrl(redirectUri);
    const url = new URL(baseUrl);

    url.searchParams.set("prompt", "login");
    url.searchParams.set("state", state);

    return NextResponse.redirect(url.toString());
}