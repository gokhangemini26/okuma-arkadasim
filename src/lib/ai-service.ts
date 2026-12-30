import { Character, Story, ReadingSession } from './types';

// Gemini anahtarı artık tarayıcıya gönderilmiyor. Tüm yapay zekâ çağrıları
// src/app/api/* altındaki sunucu route'larından yapılıyor (GEMINI_API_KEY).
async function postJson<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || `İstek başarısız (${res.status})`);
    return data as T;
}

export const AIService = {
    async generateStory(childName: string, characters: Character[]): Promise<Story> {
        const characterNames = characters.map(c => c.name);
        try {
            const data = await postJson<{ title: string; content: string; theme: string }>("/api/story", { childName, characterNames });
            return { id: crypto.randomUUID(), title: data.title, content: data.content, theme: data.theme, createdAt: new Date(), characters };
        } catch (error: any) {
            console.error("Story generation failed:", error);
            // HATA AYIKLAMA İÇİN: Hatayı hikaye metni olarak göster
            const errorMessage = error?.message || "Bilinmeyen hata";
            return {
                id: crypto.randomUUID(),
                title: "Hata Oluştu",
                content: `Üzgünüm, hikaye oluşturulurken bir sorun çıktı.\n\nHata Detayı: ${errorMessage}`,
                theme: "Hata",
                createdAt: new Date(),
                characters
            };
        }
    },

    async analyzeReading(audioBlob: Blob, storyText: string, durationSeconds: number): Promise<Partial<ReadingSession>> {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve) => {
            reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
            reader.readAsDataURL(audioBlob);
        });
        const audioBase64 = await base64Promise;
        try {
            const data = await postJson<{ correctWordCount: number; accuracyScore: number; feedback: string }>("/api/analyze", { audioBase64, storyText });
            const wpm = Math.round((data.correctWordCount / Math.max(1, durationSeconds)) * 60);
            return { wpm, accuracyScore: data.accuracyScore, feedback: data.feedback, wordCount: storyText.split(' ').length, durationSeconds };
        } catch (error) {
            console.error("Gemini Analysis Error:", error);
            return { wpm: 0, accuracyScore: 0, feedback: "Ses analizi şu an yapılamadı.", wordCount: storyText.split(' ').length, durationSeconds };
        }
    },

    async generateRewardImage(story: Story): Promise<string> {
        console.log("🎨 Starting image generation for:", story.title);
        try {
            const { sceneDescription } = await postJson<{ sceneDescription: string }>("/api/reward-prompt", {
                title: story.title,
                theme: story.theme,
                content: story.content,
            });
            console.log("✅ Scene:", sceneDescription);

            const finalPrompt = `coloring page for kids, ${sceneDescription}, black and white, line art, no shading`;
            console.log("🎨 Final prompt:", finalPrompt);

            const encodedPrompt = encodeURIComponent(finalPrompt);
            const timestamp = Date.now();
            const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=768&height=1024&nologo=true&seed=${timestamp}&model=turbo`;

            console.log("🔗 Pollinations URL:", imageUrl);
            return imageUrl;
        } catch (error) {
            console.error("❌ Failed:", error);
            return `https://placehold.co/768x1024/FEF3C7/92400E?text=Coloring+Page`;
        }
    },
};
