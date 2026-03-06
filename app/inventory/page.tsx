"use client";

import { DEMO_WORKSPACE_ID } from "@/lib/constants";
import { FormEvent, useCallback, useEffect, useState } from "react";

interface InventoryItem {
  id: string;
  name: string;
  category: string | null;
  quantity: number | null;
  unit: string | null;
  expiryDate: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

function toDateInput(value: string | null) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/inventory-items?workspaceId=${DEMO_WORKSPACE_ID}`, { cache: "no-store" });
      const json = (await res.json()) as ApiResponse<InventoryItem[]>;
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error ?? "讀取庫存失敗");
      }
      setItems(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "讀取失敗");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const res = await fetch("/api/inventory-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: DEMO_WORKSPACE_ID,
          name: name.trim(),
          quantity: quantity ? Number(quantity) : undefined,
          unit: unit || undefined,
          expiryDate: expiryDate ? new Date(expiryDate).toISOString() : undefined
        })
      });
      const json = (await res.json()) as ApiResponse<InventoryItem>;
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error ?? "新增失敗");
      }
      setItems((prev) => [json.data as InventoryItem, ...prev]);
      setName("");
      setQuantity("");
      setUnit("");
      setExpiryDate("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "新增失敗");
    }
  }

  async function editItem(item: InventoryItem) {
    const nextName = window.prompt("請輸入新的食材名稱", item.name);
    if (!nextName || nextName.trim() === item.name) return;

    try {
      const res = await fetch(`/api/inventory-items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nextName.trim() })
      });
      const json = (await res.json()) as ApiResponse<InventoryItem>;
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error ?? "更新失敗");
      }
      setItems((prev) => prev.map((row) => (row.id === item.id ? (json.data as InventoryItem) : row)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失敗");
    }
  }

  async function removeItem(itemId: string) {
    if (!window.confirm("確定刪除此庫存項目？")) return;

    try {
      const res = await fetch(`/api/inventory-items/${itemId}`, { method: "DELETE" });
      const json = (await res.json()) as ApiResponse<{ id: string }>;
      if (!res.ok || !json.success) {
        throw new Error(json.error ?? "刪除失敗");
      }
      setItems((prev) => prev.filter((row) => row.id !== itemId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "刪除失敗");
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">食材庫存</h2>

      <form className="grid gap-2 rounded-xl bg-white p-4 shadow-sm md:grid-cols-[1fr_120px_120px_180px_auto]" onSubmit={onCreate}>
        <input
          className="rounded-lg border border-slate-300 px-3 py-2"
          placeholder="食材名稱"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="rounded-lg border border-slate-300 px-3 py-2"
          placeholder="數量"
          type="number"
          step="0.1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
        <input
          className="rounded-lg border border-slate-300 px-3 py-2"
          placeholder="單位"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
        />
        <input
          className="rounded-lg border border-slate-300 px-3 py-2"
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
        />
        <button className="rounded-lg bg-brand-primary px-4 py-2 text-white" type="submit">
          新增
        </button>
      </form>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-600">載入中...</p> : null}

      {!loading && (
        <div className="space-y-2">
          {items.length === 0 ? <p className="text-sm text-slate-600">尚無庫存資料</p> : null}
          {items.map((item) => (
            <article key={item.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 shadow-sm">
              <span className="font-medium text-slate-900">{item.name}</span>
              <span className="text-sm text-slate-500">
                {item.quantity ?? "-"} {item.unit ?? ""}
              </span>
              <span className="text-sm text-slate-500">到期日：{toDateInput(item.expiryDate) || "-"}</span>
              <div className="ml-auto flex gap-2">
                <button className="rounded border border-slate-300 px-2 py-1 text-sm" onClick={() => editItem(item)}>
                  編輯
                </button>
                <button className="rounded border border-red-300 px-2 py-1 text-sm text-red-700" onClick={() => removeItem(item.id)}>
                  刪除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
