# Codex 全栈工作流 Starter

用来验证「Codex → GitHub → GitHub Pages 自动部署 → Supabase（数据库 + Edge Function）→ Google Gemini 免费层」链路的最小全栈项目。

## 线上地址

https://aurora-zp.github.io/codex-fullstack-starter/

## 项目结构

- `index.html`：静态前端页面（云端留言板 + AI 对话，v2.1）
- `supabase/migrations/20270101000000_create_notes.sql`：`notes` 表、RLS 策略与授权
- `supabase/functions/ai/index.ts`：调用 Google Gemini 原生 `generateContent` 接口的 Edge Function
- `.env.local`：本地密钥文件（已被 `.gitignore` 忽略，不要提交）

## 已验证的链路

1. 在 VS Code 里用 Codex 修改代码
2. Git 提交并推送到 GitHub
3. GitHub Pages 在推送后自动重新发布
4. Supabase 项目 `codex-fullstack-starter` 已创建（区域 East US (North Virginia)）
   - 数据表 `public.notes`：通过 REST API 读取 / 写入成功，线上页面能显示数据库记录
   - RLS 已启用：匿名角色只允许 `select` 和 `insert`
5. Supabase Edge Function `ai` 已部署（`verify_jwt = false`，允许前端直接调用）
   - 已配置 Secret：`GEMINI_API_KEY`（Google AI Studio 默认项目生成的免费层 API Key）、`GEMINI_MODEL=gemini-3.5-flash-lite`
   - 函数优先调用 `GEMINI_MODEL`；遇到高负载 503 / 限流 429 / 模型下线 404 等临时错误时自动回退到 `GEMINI_FALLBACK_MODEL`（默认 `gemini-3.1-flash-lite`）
   - 端到端测试通过：POST `https://dusaumrlypcnogyquaho.supabase.co/functions/v1/ai` 返回 HTTP 200，`model` 为 `gemini-3.5-flash-lite`，回复文本正常

## AI 层方案（已从硅基流动切换为 Gemini 免费层）

- 硅基流动：国内站本机不可访问；国际站账户余额为 0，调用返回 HTTP 402，未充值，已弃用（旧 Secret 保留但函数不再读取）。
- OpenRouter：本机网络禁止注册（Sign-ups from this network aren't allowed），未采用。
- Google Gemini：通过 Google AI Studio 免费层创建默认 API Key，原生 REST 接口：
  `POST https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent`（请求头 `x-goog-api-key`）。
- 可用模型说明：`gemini-2.5-flash` / `gemini-2.5-flash-lite` 对新用户已下线；当前使用 `gemini-3.5-flash-lite`（默认）与 `gemini-3.1-flash-lite`（回退）。
- 免费层注意：有速率与配额限制；Google 说明免费层的提示和回答可能被审核并用于改进其模型，因此不要向 AI 对话输入密码、密钥、个人隐私等敏感信息。

## 手动更新 Secret 与部署的命令

```bash
supabase secrets set GEMINI_API_KEY=你的Key GEMINI_MODEL=gemini-3.5-flash-lite --project-ref dusaumrlypcnogyquaho --yes
supabase functions deploy ai --remote=dusaumrlypcnogyquaho --no-verify-jwt --use-api --yes
```

## 当前进度

- [x] 本地 Codex + VS Code
- [x] GitHub 仓库
- [x] GitHub Pages 自动部署（Vercel 账号被风控，改用 GitHub Pages + Supabase）
- [x] Supabase（数据库 + Edge Function，前端已连通）
- [x] AI 对话（Google Gemini 免费层，端到端 HTTP 200）
- [ ] 手机端远程控制
