import { badRequest, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get("workspaceId");

  if (!workspaceId) {
    return badRequest("workspaceId is required");
  }

  const plan = await prisma.mealPlan.findFirst({
    where: { workspaceId },
    orderBy: { weekStartDate: "desc" },
    include: { items: true }
  });

  return ok(plan);
}
