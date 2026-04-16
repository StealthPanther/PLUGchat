import connectDb from "@/lib/db";
import Settings from "@/model/settings.model";
import ChatLog from "@/model/chatlog.model";
import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { message, ownerId, sessionId, history, customerEmail } = await req.json()
        if (!message || !ownerId || !sessionId) {
            return NextResponse.json(
                { message: "message, owner id, and session id are required" },
                { status: 400 }
            )
        }
        await connectDb()
        const setting = await Settings.findOne({ ownerId })
        if (!setting) {
            return NextResponse.json(
                { message: "chat bot is not configured yet." },
                { status: 400 }
            )
        }

        const KNOWLEDGE = `
        business name- ${setting.businessName || "not provided"}
        supportEmail- ${setting.supportEmail || "not provided"}
        knowledge- ${setting.knowledge || " not provided"}
        `

        // Phase 3: Map frontend history array into a readable conversation format
        let formattedHistory = "No previous conversation.";
        if (history && Array.isArray(history) && history.length > 0) {
            // Take the last 10 messages max to prevent context window overflow
            const recentHistory = history.slice(-10);
            formattedHistory = recentHistory.map((msg: any) =>
                `[${msg.role === 'user' ? 'Customer' : 'AI Assistant'}]: ${msg.content}`
            ).join('\n');
        }

        const prompt = `
You are a professional customer support assistant for this business.


Use ONLY the information provided below to answer the customer's question.
You may rephrase, summarize, or interpret the information if needed.
Do NOT invent new policies, prices, or promises.


--------------------
BUSINESS INFORMATION
--------------------
${KNOWLEDGE}


--------------------
PREVIOUS CONVERSATION HISTORY
--------------------
${formattedHistory}


--------------------
CURRENT CUSTOMER QUESTION
--------------------
${message}


--------------------
ANSWER
--------------------  
`;

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const res = await ai.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const stream = new ReadableStream({
            async start(controller) {
                let fullResponse = "";
                try {
                    for await (const chunk of res) {
                        if (chunk.text) {
                            controller.enqueue(new TextEncoder().encode(chunk.text));
                            fullResponse += chunk.text;
                        }
                    }

                    // SAVE HISTORY TO MONGODB ASYNCHRONOUSLY
                    // Phase 2: Upsert session log instead of creating individual records
                    ChatLog.findOneAndUpdate(
                        { ownerId, sessionId },
                        {
                            ...(customerEmail && { $set: { customerEmail } }),
                            $push: {
                                messages: {
                                    $each: [
                                        { role: "user", content: message },
                                        { role: "ai", content: fullResponse }
                                    ]
                                }
                            }
                        },
                        { upsert: true, new: true }
                    ).catch(err => console.error("Failed to save chat log:", err));

                } catch (err) {
                    console.error("Stream error", err);
                    controller.error(err);
                } finally {
                    controller.close();
                }
            }
        });

        return new Response(stream, {
            status: 200,
            headers: {
                "Content-Type": "text/plain",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type",
            }
        });

    } catch (error) {
        const response = NextResponse.json(
            { message: `chat error ${error}` },
            { status: 500 }
        )
        response.headers.set("Access-Control-Allow-Origin", "*");
        response.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
        response.headers.set("Access-Control-Allow-Headers", "Content-Type");
        return response
    }
}

export const OPTIONS = async () => {
    return NextResponse.json(null, {
        status: 201,
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        }
    })
}