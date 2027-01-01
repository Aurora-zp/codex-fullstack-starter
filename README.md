# Codex 全栈工作流 Starter

这是用来验证「Codex → GitHub → GitHub Pages 自动部署」链路的最小项目。

## 目录

- `index.html`：最小可部署页面
- `README.md`：项目说明

## 本地预览

直接双击 `index.html` 即可。

## 线上地址

https://aurora-zp.github.io/codex-fullstack-starter/

## 工作流

1. 在 VS Code 里用 Codex 修改代码
2. Git 提交并推送到 GitHub
3. GitHub Pages 在推送后自动重新发布
4. 后续可接入 Supabase（数据库 + Edge Functions）与硅基流动（AI API）

## 当前进度

- [x] 本地 Codex + VS Code
- [x] GitHub 仓库
- [x] GitHub Pages 自动部署（Vercel 账号被风控，改用 GitHub Pages + Supabase Edge Functions 替代）
- [ ] Supabase
- [ ] 硅基流动 API
- [ ] 手机端远程控制
