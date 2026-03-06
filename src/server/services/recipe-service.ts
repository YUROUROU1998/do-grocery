import { prisma } from "@/lib/prisma";
import { ensureWorkspaceExists } from "@/server/services/workspace-service";

interface GeneratedRecipe {
  id: string;
  title: string;
  cookTimeMin: number;
  difficulty: string;
  cuisineType: string;
  ingredients: string[];
  steps: string[];
  missingIngredients: string[];
}

const recipeTemplates = [
  {
    title: "蒜香時蔬炒飯",
    cookTimeMin: 20,
    difficulty: "easy",
    cuisineType: "家常",
    ingredients: ["白飯", "蒜頭", "雞蛋", "青菜", "醬油"],
    steps: ["蒜頭爆香", "加入蛋液拌炒", "加入白飯與調味", "加入青菜拌炒至熟"]
  },
  {
    title: "番茄蛋豆腐湯",
    cookTimeMin: 25,
    difficulty: "easy",
    cuisineType: "湯品",
    ingredients: ["番茄", "雞蛋", "嫩豆腐", "蔥", "鹽"],
    steps: ["番茄切塊下鍋熬煮", "加入豆腐", "倒入蛋液", "鹽調味後撒蔥花"]
  },
  {
    title: "香煎雞胸蔬菜盤",
    cookTimeMin: 30,
    difficulty: "medium",
    cuisineType: "健康餐",
    ingredients: ["雞胸肉", "花椰菜", "紅蘿蔔", "黑胡椒", "橄欖油"],
    steps: ["雞胸肉醃製", "熱鍋煎雞胸", "蔬菜汆燙或拌炒", "擺盤與調味"]
  },
  {
    title: "味噌鮭魚豆腐鍋",
    cookTimeMin: 35,
    difficulty: "medium",
    cuisineType: "日式",
    ingredients: ["鮭魚", "味噌", "豆腐", "高麗菜", "金針菇"],
    steps: ["煮滾高湯", "加入味噌拌開", "放入蔬菜與豆腐", "最後放鮭魚煮熟"]
  },
  {
    title: "洋蔥牛肉丼",
    cookTimeMin: 25,
    difficulty: "easy",
    cuisineType: "日式",
    ingredients: ["牛肉片", "洋蔥", "醬油", "味醂", "白飯"],
    steps: ["洋蔥炒軟", "加入醬汁", "放入牛肉片快炒", "鋪在白飯上"]
  }
] as const;

function normalizeName(name: string) {
  return name.trim().toLowerCase();
}

function pickTemplates(seed: number) {
  const start = seed % recipeTemplates.length;
  const selected = [];

  for (let i = 0; i < 3; i += 1) {
    selected.push(recipeTemplates[(start + i) % recipeTemplates.length]);
  }

  return selected;
}

export async function generateRecipesFromInventory(workspaceId: string): Promise<GeneratedRecipe[]> {
  await ensureWorkspaceExists(workspaceId);

  const inventoryItems = await prisma.inventoryItem.findMany({
    where: { workspaceId },
    select: { name: true },
    orderBy: { createdAt: "desc" }
  });

  const inventorySet = new Set(inventoryItems.map((item) => normalizeName(item.name)));
  const seed = inventoryItems.length;
  const templates = pickTemplates(seed);

  const created = await Promise.all(
    templates.map(async (template) => {
      const recipe = await prisma.recipe.create({
        data: {
          title: template.title,
          cookTimeMin: template.cookTimeMin,
          difficulty: template.difficulty,
          cuisineType: template.cuisineType,
          ingredients: template.ingredients,
          steps: template.steps,
          source: "ai"
        }
      });

      const missingIngredients = template.ingredients.filter((name) => !inventorySet.has(normalizeName(name)));

      return {
        id: recipe.id,
        title: recipe.title,
        cookTimeMin: recipe.cookTimeMin,
        difficulty: recipe.difficulty,
        cuisineType: recipe.cuisineType,
        ingredients: recipe.ingredients as string[],
        steps: recipe.steps as string[],
        missingIngredients
      };
    })
  );

  return created;
}

export async function addRecipeMissingIngredientsToGrocery(params: { recipeId: string; workspaceId: string }) {
  const { recipeId, workspaceId } = params;
  await ensureWorkspaceExists(workspaceId);

  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
  if (!recipe) {
    throw new Error("recipe not found");
  }

  const ingredientNames = (recipe.ingredients as string[]).map((item) => item.trim()).filter(Boolean);
  const inventoryItems = await prisma.inventoryItem.findMany({
    where: { workspaceId },
    select: { name: true }
  });

  const inventorySet = new Set(inventoryItems.map((item) => normalizeName(item.name)));
  const missing = ingredientNames.filter((name) => !inventorySet.has(normalizeName(name)));

  if (missing.length === 0) {
    return { addedCount: 0, addedNames: [] as string[] };
  }

  const existingGrocery = await prisma.groceryItem.findMany({
    where: {
      workspaceId,
      name: { in: missing }
    },
    select: { name: true }
  });

  const existingSet = new Set(existingGrocery.map((row) => normalizeName(row.name)));
  const toCreate = missing.filter((name) => !existingSet.has(normalizeName(name)));

  if (toCreate.length > 0) {
    await prisma.groceryItem.createMany({
      data: toCreate.map((name) => ({
        workspaceId,
        name,
        purchased: false,
        createdBy: "system",
        updatedBy: "system"
      }))
    });
  }

  return {
    addedCount: toCreate.length,
    addedNames: toCreate
  };
}
