# 個人自我介紹與經歷作品集網站（Astro 純靜態版）

這個專案已預先設定好對應 `https://github.com/ChocoMing/about-me.git`（GitHub Pages 預設網址：`https://chocoming.github.io/about-me/`），不需自建資料庫或登入後台，日常只需新增／修改／刪除 Markdown 與圖片並 push 到 Git 就會自動更新。

## 一、上傳到 GitHub（第一次部署）

1. 先把這個壓縮檔解壓縮到電腦（例如桌面），會得到 `about-me-portfolio` 資料夾。
2. 打開該資料夾，在上方路徑列輸入 `powershell` 按 Enter（開啟終端機）。
3. 依序貼上以下指令（需先安裝 Git）：

```powershell
git init
git add .
git commit -m "Initial portfolio site"
git branch -M main
git remote add origin https://github.com/ChocoMing/about-me.git
git push -u origin main
```

4. 回到 GitHub 儲存庫 `https://github.com/ChocoMing/about-me`：
   - 點上方 **Settings** → 左側 **Pages**。
   - **Build and deployment → Source** 改選 **GitHub Actions**。
5. 點上方 **Actions** 分頁 → 左側選 **Deploy to GitHub Pages** → 右側點 **Run workflow** → 選 `main` 再按執行。
6. 等變成綠色打勾 ✓，打開 `https://chocoming.github.io/about-me/` 就完成了！

*(說明：`.github/workflows/deploy.yml` 已預設 `SITE_URL=https://chocoming.github.io`、`BASE_PATH=/about-me`，並且會自動判斷有無 `package-lock.json` 來決定用 `npm ci` 或 `npm install`，所以直接推上去就能自動建置。)*

## 二、未來要改內容改哪裡？

- **基本資料、自介、技能、聯絡方式**：編輯 `src/data/site.json`。
- **分類中文名稱與排序**：編輯 `src/data/categories.json`（沒寫的資料夾會自動顯示資料夾名稱）。
- **新增／修改經歷文章**：在 `content/experiences/` 底下新增資料夾與 `.md` 檔案。
- **封面圖與社群縮圖**：替換 `public/images/covers/` 內的圖片與 `public/images/og-default.jpg`。
- **自備 PDF 簡歷**：放進 `public/resume.pdf`，並把 `src/data/site.json` 的 `"resumePdf"` 改成 `"/resume.pdf"`。

改完後在資料夾開終端機執行這三行就會自動更新網站：

```powershell
git add .
git commit -m "更新內容"
git push
```

## 三、本機預覽（選做，需安裝 Node.js）

```powershell
npm install
npm run dev
```

瀏覽器打開終端機顯示的網址（例如 `http://localhost:4321/about-me/`）即可預覽。

## 四、改用 Cloudflare Pages 或綁定自訂網域

- **Cloudflare Pages**：連結 GitHub `about-me` 儲存庫 → **Build command** 填 `npm run build` → **Output directory** 填 `dist` → 新增環境變數 `SITE_URL`（正式網址）與 `BASE_PATH`（填 `/`）。
- **GitHub Pages 綁自訂網域**：在 **Settings → Pages → Custom domain** 填入網域並勾選 Enforce HTTPS，同時到 **Settings → Secrets and variables → Actions → Variables** 新增 `SITE_URL=https://你的網域` 與 `BASE_PATH=/`，重新執行 workflow。

## 公開資訊提醒

若 GitHub 儲存庫設為 Public，所有人都能看到檔案與歷史紀錄；請勿放入真實住址、手機號碼、證件或其他私密資訊。
