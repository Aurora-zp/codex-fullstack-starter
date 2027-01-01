// Supabase Edge Function: ai
// Receives { prompt } from the frontend, forwards it to Google Gemini
// (free tier, native generateContent API), and returns { reply }.
// Secrets (configure with `supabase secrets set`):
//   GEMINI_API_KEY        - required, from https://aistudio.google.com/api-keys
//   GEMINI_MODEL          - optional, defaults to gemini-3.5-flash-lite
//   GEMINI_FALLBACK_MODEL - optional, defaults to gemini-3.1-flash-lite
//   GEMINI_BASE_URL       - optional, defaults to https://generativelanguage.googleapis.com/v1beta

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RETRYABLE = new Set([404, 429, 500, 502, 503, 504]);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}

type GeminiResult = { ok: boolean; status: number; data: any; networkError?: string };

async function callGemini(
  baseUrl: string,
  model: string,
  apiKey: string,
  prompt: string,
): Promise<GeminiResult> {
  try {
    const upstream = await fetch(`${baseUrl}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "你是一个简洁、友好的中文 AI 助手。回答控制在 300 字以内，除非用户要求更详细。" }],
        },
        contents: [
          { role: "user", parts: [{ text: prompt.trim().slice(0, 2000) }] },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }),
      signal: AbortSignal.timeout(45000),
    });

    let data: any = null;
    try {
      data = await upstream.json();
    } catch {
      data = null;
    }
    return { ok: upstream.ok, status: upstream.status, data };
  } catch (e) {
    const name = e instanceof Error ? e.name : "";
    const message = e instanceof Error ? e.message : String(e);
    return { ok: false, status: name === "TimeoutError" || name === "AbortError" ? 504 : 502, data: null, networkError: message };
  }
}

function extractReply(data: any): { reply: string; reason?: string } {
  const candidate = data?.candidates?.[0];
  const reply = (candidate?.content?.parts ?? [])
    .filter((p: any) => typeof p?.text === "string" && !p?.thought)
    .map((p: any) => p.text)
    .join("")
    .trim();
  if (reply) return { reply };
  const reason = candidate?.finishReason ?? data?.promptFeedback?.blockReason ?? "EMPTY_RESPONSE";
  return { reply: "", reason };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const { prompt } = await req.json();
    if (typeof prompt !== "string" || !prompt.trim()) {
      return json({ error: "prompt 不能为空" }, 400);
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return json(
        { error: "GEMINI_API_KEY 尚未配置。请先在 Supabase 项目里设置这个 Secret。" },
        503,
      );
    }
    const primary = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";
    const fallback = Deno.env.get("GEMINI_FALLBACK_MODEL") ?? "gemini-3.1-flash-lite";
    const baseUrl = (Deno.env.get("GEMINI_BASE_URL") ?? "https://generativelanguage.googleapis.com/v1beta")
      .replace(/\/+$/, "");

    const models = [...new Set([primary, fallback].filter(Boolean))];
    let last: { model: string; result: GeminiResult } | null = null;

    for (const model of models) {
      const result = await callGemini(baseUrl, model, apiKey, prompt);
      last = { model, result };

      if (result.ok) {
        const { reply, reason } = extractReply(result.data);
        if (!reply) {
          // 安全拦截或空回复：换模型通常也没用，直接返回原因
          return json({ error: `Gemini 没有返回文本（${reason}）`, model, finishReason: reason }, 502);
        }
        return json({ reply, model, usage: result.data?.usageMetadata ?? null });
      }

      // 仅对临时性错误（高负载 503、限流 429、模型下线 404 等）切换到下一个模型
      if (!RETRYABLE.has(result.status)) break;
    }

    if (last) {
      const detail = last.result.data?.error?.message ?? last.result.networkError ?? "（Gemini 未返回错误详情）";
      return json({ error: "Gemini API 调用失败", model: last.model, status: last.result.status, detail }, 502);
    }
    return json({ error: "没有可用的 Gemini 模型" }, 502);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return json({ error: "请求处理失败", detail: message }, 500);
  }
});
