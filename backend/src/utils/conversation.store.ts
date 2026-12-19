
import fs from "fs";
import path from "path";

export interface ConversationMessage {
    role: "user" | "assistant";
    content: string;
    createdAt: string;
}

export interface Conversation {
    id: string;
    title: string;
    messages: ConversationMessage[];
    createdAt: string;
    updatedAt: string;
}

const dataDir = path.join(process.cwd(), "data");
const conversationsPath = path.join(dataDir, "conversations.json");

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Get all conversations
export function getAllConversations(): Conversation[] {
    if (!fs.existsSync(conversationsPath)) {
        return [];
    }

    try {
        return JSON.parse(
            fs.readFileSync(conversationsPath, "utf-8")
        ) as Conversation[];
    } catch {
        throw new Error("Unable to read conversations.");
    }
}

// Save conversations
export function saveAllConversations(
    conversations: Conversation[]
): void {
    fs.writeFileSync(
        conversationsPath,
        JSON.stringify(conversations, null, 4),
        "utf-8"
    );
}

// Create or update a conversation
export function saveConversation(
    conversationId: string | undefined,
    userMessage: string,
    assistantMessage: string
): Conversation {
    const conversations = getAllConversations();
    const now = new Date().toISOString();

    let conversation = conversations.find(
        item => item.id === conversationId
    );

    if (!conversation) {
        conversation = {
            id: crypto.randomUUID(),
            title: userMessage.slice(0, 60),
            messages: [],
            createdAt: now,
            updatedAt: now
        };

        conversations.unshift(conversation);
    }

    conversation.messages.push(
        {
            role: "user",
            content: userMessage,
            createdAt: now
        },
        {
            role: "assistant",
            content: assistantMessage,
            createdAt: new Date().toISOString()
        }
    );

    conversation.updatedAt = new Date().toISOString();

    saveAllConversations(conversations);

    return conversation;
}

// Delete a conversation
export function deleteConversation(id: string): boolean {
    const conversations = getAllConversations();

    const updatedConversations = conversations.filter(
        item => item.id !== id
    );

    if (updatedConversations.length === conversations.length) {
        return false;
    }

    saveAllConversations(updatedConversations);

    return true;
}
