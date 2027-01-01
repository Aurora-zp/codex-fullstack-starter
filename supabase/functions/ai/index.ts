// Supabase Edge Function: ai
// Receives { prompt } from the frontend, forwards it to SiliconFlow's
// OpenAI-compatible chat completions endpoint, and returns { reply }.
// Secrets (configure with `supabase secrets set`):
//   SILICONFLOW_API_KEY  - required
//   SILICONFLOW_MODEL    - optional, defaults to Qwen/Qwen2.5-7B-Instruct
//   SILICONFLOW_BASE_URL - optional, defaults to https://api.siliconflow.com/v1 (international)

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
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

    const apiKey = Deno.env.get("SILICONFLOW_API_KEY");
    if (!apiKey) {
      return json(
        { error: "SILICONFLOW_API_KEY 尚未配置。请先在 Supabase 项目里设置这个 Secret。" },
        503,
      );
    }
    const model = Deno.env.get("SILICONFLOW_MODEL") ?? "Qwen/Qwen2.5-7B-Instruct";
    const baseUrl = (Deno.env.get("SILICONFLOW_BASE_URL") ?? "https://api.siliconflow.com/v1").replace(/\/+$/, "");

    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "你是一个简洁、友好的中文 AI 助手。" },
          { role: "user", content: prompt.trim().slice(0, 2000) },
        ],
        temperature: 0.7,
        max_tokens: 512,
      }),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return json({ error: "硅基流动 API 调用失败", status: upstream.status, detail: data }, 502);
    }

    const reply = data?.choices?.[0]?.message?.content ?? "";
    return json({ reply, model, usage: data?.usage ?? null });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return json({ error: "请求处理失败", detail: message }, 500);
  }
});
