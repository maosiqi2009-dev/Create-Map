# CREATE 产线图谱

## 本地打开

直接打开 `output/create-lines.html`。这是包含界面、数据和图标的独立静态网页。

## 发布为网站并自动更新

仓库推送到 GitHub 的 `main` 分支后，GitHub Actions 会运行 `src/build.py`，并把生成的单页发布到 GitHub Pages。首次发布前，在仓库 **Settings → Pages → Build and deployment** 中将来源设为 **GitHub Actions**。每次推送到 `main` 后网站自动更新。

发布文件为 `output/create-lines.html`，工作流会将其作为网站首页。项目无需 Node.js 或其他运行时服务。
