import connectDb from "@/lib/db";
import ChatLog from "@/model/chatlog.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { ownerId } = await req.json();
        
        if (!ownerId) {
            return NextResponse.json({ message: "Owner ID is required" }, { status: 400 });
        }

        await connectDb();

        // Fetch logs for this owner, sorted by newest first
        const logs = await ChatLog.find({ ownerId }).sort({ createdAt: -1 }).lean();

        return NextResponse.json(logs, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: `Failed to fetch history: ${error}` }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { ownerId, sessionId } = await req.json();

        if (!ownerId || !sessionId) {
            return NextResponse.json({ message: "Owner ID and Session ID are required" }, { status: 400 });
        }

        await connectDb();

        await ChatLog.findOneAndDelete({ ownerId, sessionId });

        return NextResponse.json({ message: "Session deleted successfully" }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: `Failed to delete session: ${error}` }, { status: 500 });
    }
}
