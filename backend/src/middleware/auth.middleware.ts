import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface JwtPayload {
    userId: string;
}

export function authenticateToken(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication token is required",
        });
    }

    const token = authHeader.split(" ")[1];

    const secret = process.env.JWT_SECRET_KEY;

    if (!secret) {
        console.error("JWT_SECRET_KEY is not configured");

        return res.status(500).json({
            success: false,
            message: "Authentication configuration error",
        });
    }

    try {
        const decoded = jwt.verify(token, secret) as JwtPayload;

        if (!decoded.userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token",
            });
        }

        req.userId = decoded.userId;

        next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token",
        });
    }
}