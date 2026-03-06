export type Difficulty = "easy" | "medium" | "hard";
export type MealType = "lunch" | "dinner";

export interface RecipeDraft {
  title: string;
  cookTimeMin: number;
  difficulty: Difficulty;
  cuisineType: string;
  ingredients: string[];
  steps: string[];
}
