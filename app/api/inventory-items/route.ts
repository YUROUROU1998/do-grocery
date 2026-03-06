import { badRequest, created, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { ensureWorkspaceExists } from "@/server/services/workspace-service";
import { z } from "zod";

const createSchema = z.object({
  workspaceId: z.string().min(1),
  name: z.string().min(1),
  category: z.string().optional(),
  quantity: z.number().optional(),
  unit: z.string().optional(),
  expiryDate: z.string().datetime().optional()
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get("workspaceId");

  if (!workspaceId) {
    return badRequest("workspaceId is required");
  }
  await ensureWorkspaceExists(workspaceId);

  const items = await prisma.inventoryItem.findMany({
    where: { workspaceId },
    orderBy: [{ expiryDate: "asc" }, { createdAt: "desc" }]
  });

  return ok(items);
}

export async function POST(request: Request) {
  const parsed = createSchema.safeParse(await request.json());

  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "invalid payload");
  }
  await ensureWorkspaceExists(parsed.data.workspaceId);

  const item = await prisma.inventoryItem.create({
    data: {
      workspaceId: parsed.data.workspaceId,
      name: parsed.data.name,
      category: parsed.data.category,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : null,
      createdBy: "system",
      updatedBy: "system"
    }
  });

  return created(item);
}
