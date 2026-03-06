"use client";

import { DEMO_WORKSPACE_ID } from "@/lib/constants";
import { useState } from "react";

interface RecipeCard {
  id: string;
  title: string;
  cookTimeMin: number;
  difficulty: string;
  cuisineType: string;
  ingredients: string[];
  steps: string[];
  missingIngredients: string[];
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<RecipeCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function generateRecipes() {
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: DEMO_WORKSPACE_ID })
      });
      const json = (await res.json()) as ApiResponse<RecipeCard[]>;
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error ?? "生成失敗");
      }
      setRecipes(json.data);
      setMessage(`已生成 ${json.data.length} 道食譜`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失敗");
    } finally {
      setLoading(false);
    }
  }

  async function addMissingIngredients(recipe: RecipeCard) {
    setError(null);
    setMessage(null);

    try {
      const res = await fetch(`/api/recipes/${recipe.id}/add-missing-to-grocery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: DEMO_WORKSPACE_ID })
      });
      const json = (await res.json()) as ApiResponse<{ addedCount: number; addedNames: string[] }>;
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error ?? "加入清單失敗");
      }

      setMessage(
        json.data.addedCount > 0
          ? `已加入 ${json.data.addedCount} 項缺料：${json.data.addedNames.join("、")}`
          : "沒有新的缺料需要加入（可能已在買菜清單）"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "加入清單失敗");
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">食譜推薦</h2>
        <button className="rounded-lg bg-brand-primary px-4 py-2 text-white" onClick={generateRecipes} disabled={loading}>
          {loading ? "生成中..." : "生成食譜"}
        </button>
      </div>

      <p className="text-sm text-slate-600">會根據目前庫存生成 3 道食譜，並可把缺少食材一鍵加入買菜清單。</p>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-green-700">{message}</p> : null}

      <div className="grid gap-3">
        {recipes.length === 0 ? <p className="text-sm text-slate-600">尚未生成食譜</p> : null}
        {recipes.map((recipe) => (
          <article key={recipe.id} className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
            <header className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold">{recipe.title}</h3>
              <span className="text-sm text-slate-500">{recipe.cuisineType}</span>
              <span className="text-sm text-slate-500">{recipe.cookTimeMin} 分鐘</span>
              <span className="text-sm text-slate-500">{recipe.difficulty}</span>
            </header>

            <div>
              <p className="text-sm font-medium text-slate-800">食材</p>
              <p className="text-sm text-slate-600">{recipe.ingredients.join("、")}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-800">缺少食材</p>
              <p className="text-sm text-slate-600">
                {recipe.missingIngredients.length > 0 ? recipe.missingIngredients.join("、") : "無"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-800">步驟</p>
              <ol className="list-inside list-decimal text-sm text-slate-600">
                {recipe.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <button className="rounded border border-slate-300 px-3 py-2 text-sm" onClick={() => addMissingIngredients(recipe)}>
              缺料加入買菜清單
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
