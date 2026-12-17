import { Router } from "express";

const router = Router();

router.get("/health", (req, res) => {
    res.json({
        application: "Multi-Modal AI Assistant",
        status: "healthy",
        message: "Backend is running successfully"
    });
});

export default router;