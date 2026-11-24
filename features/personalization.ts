import { D1Database, Ai } from '@cloudflare/workers-types';
import { Hono } from 'hono';

export interface UserProfile {
    id: string;
    userIdentifier: string;
    preferences: Record<string, any>;
    learnedPatterns: string[];
    updatedAt: string;
}

// 1. تهيئة الجدول تلقائياً بالهيكل الدقيق
export async function initPersonalizationTable(db: D1Database): Promise<void> {
    await db.prepare(`
        CREATE TABLE IF NOT EXISTS user_personalization_profiles (
            id TEXT PRIMARY KEY,
            user_identifier TEXT NOT NULL,
            preferences_json TEXT,
            learned_patterns TEXT,
            updated_at TEXT NOT NULL
        );
    `).run();
}

// 2. جلب ملف تعريف المستخدم
export async function getUserProfile(db: D1Database, userIdentifier: string): Promise<UserProfile | null> {
    try {
        await initPersonalizationTable(db);

        const result = await db.prepare(
            "SELECT * FROM user_personalization_profiles WHERE user_identifier = ?"
        ).bind(userIdentifier).first();

        if (!result) return null;

        return {
            id: result.id as string,
            userIdentifier: result.user_identifier as string,
            preferences: JSON.parse((result.preferences_json as string) || "{}"),
            learnedPatterns: JSON.parse((result.learned_patterns as string) || "[]"),
            updatedAt: result.updated_at as string
        };
    } catch (err) {
        console.error("D1 Fetch Profile Error:", err);
        return null;
    }
}

// 3. حفظ أو تحديث ملف تعريف المستخدم
export async function saveUserProfile(db: D1Database, profile: UserProfile): Promise<boolean> {
    await initPersonalizationTable(db);

    await db.prepare(`
        INSERT INTO user_personalization_profiles (id, user_identifier, preferences_json, learned_patterns, updated_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            user_identifier = excluded.user_identifier,
            preferences_json = excluded.preferences_json,
            learned_patterns = excluded.learned_patterns,
            updated_at = excluded.updated_at
    `).bind(
        profile.id,
        profile.userIdentifier,
        JSON.stringify(profile.preferences),
        JSON.stringify(profile.learnedPatterns),
        profile.updatedAt
    ).run();

    return true;
}

// 4. مسارات Hono Router (بوابة مفتوحة بالكامل للجلب والحفظ والتحليل)
export const personalizationRouter = new Hono<{ Bindings: { DB: D1Database; AI: Ai } }>();

// أ. جلب بروفايل المستخدم المباشر (فتح البوابة للجلب)
personalizationRouter.get('/:userIdentifier', async (c) => {
    try {
        const userIdentifier = c.req.param('userIdentifier');
        const profile = await getUserProfile(c.env.DB, userIdentifier);

        if (!profile) {
            return c.json({
                success: false,
                message: "User profile not found.",
                profile: null
            }, 404);
        }

        return c.json({
            success: true,
            profile: profile
        }, 200);
    } catch (error: any) {
        return c.json({ success: false, error: error.message || "Fetch Profile Error" }, 500);
    }
});

// ب. حفظ وتحديث تفضيلات المستخدم مع التحليل الذكي للأنماط
personalizationRouter.post('/save', async (c) => {
    try {
        let body: any = {};
        try {
            body = await c.req.json();
        } catch (e) {
            body = {};
        }

        const { id, userIdentifier, preferences, learnedPatterns } = body;
        const targetIdentifier = userIdentifier || "anonymous";

        // جلب الملف الحالي لدمج الأنماط إذا وجد
        const existingProfile = await getUserProfile(c.env.DB, targetIdentifier);
        let updatedPatterns = learnedPatterns || existingProfile?.learnedPatterns || [];

        // تحليل أنماط التفضيلات بالذكاء الاصطناعي خفيف السعر والسرعة إذا تم توفيره
        if (c.env.AI && preferences && Object.keys(preferences).length > 0) {
            try {
                const aiRes: any = await c.env.AI.run('@cf/meta/llama-3-8b-instruct', {
                    messages: [
                        { role: 'system', content: 'You are an enterprise UX behavioral engine. Extract 1 concise user preference pattern keyword based on their preference payload.' },
                        { role: 'user', content: JSON.stringify(preferences) }
                    ]
                });
                const detectedPattern = aiRes?.response || aiRes?.result || "";
                if (detectedPattern && !updatedPatterns.includes(detectedPattern.trim())) {
                    updatedPatterns.push(detectedPattern.trim());
                }
            } catch (aiErr) {
                console.warn("[AI_PATTERN_BYPASS]", aiErr);
            }
        }

        const profileId = id || existingProfile?.id || crypto.randomUUID();

        await saveUserProfile(c.env.DB, {
            id: profileId,
            userIdentifier: targetIdentifier,
            preferences: preferences || existingProfile?.preferences || {},
            learnedPatterns: updatedPatterns,
            updatedAt: new Date().toISOString()
        });

        return c.json({ 
            success: true, 
            message: "User profile updated and AI patterns synced.",
            profileId: profileId
        }, 200);
    } catch (error: any) {
        return c.json({ success: false, error: error.message || "Unknown Error" }, 500);
    }
});

