import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { hasAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await hasAdminSession()) redirect("/admin");

  return (
    <main
      id="content"
      className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-4"
    >
      <div className="mb-6 space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary/80">
          RAGE Live Monitor
        </p>
        <h1 className="text-2xl font-extrabold uppercase tracking-tight">
          Admin <span className="text-primary">Login</span>
        </h1>
      </div>
      <div className="rounded-xl border border-border/90 bg-card/90 p-5">
        <LoginForm />
      </div>
    </main>
  );
}
