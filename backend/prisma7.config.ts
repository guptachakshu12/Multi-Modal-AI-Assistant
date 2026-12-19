import "dotenv/config";
import { defineConfig } from "@prisma/prisma7/config";

const env = (globalThis as typeof globalThis & {
    process: { env: Record<string, string | undefined> };
}).process.env;

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
    },
    datasource: {
        url: env.DATABASE_URL,
    },
});