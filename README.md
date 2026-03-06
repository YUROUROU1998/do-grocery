# Do Grocery

Do Grocery 是一個買菜紀錄、食材管理、食譜生成與當周菜單協作的 Web App。

## 技術棧
- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + PostgreSQL
- NextAuth（規劃中）

## 快速開始
1. 安裝依賴
```bash
npm install
```
2. 複製環境變數
```bash
cp .env.example .env
```
3. 產生 Prisma Client
```bash
npm run prisma:generate
```
4. 建立資料表
```bash
npm run prisma:migrate -- --name init
```
5. 啟動開發
```bash
npm run dev
```

## 目前初始化範圍
- PRD/TECH_DESIGN 對齊的資料模型（`prisma/schema.prisma`）
- MVP 路由骨架（`app/dashboard`, `app/grocery-list`, `app/inventory`, `app/recipes`, `app/settings`）
- API 骨架（grocery/inventory/recipes/meal-plans/share/workspace members）
- 共用工具（HTTP 回應、Prisma client、基礎權限 helper）

## 後續優先項
- 接入 NextAuth + workspace 授權檢查
- 完成 meal-plan/recipe 生成策略
- 新增整合測試與 E2E
