import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IMessage {
    role: "user" | "ai";
    content: string;
    timestamp: Date;
}

export interface IChatLog extends Document {
    ownerId: string;
    sessionId: string;
    customerEmail?: string;
    messages: IMessage[];
    createdAt: Date;
    updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>({
    role: { type: String, enum: ["user", "ai"], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
});

const ChatLogSchema = new Schema<IChatLog>({
    ownerId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    customerEmail: { type: String, index: true },
    messages: [MessageSchema],
}, { timestamps: true });

const ChatLog: Model<IChatLog> = mongoose.models.ChatLog || mongoose.model<IChatLog>('ChatLog', ChatLogSchema);

export default ChatLog;
