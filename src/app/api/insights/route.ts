import connectDb from "@/lib/db";
import ChatLog from "@/model/chatlog.model";
import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { ownerId } = await req.json();
        if (!ownerId) {
            return NextResponse.json({ message: "Owner ID is required" }, { status: 400 });
        }

        await connectDb();

        // Fetch the last 20 chat sessions
        const logs = await ChatLog.find({ ownerId })
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();

        if (!logs || logs.length === 0) {
            return NextResponse.json({ summary: "Not enough chat data to generate insights yet." }, { status: 200 });
        }

        // Compile logs into a readable format for Gemini
        let compiledTranscript = "";
        logs.forEach((log: any, index: number) => {
            compiledTranscript += `\n\n--- SESSION ${index + 1} ${log.customerEmail ? `(Lead Email: ${log.customerEmail})` : '(Anonymous)'} ---\n`;
            if (log.messages) {
                log.messages.forEach((msg: any) => {
                    compiledTranscript += `[${msg.role === 'user' ? 'Customer' : 'AI Agent'}]: ${msg.content}\n`;
                });
            }
        });

        const prompt = `
You are an expert Data Analyst and Customer Success Manager.
Your job is to analyze the following recent customer support chat transcripts and generate a concise, highly actionable Insights Report.

Focus ONLY on these four sections:
### 📈 Top Trending Topics
List the top things customers are asking about.

### ⚠️ Critical Knowledge Gaps
Identify questions the AI Agent failed to answer because it lacked information. Tell the business owner what they need to add to their Knowledge Base!

### 🔥 Hot Leads & Action Items
If any transcript contains a "Lead Email", explicitly list that email here and summarize exactly what they wanted or complained about so the business owner knows exactly who to follow up with. If there are no emails, just say "No lead follow-ups required."

### 🎭 Customer Sentiment
A brief 1-2 sentence summary of the general mood of the customers.

Format the output entirely in clean Markdown using headings, bullet points, and bold text for easy reading. Do NOT return JSON.

TRANSCRIPTS:
${compiledTranscript}
`;

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const res = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const summaryText = res.text;

        return NextResponse.json({ summary: summaryText }, { status: 200 });

    } catch (error) {
        console.error("Insights Generation Error:", error);
        return NextResponse.json({ message: `Error generating insights: ${error}` }, { status: 500 });
    }
}
