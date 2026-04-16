import connectDb from "@/lib/db";
import Settings from "@/model/settings.model";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const ownerId = req.nextUrl.searchParams.get("ownerId");
        if (!ownerId) {
            return NextResponse.json({ message: "owner id is required" }, { status: 400 });
        }

        await connectDb();
        const settings = await Settings.findOne({ ownerId }).lean();
        
        // Defaults if no settings found
        const config = {
            botName: settings?.botName || "AI Assistant",
            themeColor: settings?.themeColor || "#000000",
            requireEmail: settings?.requireEmail || false
        };

        const response = NextResponse.json(config);
        response.headers.set("Access-Control-Allow-Origin", "*");
        response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
        return response;

    } catch (error) {
        return NextResponse.json({ message: `widget config error ${error}` }, { status: 500 });
    }
}

export const OPTIONS = async () => {
    return NextResponse.json(null, {
        status: 200,
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        }
    })
}
