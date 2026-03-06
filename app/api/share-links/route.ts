import { badRequest, created } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "node:crypto";
import { z } from "zod";

const schema = z.object({
  workspaceId: z.string().min(1),
  resourceType: z.enum(["grocery", "inventory", "meal_plan"]),
  resourceId: z.string().min(1),
  permission: z.enum(["viewer", "editor"])
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());

  if (!parsed.success) {
    return badRequest("invalid share payload");
  }

  const shareLink = await prisma.shareLink.create({
    data: {
      workspaceId: parsed.data.workspaceId,
      resourceType: parsed.data.resourceType,
      resourceId: parsed.data.resourceId,
      permission: parsed.data.permission,
      token: randomUUID(),
      createdBy: "system"
    }
  });

  return created(shareLink);
}
