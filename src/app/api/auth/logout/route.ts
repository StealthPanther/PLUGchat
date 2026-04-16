import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
   const cookieStore = await cookies();

   const idToken = cookieStore.get("id_token")?.value;
   const postLogoutRedirectUri = `${process.env.NEXT_PUBLIC_APP_URL}`;

   cookieStore.delete("access_token");
   cookieStore.delete("refresh_token");
   cookieStore.delete("id_token");
   cookieStore.delete("auth_state");

   return NextResponse.redirect(postLogoutRedirectUri);
}