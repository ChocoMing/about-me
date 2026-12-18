# ChocoMing 個人自我介紹與經歷作品集（v4）

保留既有 Astro 靜態架構、Markdown / JSON 自動分類掃描、`Navbar`、`CategorySidebar` 與 Cloudflare Pages 部署設定（`astro.config.mjs`：`https://me.chocoming.cc`、`base: '/'`），並整合以下更新：

## v4 更新重點
- **黑暗／白天雙模式切換**：預設黑暗模式（`<html data-theme="dark">`），右上角配置橘色切換按鈕，透過 `localStorage` 記憶偏好且首次載入不閃白屏，雙模式皆保留毛玻璃材質與低飽和環境光暈；列印履歷時自動切換為白底黑字並隱藏切換按鈕。
- **更新 `src/data/site.json`**：填入 `Hello, I'm YouCi Lai`、簡介、台南地點、技能與經歷等設定。
- **首頁垂直跑馬燈**：`我專注於` 後方的 `活動音控` / `現場視訊` / `線上直播` 採停留 2 秒後向上快速滾動切換並無縫循環，同時兼顧螢幕閱讀器、`prefers-reduced-motion` 與列印靜態文字回退。
- **橘色漸層視覺**：`YouCi Lai` 名字與跑馬燈滾動文字、底線套用適配深色與白天雙模式的橘色漸層。

## 如何覆蓋並 Push 更新

1. 解壓縮 `about-me-portfolio-v4.zip`。
2. 將解壓後的檔案覆蓋到本機專案資料夾。
   - **重要**：如果你自己已經改過分類、文章或上傳過封面圖片，請**保留**本機原本的 `content/`、`public/images/` 與 `src/data/categories.json`，覆蓋以下檔案即可：
     - `src/layouts/BaseLayout.astro`
     - `src/components/Navbar.astro`
     - `src/pages/index.astro`
     - `src/styles/global.css`
     - `src/data/site.json`（若本機還沒更新成新版簡介再覆蓋）
3. 在專案資料夾開啟 PowerShell 執行：

```powershell
git add .
git commit -m "Add dark/light theme, vertical marquee, and orange gradients"
git push
```

等約 1–2 分鐘，Cloudflare Pages 即會自動部署上線。
