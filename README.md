# Mvland

新版 Mvland 使用 Next.js、React、Tailwind CSS、Supabase 與 Netlify；舊 PHP 版本保留於 `legacy-php/`，只作為資料遷移參考。

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

在 `.env.local` 填入 Supabase 專案的 Project URL 與 Publishable Key。這兩個公開連線值可在 Supabase Dashboard 的 **Connect** 取得；不要把 service-role key 放進環境檔或 Netlify。

## Supabase

1. 建立一個新的 Free 專案。
2. 開啟 SQL Editor，執行 `supabase/migrations/202607250001_initial_schema.sql`。
3. 若已執行初始 schema，再執行 `supabase/migrations/202607250002_align_legacy_song_categories.sql`，讓分類與舊站的男歌手／女歌手／團體一致。
4. 在 Authentication 設定網站 URL 與 redirect URL：本機 `http://localhost:3000`，部署後再加入 Netlify 網址。
5. 將 URL 與 Publishable Key 設到本機 `.env.local` 及 Netlify 的 Environment variables。

Schema 已啟用 RLS：公開只能讀取已發布 MV；登入者只能寫自己的 profile、投稿、收藏、留言與檢舉。

### Legacy song import

舊歌曲資料保留在 `legacy-php/database/mvland.sql`。下列指令會只擷取歌曲公開內容，轉換舊 YouTube 嵌入碼；不會處理會員、Email、密碼、IP、留言作者或收藏者資料。

```bash
node scripts/extract-legacy-songs.mjs
```

會同步產生 SQL、JSON 資料與報告於 `supabase/.generated/`（不納入 Git）。因 Supabase SQL Editor 有查詢大小限制，初次匯入請使用 `scripts/import-legacy-songs.mjs` 搭配一個暫時、受控的 RPC；完成後必須立即撤銷並刪除該 RPC。匯入以 `legacy_id` upsert，因此可安全重跑；無法取得有效 YouTube ID 的歌曲會列在 `supabase/.generated/legacy-songs-report.json`，不會自動公開匯入。

## Netlify

1. 在 Netlify 選 **Add new project → Import an existing project**。
2. 選取 GitHub repo，production branch 設為 `feature/next_react`（確認後可改為 `main`）。
3. Build command 為 `npm run build`，publish directory 為 `.next`；專案內的 `netlify.toml` 已包含這些設定。
4. 在 Netlify 設定相同的兩個 `NEXT_PUBLIC_SUPABASE_*` 環境變數後 deploy。
