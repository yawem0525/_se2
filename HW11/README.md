# 🐾 萌萌小帳本 (Cute Edge Expense Tracker)

> 基於 **Cloudflare Workers** + **Hono** + **Workers KV** 的可愛風格朋友分帳 Web 應用

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![Hono](https://img.shields.io/badge/Framework-Hono-E36002?logo=hono&logoColor=white)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Style-Tailwind_CSS-38B2AC?logo=tailwind-css&logoColor=white)

## 🌐 線上預覽 (Live Demo)

* **正式網址**：[https://se2.48085328m.workers.dev](https://se2.48085328m.workers.dev)
* **專案目錄**：`yawem0525/_se2/HW9`

---

## ✨ 功能特色 (Features)

1. **馬卡龍粉嫩介面**：
   * 採用柔和粉嫩色系與圓角卡片設計，搭配日系圓體字型（`Zen Maru Gothic`）。
   * 完整支援手機與電腦響應式瀏覽（RWD），可加入手機主畫面當作 App 使用。
2. **泡泡膠囊按鈕（免打字快速操作）**：
   * **誰先墊錢**：單選泡泡按鈕，選中時顯示皇冠圖示（`👑`）。
   * **分攤成員**：多選泡泡按鈕，支援一鍵「全選 / 取消全選」。
3. **動態管理常用好友名單**：
   * 可隨時輸入新朋友名字新增（支援 `Enter` 鍵快速送出）。
   * 每個好友標籤附帶 `✕` 按鈕，可隨時安全移除，並透過 `localStorage` 自動記憶於瀏覽器。
4. **即時分攤結算與時間紀錄**：
   * 自動記錄每筆消費建立時間，並計算每人平均分攤金額：

     $$
     \text{PerPerson} = \frac{\text{Amount}}{\text{MemberCount}}
     $$

   * 即時顯示每位成員的「應收回（💰）」、「應拿出（💸）」或「已結清（✨）」狀態。
5. **Cloudflare KV 永久儲存**：
   * 透過 Workers KV 持久化保存分帳紀錄，重新整理或跨裝置開啟資料依然保留。
   * 內建 `try...catch` 容錯與記憶體備案（Fallback）機制，避免服務中斷。

---

## 🛠️ 技術堆疊 (Tech Stack)

| 層級 | 技術 | 說明 |
| :--- | :--- | :--- |
| **運算平台** | Cloudflare Workers | 全球分散式邊緣運算，低延遲、免伺服器維運 |
| **資料庫** | Cloudflare Workers KV | 邊緣鍵值儲存，存放所有分帳 JSON 資料 |
| **後端框架** | Hono (TypeScript) | 輕量高速的邊緣 Web 框架 |
| **前端設計** | HTML5 + Tailwind CSS (CDN) | 免打包即時渲染，響應式行動裝置友善 |
| **CI/CD** | GitHub + Cloudflare Integration | 推送程式碼至 GitHub 即自動觸發部署 |

---

## 📂 目錄結構 (Project Structure)

```text
HW9/
├── package.json       # 專案依賴設定 (Hono, Wrangler, Workers Types)
├── tsconfig.json      # TypeScript 編譯設定
├── wrangler.jsonc     # Cloudflare Workers 與 KV 綁定設定檔
└── src/
    └── index.ts       # 核心程式：SSR 前端頁面與 RESTful API
```

---

## 🔌 API 端點說明 (API Endpoints)

| 方法 | 路徑 | 說明 |
| :--- | :--- | :--- |
| `GET` | `/` | 回傳並渲染前端分帳系統頁面 (SSR) |
| `GET` | `/api/expenses` | 取得所有歷史分帳紀錄 |
| `POST` | `/api/expenses` | 新增一筆分帳紀錄並寫入 KV |
| `DELETE` | `/api/expenses/:id` | 刪除指定 ID 的分帳紀錄 |

---

## 🚀 部署方式 (Deployment)

1. **建立 KV 命名空間**：
   * 於 Cloudflare 控制台前往 **Storage & Databases** ➔ **KV**，建立命名空間 `NOTES_STORE` 並取得 Namespace ID。
2. **設定 `wrangler.jsonc`**：
   ```jsonc
   {
     "$schema": "node_modules/wrangler/config-schema.json",
     "name": "se2",
     "main": "src/index.ts",
     "compatibility_date": "2026-01-01",
     "kv_namespaces": [
       {
         "binding": "NOTES_KV",
         "id": "93e7565e21244dfbb53a0a570a7c8e9b"
       }
     ]
   }
   ```
3. **連動 GitHub 自動部署**：
   * 在 Cloudflare Workers & Pages 連結 GitHub 倉庫，將 **Root directory** 設為 `/HW9`。
   * 每次 `Commit` 變更後，Cloudflare 會自動執行 `npx wrangler deploy` 完成上線。

---

## 🐛 開發與除錯紀錄 (Troubleshooting)

* **KV ID 格式錯誤 (`code: 10042`)**：
  * 原因：`wrangler.jsonc` 中的 `id` 欄位誤包含 `< >` 角括號。
  * 解決：移除角括號，改為純 32 字元字串 ID。
* **字串樣板未閉合 (`Unterminated string literal`)**：
  * 原因：貼上程式碼時末端被截斷，且前端內嵌事件使用巢狀反引號導致編譯器誤判。
  * 解決：完整貼入結尾 `export default app;`，並將前端按鈕事件改為索引數字（Index）傳遞，徹底消除引號衝突。
* **前端腳本中斷導致好友泡泡消失**：
  * 原因：動態產生的 HTML 屬性內含轉義單引號引發瀏覽器 `SyntaxError`。
  * 解決：重構渲染邏輯，改用 `selectPayer(index)`、`toggleMember(index)` 等無引號寫法，確保畫面正常渲染。

---

## 🔮 未來擴充方向 (Future Work)

* 加上「一鍵複製結算明細」按鈕，方便直接貼到 LINE 群組。
* 整合常用好友名單至 Cloudflare KV，實現跨裝置同步常用好友。
