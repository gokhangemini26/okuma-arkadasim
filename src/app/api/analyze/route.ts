import { getGenAI, STORY_MODEL, extractJson, badRequest } from "@/lib/gemini-server";

// Yaklaşık 3 dakikalık webm ses kaydına yetecek sınır (base64).
const MAX_AUDIO_BASE64_LENGTH = 4_000_000;

export async function POST(req: Request) {
    let body: any;
    try { body = await req.json(); } catch { return badRequest("Geçersiz istek"); }

    const audioBase64 = typeof body?.audioBase64 === "string" ? body.audioBase64 : "";
    const storyText = typeof body?.storyText === "string" ? body.storyText.slice(0, 100) : "";
    if (!audioBase64 || audioBase64.length > MAX_AUDIO_BASE64_LENGTH) return badRequest("Ses kaydı eksik ya da çok uzun");

    const prompt = `Aşağıdaki ses kaydı, şu metnin okunmasıdır: "${storyText}..."\n\nLütfen bu okumayı analiz et ve şu formatta JSON çıktısı ver.\nÖNEMLİ: Sadece JSON döndür, başka hiçbir metin ekleme.\n\n{\n  "correctWordCount": (okunan doğru kelime sayısı, sayı),\n  "accuracyScore": (0-100 arası doğruluk puanı, sayı),\n  "feedback": (çocuğa yönelik motive edici ve düzeltici kısa bir geri bildirim, Türkçe)\n}`;

    try {
        const model = getGenAI().getGenerativeModel({
            model: STORY_MODEL,
            generationConfig: { maxOutputTokens: 512, responseMimeType: "application/json" },
        });
        const result = await model.generateContent([prompt, { inlineData: { mimeType: "audio/webm", data: audioBase64 } }]);
        const data = extractJson(result.response.text());
        return Response.json({
            correctWordCount: Number(data.correctWordCount) || 0,
            accuracyScore: Number(data.accuracyScore) || 0,
            feedback: typeof data.feedback === "string" ? data.feedback : "",
        });
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return Response.json({ error: "Ses analizi yapılamadı" }, { status: 502 });
    }
}
