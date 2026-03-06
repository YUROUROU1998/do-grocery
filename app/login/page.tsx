export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-2xl font-bold">登入</h2>
      <p className="mb-4 text-sm text-slate-600">MVP 將使用 NextAuth（Email / Google）。</p>
      <button className="w-full rounded-lg bg-brand-primary px-4 py-2 text-white">使用 Google 登入</button>
    </section>
  );
}
