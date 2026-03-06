import { DEMO_WORKSPACE_ID } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { ensureWorkspaceExists } from "@/server/services/workspace-service";

export default async function DashboardPage() {
  await ensureWorkspaceExists(DEMO_WORKSPACE_ID);

  const now = new Date();
  const threeDaysLater = new Date(now);
  threeDaysLater.setDate(now.getDate() + 3);

  const [inventoryTotal, expiringSoon, pendingGrocery, latestMealPlan] = await Promise.all([
    prisma.inventoryItem.count({ where: { workspaceId: DEMO_WORKSPACE_ID } }),
    prisma.inventoryItem.count({
      where: {
        workspaceId: DEMO_WORKSPACE_ID,
        expiryDate: {
          gte: now,
          lte: threeDaysLater
        }
      }
    }),
    prisma.groceryItem.count({ where: { workspaceId: DEMO_WORKSPACE_ID, purchased: false } }),
    prisma.mealPlan.findFirst({
      where: { workspaceId: DEMO_WORKSPACE_ID },
      orderBy: { weekStartDate: "desc" },
      include: { items: true }
    })
  ]);

  const cards = [
    { label: "庫存總數", value: String(inventoryTotal) },
    { label: "三天內到期", value: String(expiringSoon) },
    { label: "待購買", value: String(pendingGrocery) },
    { label: "本週菜單餐次", value: String(latestMealPlan?.items.length ?? 0) }
  ];

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-slate-600">快速掌握庫存、清單與本週菜單。</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold">{card.value}</p>
          </article>
        ))}
      </div>
      <div className="rounded-xl bg-white p-4 shadow-sm text-sm text-slate-600">
        目前為 MVP 串接階段，已完成買菜清單、庫存、食譜生成與缺料匯入流程。
      </div>
    </section>
  );
}
