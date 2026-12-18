# ChocoMing 個人自我介紹與經歷作品集（v3 Apple 透明玻璃風）

保留既有 Astro 靜態架構、Markdown / JSON 自動分類掃描、`Navbar`、`CategorySidebar` 與 Cloudflare Pages 部署設定（`astro.config.mjs` 已對應 `https://me.chocoming.cc` 與 `base: '/'`），僅更新整體視覺風格與首頁全分類捲動排版。

## 本次更新重點
- 基底 `#F5F5F7`、文字 `#1D1D1F` / `#6E6E73`，搭配 3 團低飽和柔和環境光暈（淺藍、暖米白、銀灰）。
- 玻璃材質（`backdrop-filter: blur(20px) saturate(180%)`）僅套用於：導覽列與下拉選單、浮動篩選列／分類側邊欄、精選卡片、手機漢堡抽屜面板。
- 首頁改版：保留 Hero 後，新增黏著式主分類快速跳轉浮動列（含 scroll-spy），接著依 `getCategoryTree()` 順序渲染每個主分類獨立區塊（大標題、子分類標籤、`查看全部 →`、2–4 張統一 `16:10` 比例卡片），文末附極簡技能摘要。
- 已移除不必要的 `.github/` 檔案（若使用 Cloudflare Pages 部署，可避免 GitHub Actions 額外觸發失敗紅叉）。

## 如何安全覆蓋並 Push 更新

1. 解壓縮 `about-me-portfolio-v3.zip`。
2. 將解壓後的檔案覆蓋到你本機專案資料夾（若你已經改過 `src/data/site.json` 或新增自己的 `.md` / 圖片，請保留你自己的 `content/`、`src/data/`、`public/images/`，只覆蓋 `src/styles/`、`src/components/`、`src/layouts/`、`src/pages/`、`astro.config.mjs`）。
3. 在專案資料夾開 PowerShell 執行：

```powershell
git pull
git add .
git commit -m "Update Apple glass style and homepage category sections"
git push
```

等 1–2 分鐘，Cloudflare Pages 會自動部署完成。
