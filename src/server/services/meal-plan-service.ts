export interface GenerateWeekPlanInput {
  workspaceId: string;
  weekStartDate: string;
}

export async function generateWeeklyMealPlan(_input: GenerateWeekPlanInput) {
  // TODO: 生成 7 天 x (午餐/晚餐) 並避免主菜連續重複。
  return { mealPlanId: "" };
}
