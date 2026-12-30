// Sadece sunucuda (API route'larında) kullanılır. Bu dosyayı istemci bileşenlerinden import etmeyin.
import { GoogleGenerativeAI } from "@google/generative-ai";

export const STORY_MODEL = "gemini-2.0-flash";

export function getGenAI(): GoogleGenerativeAI {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY sunucu ortam değişkeni tanımlı değil");
    }
    return new GoogleGenerativeAI(apiKey);
}

export function extractJson(text: string): any {
    const match = text.match(/\{[\s\S]*\}/);
    const clean = match ? match[0] : text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(clean);
}

export function badRequest(message: string) {
    return Response.json({ error: message }, { status: 400 });
}
