import { badRequest, ok } from "@/lib/http";
import { addRecipeMissingIngredientsToGrocery } from "@/server/services/recipe-service";
import { z } from "zod";

const schema = z.object({
  workspaceId: z.string().min(1)
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;

  if (!id) {
    return badRequest("recipe id is required");
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return badRequest("workspaceId is required");
  }

  try {
    const result = await addRecipeMissingIngredientsToGrocery({
      recipeId: id,
      workspaceId: parsed.data.workspaceId
    });

    return ok(result);
  } catch (error) {
    if (error instanceof Error && error.message === "recipe not found") {
      return badRequest("recipe not found");
    }
    throw error;
  }
}
