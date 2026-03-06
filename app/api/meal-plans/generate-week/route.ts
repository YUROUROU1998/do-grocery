import { badRequest, created } from "@/lib/http";
import { generateWeeklyMealPlan } from "@/server/services/meal-plan-service";
import { z } from "zod";

const schema = z.object({
  workspaceId: z.string().min(1),
  weekStartDate: z.string().min(1)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());

  if (!parsed.success) {
    return badRequest("workspaceId and weekStartDate are required");
  }

  const result = await generateWeeklyMealPlan(parsed.data);
  return created(result);
}
