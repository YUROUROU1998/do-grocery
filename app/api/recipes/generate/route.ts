import { badRequest, ok } from "@/lib/http";
import { generateRecipesFromInventory } from "@/server/services/recipe-service";
import { z } from "zod";

const schema = z.object({
  workspaceId: z.string().min(1)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());

  if (!parsed.success) {
    return badRequest("workspaceId is required");
  }

  const recipes = await generateRecipesFromInventory(parsed.data.workspaceId);
  return ok(recipes);
}
