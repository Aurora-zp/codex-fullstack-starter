# Codex 全栈工作流 Starter

用来验证「Codex → GitHub → GitHub Pages 自动部署 → Supabase（数据库 + Edge Function）→ 硅基流动 AI」链路的最小全栈项目。

## 线上地址

https://aurora-zp.github.io/codex-fullstack-starter/

## 项目结构

- `index.html`：静态前端页面（留言板 + AI 对话）
- `supabase/migrations/20270101000000_create_notes.sql`：`notes` 表、RLS 策略与授权
- `supabase/functions/ai/index.ts`：调用硅基流动的 Edge Function
- `.env.local`：本地密钥文件（已被 `.gitignore` 忽略，不要提交）

## 已验证的链路

1. 在 VS Code 里用 Codex 修改代码
2. Git 提交并推送到 GitHub
3. GitHub Pages 在推送后自动重新发布
4. Supabase 项目 `codex-fullstack-starter` 已创建（区域 East US (North Virginia)）
   - 数据表 `public.notes`：通过 REST API 读取 / 写入成功
   - RLS 已启用：匿名角色只允许 `select` 和 `insert`
5. Supabase Edge Function `ai` 已部署（`verify_jwt = false`，允许前端直接调用）

## 配置硅基流动 API（待完成）

1. 注册 / 登录 https://cloud.siliconflow.cn/ 并创建 API Key
2. 在 Supabase 项目里设置 Edge Function Secret：

```bash
supabase secrets set SILICONFLOW_API_KEY=你的Key --project-ref dusaumrlypcnogyquaho
# 可选：默认模型为 Qwen/Qwen2.5-7B-Instruct
supabase secrets set SILICONFLOW_MODEL=Qwen/Qwen2.5-7B-Instruct --project-ref dusaumrlypcnogyquaho
```

或者在 Supabase Dashboard → Project Settings → Edge Functions → Secrets 中手动添加 `SILICONFLOW_API_KEY`。

配置后刷新线上页面，在「AI 对话」里提问即可看到硅基流动返回的回复。

## 当前进度

- [x] 本地 Codex + VS Code
- [x] GitHub 仓库
- [x] GitHub Pages 自动部署（Vercel 账号被风控，改用 GitHub Pages + Supabase）
- [x] Supabase（数据库 + Edge Function）
- [ ] 硅基流动 API Key
- [ ] 手机端远程控制
