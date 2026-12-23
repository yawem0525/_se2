# create-moemoe-ledger-cloudflare

用一個 `npx` 指令建立完整的萌萌小帳本（分帳記帳）專案。產生的專案使用 Hono、Cloudflare Workers 與 Cloudflare KV，適合課程作業、教學與展示。

## 建立專案

```bash
npx create-moemoe-ledger-cloudflare my-ledger
cd my-ledger
npm install
npm run dev
```

本機網站預設由 Wrangler 顯示實際網址，通常是 `http://127.0.0.1:8787`。

## 功能

- 記帳與分帳紀錄管理（新增、查詢與刪除，提供 `/api/expenses` API）
- 常用好友名單泡泡按鈕，支援新增與刪除好友
- 每筆分帳紀錄自動附帶時間戳記
- 整合 Cloudflare KV（`NOTES_KV`）持久化儲存，並加入錯誤處理避免連線異常時頁面崩潰

## 部署至 Cloudflare

```bash
npx wrangler login
npx wrangler kv namespace create NOTES_KV
npm run deploy
```

`npx wrangler kv namespace create NOTES_KV` 會建立正式的 KV 命名空間，請將終端機輸出的 `id` 填入新專案的 `wrangler.jsonc`（`kv_namespaces` 中的 `binding` 維持 `"NOTES_KV"`）。請勿把 `.wrangler`、`.dev.vars`、登入資訊或其他機密資料加入版本控制。

## 系統需求

- Node.js 18 以上
- npm
- Cloudflare 帳號（正式部署時需要）

## 示範網站

- <https://se2.48085328m.workers.dev>
