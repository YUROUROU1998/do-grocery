# Do Grocery - TECH_DESIGN

## 1. 文件資訊
- 版本：v0.1
- 日期：2026-03-07
- 對應產品文件：`PRD.md`
- 目標平台：Web（Desktop + Mobile RWD）

## 2. 技術目標
- 支援買菜清單、庫存、食譜生成、當周菜單、一鍵分享與多人共編。
- 維持簡單可擴展架構，優先快速上線 MVP。
- 確保資料一致性與基本安全性（認證、授權、審計欄位）。

## 3. 系統架構
- 前端：Next.js (App Router) + TypeScript + Tailwind CSS
- 後端：Next.js Route Handlers（BFF）
- 資料庫：PostgreSQL
- ORM：Prisma
- 認證：NextAuth（Google + Email）
- 即時同步（共編）：Pusher / Supabase Realtime（二選一）
- 食譜生成：LLM API（OpenAI 或相容服務）
- 部署：Vercel（Web）+ Neon/Supabase（Postgres）

## 4. 模組切分
- `auth`：登入、Session、權限
- `grocery`：買菜清單 CRUD、批次勾選
- `inventory`：庫存 CRUD、到期查詢
- `recipe`：生成、詳情、缺料比對
- `meal-plan`：一鍵生成當周菜單、單日重抽
- `sharing`：分享連結、權限控制、撤銷
- `workspace`：成員邀請、共編、審計資訊

## 5. 資料模型（MVP）

### 5.1 users
- id (pk)
- email (unique)
- name
- avatar_url
- created_at
- updated_at

### 5.2 workspaces
- id (pk)
- owner_user_id (fk users.id)
- name
- created_at
- updated_at

### 5.3 workspace_members
- id (pk)
- workspace_id (fk workspaces.id)
- user_id (fk users.id)
- role (`owner` | `editor` | `viewer`)
- invited_at
- joined_at (nullable)

### 5.4 grocery_items
- id (pk)
- workspace_id (fk workspaces.id)
- name
- category
- quantity
- unit
- note
- purchased (boolean)
- created_by
- updated_by
- created_at
- updated_at

### 5.5 inventory_items
- id (pk)
- workspace_id (fk workspaces.id)
- name
- category
- quantity
- unit
- expiry_date (nullable)
- created_by
- updated_by
- created_at
- updated_at

### 5.6 recipes
- id (pk)
- title
- cook_time_min
- difficulty
- cuisine_type
- ingredients (jsonb)
- steps (jsonb)
- source (`ai` | `manual`)
- created_at

### 5.7 meal_plans
- id (pk)
- workspace_id (fk workspaces.id)
- week_start_date
- created_by
- created_at

### 5.8 meal_plan_items
- id (pk)
- meal_plan_id (fk meal_plans.id)
- date
- meal_type (`lunch` | `dinner`)
- recipe_id (fk recipes.id)
- generated (boolean)

### 5.9 share_links
- id (pk)
- workspace_id (fk workspaces.id)
- resource_type (`grocery` | `inventory` | `meal_plan`)
- resource_id
- permission (`viewer` | `editor`)
- token (unique)
- revoked_at (nullable)
- expires_at (nullable)
- created_by
- created_at

## 6. API 設計（草案）

### 6.1 Auth
- `POST /api/auth/signin`
- `POST /api/auth/signout`
- `GET /api/auth/session`

### 6.2 Grocery
- `GET /api/grocery-items?workspaceId=`
- `POST /api/grocery-items`
- `PATCH /api/grocery-items/:id`
- `DELETE /api/grocery-items/:id`
- `POST /api/grocery-items/bulk-update`

### 6.3 Inventory
- `GET /api/inventory-items?workspaceId=`
- `POST /api/inventory-items`
- `PATCH /api/inventory-items/:id`
- `DELETE /api/inventory-items/:id`

### 6.4 Recipe
- `POST /api/recipes/generate`
- `GET /api/recipes/:id`
- `POST /api/recipes/:id/add-missing-to-grocery`

### 6.5 Meal Plan
- `POST /api/meal-plans/generate-week`
- `PATCH /api/meal-plans/:id/regenerate-day`
- `GET /api/meal-plans/current?workspaceId=`

### 6.6 Sharing & Collaboration
- `POST /api/share-links`
- `PATCH /api/share-links/:id/revoke`
- `POST /api/workspaces/:id/invite`
- `GET /api/workspaces/:id/members`
- `PATCH /api/workspaces/:id/members/:memberId`

## 7. 權限設計
- owner：全部可讀寫、管理成員與分享設定。
- editor：可編輯清單/庫存/菜單，可建立分享連結，不可移除 owner。
- viewer：僅讀取，不可新增/修改/刪除。

權限檢查順序：
1. 驗證登入態（session/token）
2. 驗證 workspace 成員身份
3. 驗證角色是否允許當前操作
4. 記錄審計欄位（updated_by）

## 8. 食譜與菜單生成邏輯
- 食譜生成輸入：庫存食材、偏好、禁忌、可用時間。
- 評分策略：
  - 食材覆蓋率（越高越優先）
  - 快過期食材加權
  - 烹調時間符合使用者限制
- 當周菜單生成：
  - 生成 7 天 x（午餐/晚餐）
  - 避免同主菜連續重複
  - 輸出缺料清單並可一鍵匯入買菜清單

## 9. 即時共編策略
- 事件類型：`ITEM_ADDED`, `ITEM_UPDATED`, `ITEM_REMOVED`, `PLAN_REGENERATED`
- 前端採 optimistic UI；失敗時回滾並 toast 提示。
- 後端以 `updated_at` + `updated_by` 作為最後寫入顯示。

## 10. 非功能設計
- 效能：
  - 首頁 TTFB < 800ms
  - 首屏可互動 < 2.5s
- 可觀測性：
  - API error logging
  - 生成失敗率監控
- 安全：
  - 所有變更型 API 驗證 CSRF/session
  - 分享 token 使用高熵隨機字串

## 11. 測試策略
- Unit tests：生成規則、權限判斷、資料轉換。
- Integration tests：主要 API（grocery/inventory/meal-plan/share）。
- E2E tests：
  - 新增食材 -> 生成食譜 -> 加缺料到清單
  - 一鍵生成當周菜單 -> 分享 -> 成員共編

## 12. 開發里程碑
- Sprint 1：專案初始化、Auth、Workspace、Grocery
- Sprint 2：Inventory、Recipe 生成、Recipe 詳情
- Sprint 3：Meal Plan 一鍵生成、Share Links
- Sprint 4：共編即時同步、測試補齊、部署上線

## 13. 待確認事項
- 食譜生成供應商與成本上限。
- 分享連結是否允許匿名檢視。
- 是否需要離線模式（PWA）。
