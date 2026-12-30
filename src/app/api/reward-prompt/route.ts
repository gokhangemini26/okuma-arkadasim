import { getGenAI, STORY_MODEL, badRequest } from "@/lib/gemini-server";

export async function POST(req: Request) {
    let body: any;
    try { body = await req.json(); } catch { return badRequest("Geçersiz istek"); }

    const title = typeof body?.title === "string" ? body.title.slice(0, 120) : "";
    const theme = typeof body?.theme === "string" ? body.theme.slice(0, 120) : "";
    const content = typeof body?.content === "string" ? body.content.slice(0, 200) : "";
    if (!title && !content) return badRequest("Hikaye bilgisi eksik");

    const promptRequest = `Based on this story, create a SHORT English description for a simple coloring page for kids 5-10.\n\nTitle: ${title}\nTheme: ${theme}\nStory: ${content}...\n\nRequirements:\n- Maximum 15 words\n- Simple objects/characters only\n- No complex details\n- Focus on main character/scene\n- English only, no special characters\n\nExample: "happy cat playing with ball in garden"\n\nYour output (SHORT, simple English):`;

    try {
        const model = getGenAI().getGenerativeModel({
            model: STORY_MODEL,
            generationConfig: { maxOutputTokens: 64 },
        });
        const result = await model.generateContent(promptRequest);
        return Response.json({ sceneDescription: result.response.text().trim().slice(0, 200) });
    } catch (error) {
        console.error("Reward prompt failed:", error);
        return Response.json({ error: "Görsel açıklaması oluşturulamadı" }, { status: 502 });
    }
}
