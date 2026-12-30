import { getGenAI, STORY_MODEL, extractJson, badRequest } from "@/lib/gemini-server";

export async function POST(req: Request) {
    let body: any;
    try { body = await req.json(); } catch { return badRequest("Geçersiz istek"); }

    const childName = typeof body?.childName === "string" ? body.childName.trim().slice(0, 50) : "";
    const characterNames: string[] = Array.isArray(body?.characterNames)
        ? body.characterNames.filter((n: unknown) => typeof n === "string").slice(0, 5).map((n: string) => n.slice(0, 50))
        : [];
    if (!childName || characterNames.length === 0) return badRequest("İsim ve en az bir karakter gerekli");

    const prompt = `Kullanıcının ismi: ${childName}\nSeçilen karakterler: ${characterNames.join(", ")}\n\nBu isimleri kullanarak didaktik ve sürükleyici bir hikaye yaz.\n\nKURALLAR:\n1. Hikaye EN AZ 300 kelime olmalı (Lütfen kısa kesme).\n2. Giriş, gelişme ve sonuç bölümleri belirgin olmalı.\n3. Olaylar ve mekanlar detaylı betimlenmeli.\n4. Okuyucular 5-10 yaş aralığında, dil akıcı ve anlaşılır olmalı.\n5. Etnik, ahlaki sorunlar içermemeli.\n6. Mutlaka bir başlığı olmalı.\n\nÇıktı formatı JSON olmalı:\n{\n  "title": "Hikaye Başlığı",\n  "content": "Hikaye metni... (Uzun ve detaylı)",\n  "theme": "Ana tema"\n}`;

    try {
        const model = getGenAI().getGenerativeModel({
            model: STORY_MODEL,
            generationConfig: { maxOutputTokens: 2048, responseMimeType: "application/json" },
        });
        const result = await model.generateContent(prompt);
        const data = extractJson(result.response.text());
        return Response.json({ title: data.title, content: data.content, theme: data.theme });
    } catch (error) {
        console.error("Story generation failed:", error);
        return Response.json({ error: "Hikaye oluşturulamadı" }, { status: 502 });
    }
}
