# Codex 全栈工作流 Starter

用来验证「Codex → GitHub → GitHub Pages 自动部署 → Supabase（数据库 + Edge Function）→ 硅基流动 AI」链路的最小全栈项目。

## 线上地址

https://aurora-zp.github.io/codex-fullstack-starter/

## 项目结构

- `index.html`：静态前端页面（云端留言板 + AI 对话）
- `supabase/migrations/20270101000000_create_notes.sql`：`notes` 表、RLS 策略与授权
- `supabase/functions/ai/index.ts`：调用硅基流动的 Edge Function
- `.env.local`：本地密钥文件（已被 `.gitignore` 忽略，不要提交）

## 已验证的链路

1. 在 VS Code 里用 Codex 修改代码
2. Git 提交并推送到 GitHub
3. GitHub Pages 在推送后自动重新发布
4. Supabase 项目 `codex-fullstack-starter` 已创建（区域 East US (North Virginia)）
   - 数据表 `public.notes`：通过 REST API 读取 / 写入成功，线上页面能显示数据库记录
   - RLS 已启用：匿名角色只允许 `select` 和 `insert`
5. Supabase Edge Function `ai` 已部署（`verify_jwt = false`，允许前端直接调用）
   - 已配置 Secret：`SILICONFLOW_API_KEY`、`SILICONFLOW_MODEL=Qwen/Qwen2.5-7B-Instruct`、`SILICONFLOW_BASE_URL=https://api.siliconflow.com/v1`

## 当前阻塞：硅基流动余额

- 本机网络无法访问国内站 `cloud.siliconflow.cn`（SSL 连接被关闭），因此改用国际站 `https://cloud.siliconflow.com/`，已通过 GitHub 登录并创建 API Key。
- 该国际站账户余额为 0（首次调用后变为微负），再次调用返回 HTTP 402：`Sorry, your account balance is insufficient`。
- 解决方式任选其一：
  1. 在 https://cloud.siliconflow.com/me/expensebill 充值（少量即可，小模型单价很低），然后刷新线上页面的「AI 对话」；
  2. 改用其它免费 AI API（如 OpenRouter 免费模型 / Gemini 免费层），需要把 `supabase/functions/ai/index.ts` 的上游地址、密钥和模型名换掉。

## 手动更新 Secret 的命令

```bash
supabase secrets set SILICONFLOW_API_KEY=你的Key SILICONFLOW_MODEL=Qwen/Qwen2.5-7B-Instruct SILICONFLOW_BASE_URL=https://api.siliconflow.com/v1 --project-ref dusaumrlypcnogyquaho --yes
supabase functions deploy ai --remote=dusaumrlypcnogyquaho --no-verify-jwt --use-api --yes
```

## 当前进度

- [x] 本地 Codex + VS Code
- [x] GitHub 仓库
- [x] GitHub Pages 自动部署（Vercel 账号被风控，改用 GitHub Pages + Supabase）
- [x] Supabase（数据库 + Edge Function，前端已连通）
- [ ] 硅基流动 API（密钥已配置，账户余额不足，等待充值或换免费 API）
- [ ] 手机端远程控制
