import { badRequest, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const patchSchema = z
  .object({
    name: z.string().min(1).optional(),
    category: z.string().nullable().optional(),
    quantity: z.number().nullable().optional(),
    unit: z.string().nullable().optional(),
    expiryDate: z.string().datetime().nullable().optional()
  })
  .refine((data) => Object.keys(data).length > 0, "at least one field is required");

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  if (!id) {
    return badRequest("item id is required");
  }

  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "invalid payload");
  }

  const updated = await prisma.inventoryItem.update({
    where: { id },
    data: {
      ...parsed.data,
      expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : parsed.data.expiryDate,
      updatedBy: "system"
    }
  });

  return ok(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  if (!id) {
    return badRequest("item id is required");
  }

  await prisma.inventoryItem.delete({ where: { id } });
  return ok({ id });
}
