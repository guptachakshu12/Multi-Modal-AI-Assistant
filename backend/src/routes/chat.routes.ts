
import { Router } from "express";
import type { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";

const router = Router();

// POST /api/chat
router.post("/chat", async (req: Request, res: Response) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid message",
            });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is not configured",
            });
        }

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: message.trim(),
        });

        return res.status(200).json({
            success: true,
            message: "Response generated successfully",
            data: {
                userMessage: message,
                reply: response.text,
            },
        });

    } catch (error) {
        console.error("Chat API Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate AI response",
        });
    }
});


// GET /api/chat/stream
router.get("/chat/stream", async (req: Request, res: Response) => {
    try {
        const message = req.query.message;

        // Validate message
        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid message",
            });
        }

        // Check API key
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is not configured",
            });
        }

        const ai = new GoogleGenAI({ apiKey });

        // Configure Server-Sent Events
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        res.flushHeaders();

        let clientDisconnected = false;

        res.on("close", () => {
            clientDisconnected = true;
        });

        // Generate streaming response
        const stream = await ai.models.generateContentStream({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: message.trim(),
        });

        // Send generated chunks
        for await (const chunk of stream) {
            if (clientDisconnected) {
                break;
            }

            const text = chunk.text || "";

            if (text) {
                res.write(
                    `event: token\ndata: ${JSON.stringify({ text })}\n\n`
                );
            }
        }

        // Complete streaming
        if (!clientDisconnected) {
            res.write("event: done\ndata: {}\n\n");
            res.end();
        }

    } catch (error) {
        console.error("Chat Streaming Error:", error);

        if (res.headersSent) {
            if (!res.writableEnded) {
                res.write(
                    `event: error\ndata: ${JSON.stringify({
                        message: "Failed to generate streaming response",
                    })}\n\n`
                );

                res.end();
            }
        } else {
            res.status(500).json({
                success: false,
                message: "Failed to generate streaming response",
            });
        }
    }
});

export default router;
