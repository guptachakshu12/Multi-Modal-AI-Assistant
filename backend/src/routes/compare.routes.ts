
import { Router } from "express";
import type { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";

const router = Router();

router.post("/compare", async (req: Request, res: Response) => {
    try {
        const { inputA, inputB } = req.body;

        if (
            typeof inputA !== "string" ||
            typeof inputB !== "string" ||
            !inputA.trim() ||
            !inputB.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide both inputA and inputB.",
            });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is not configured.",
            });
        }

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: `
Compare the following two inputs.

Input A:
${inputA}

Input B:
${inputB}

Provide:
1. Key similarities
2. Key differences
3. Strengths of Input A
4. Strengths of Input B
5. A concise overall comparison

Use clear headings and only refer to the information provided.
`,
        });

        return res.status(200).json({
            success: true,
            message: "Comparison completed successfully.",
            data: {
                inputA,
                inputB,
                comparison: response.text,
            },
        });
    } catch (error) {
        console.error("Comparison error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to compare the inputs.",
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown server error.",
        });
    }
});

export default router;
