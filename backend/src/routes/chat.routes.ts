
import { Router } from "express";
import type { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";

import { prisma } from "../prisma/db.js";

const router = Router();

const getAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error("Gemini API key is not configured");
    }

    return new GoogleGenAI({ apiKey });
};

// Save user and assistant messages in PostgreSQL.
async function saveConversation(
    conversationId: string | undefined,
    userMessage: string,
    assistantMessage: string
) {
    if (conversationId) {
        const existingConversation = await prisma.conversation.findUnique({
            where: { id: conversationId }
        });

        if (!existingConversation) {
            throw new Error("CONVERSATION_NOT_FOUND");
        }

        return prisma.$transaction(async (tx) => {
            const conversation = await tx.conversation.update({
                where: { id: conversationId },
                data: {
                    updatedAt: new Date(),
                    messages: {
                        create: [
                            {
                                role: "USER",
                                content: userMessage
                            },
                            {
                                role: "ASSISTANT",
                                content: assistantMessage
                            }
                        ]
                    }
                },
                include: {
                    messages: true
                }
            });

            return conversation;
        });
    }

    return prisma.conversation.create({
        data: {
            title: userMessage.slice(0, 60),
            messages: {
                create: [
                    {
                        role: "USER",
                        content: userMessage
                    },
                    {
                        role: "ASSISTANT",
                        content: assistantMessage
                    }
                ]
            }
        },
        include: {
            messages: true
        }
    });
}


// POST /api/chat
router.post("/chat", async (req: Request, res: Response) => {
    try {
        const { message, conversationId } = req.body;

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid message"
            });
        }

        if (
            conversationId !== undefined &&
            (typeof conversationId !== "string" || !conversationId.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID"
            });
        }

        if (conversationId) {
            const existing = await prisma.conversation.findUnique({
                where: { id: conversationId }
            });

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Conversation not found"
                });
            }
        }

        const ai = getAI();

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: message.trim()
        });

        const reply = response.text || "";

        const conversation = await saveConversation(
            conversationId,
            message.trim(),
            reply
        );

        return res.status(200).json({
            success: true,
            message: "Response generated successfully",
            data: {
                conversationId: conversation.id,
                userMessage: message.trim(),
                reply
            }
        });

    } catch (error) {
        console.error("Chat API Error:", error);

        if (error instanceof Error && error.message === "Gemini API key is not configured") {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to generate AI response"
        });
    }
});


// GET /api/chat/stream
router.get("/chat/stream", async (req: Request, res: Response) => {
    try {
        const message = req.query.message;
        const conversationId = req.query.conversationId;

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid message"
            });
        }

        if (
            conversationId !== undefined &&
            (typeof conversationId !== "string" || !conversationId.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID"
            });
        }

        if (typeof conversationId === "string") {
            const existing = await prisma.conversation.findUnique({
                where: { id: conversationId }
            });

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Conversation not found"
                });
            }
        }

        const ai = getAI();

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        res.flushHeaders();

        let clientDisconnected = false;

        res.on("close", () => {
            if (!res.writableEnded) {
                clientDisconnected = true;
            }
        });

        const stream = await ai.models.generateContentStream({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: message.trim()
        });

        let fullReply = "";

        for await (const chunk of stream) {
            if (clientDisconnected) {
                break;
            }

            const text = chunk.text || "";

            if (text) {
                fullReply += text;

                res.write(
                    `event: token\ndata: ${JSON.stringify({ text })}\n\n`
                );
            }
        }

        if (!clientDisconnected) {
            const conversation = await saveConversation(
                typeof conversationId === "string"
                    ? conversationId
                    : undefined,
                message.trim(),
                fullReply
            );

            res.write(
                `event: done\ndata: ${JSON.stringify({
                    conversationId: conversation.id
                })}\n\n`
            );

            res.end();
        }

    } catch (error) {
        console.error("Chat Streaming Error:", error);

        if (res.headersSent) {
            if (!res.writableEnded) {
                res.write(
                    `event: error\ndata: ${JSON.stringify({
                        message: "Failed to generate streaming response"
                    })}\n\n`
                );

                res.end();
            }
        } else {
            res.status(500).json({
                success: false,
                message: "Failed to generate streaming response"
            });
        }
    }
});


// GET /api/conversations
router.get("/conversations", async (_req: Request, res: Response) => {
    try {
        const conversations = await prisma.conversation.findMany({
            include: {
                messages: {
                    orderBy: {
                        createdAt: "asc"
                    }
                }
            },
            orderBy: {
                updatedAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            message: "Conversations retrieved successfully",
            data: {
                total: conversations.length,
                conversations
            }
        });

    } catch (error) {
        console.error("Get conversations error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve conversations"
        });
    }
});


// DELETE /api/conversations/:id
router.delete(
    "/conversations/:id",
    async (req: Request, res: Response) => {
        try {
            const id = req.params.id;

            if (typeof id !== "string" || !id.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid conversation ID"
                });
            }

            const existing = await prisma.conversation.findUnique({
                where: { id }
            });

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Conversation not found"
                });
            }

            await prisma.conversation.delete({
                where: { id }
            });

            return res.status(200).json({
                success: true,
                message: "Conversation deleted successfully",
                data: { id }
            });

        } catch (error) {
            console.error("Delete conversation error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to delete conversation"
            });
        }
    }
);

export default router;
