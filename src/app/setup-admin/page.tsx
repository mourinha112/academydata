"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Shield, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

const ADMIN_EMAIL = "mercadatadigital@admin.com";
const ADMIN_PASSWORD = "Sorte2025";

export default function AdminSetupPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSetup = async () => {
    setStatus("loading");
    setMessage("");

    // Try to sign in first (maybe already exists)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });

    if (!signInError) {
      // Login succeeded, ensure admin role
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("profiles").update({ role: "admin" }).eq("id", user.id);
      }
      setStatus("success");
      setMessage("Admin já existia. Login efetuado e role atualizado para admin!");
      setTimeout(() => router.push("/admin"), 2000);
      return;
    }

    // User doesn't exist, create it
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      options: {
        data: { full_name: "Admin", role: "admin" },
      },
    });

    if (signUpError) {
      setStatus("error");
      setMessage(signUpError.message);
      return;
    }

    // Wait a moment for trigger to create profile, then update role
    await new Promise((r) => setTimeout(r, 1500));

    if (data.user) {
      await supabase
        .from("profiles")
        .update({ role: "admin", full_name: "Admin" })
        .eq("id", data.user.id);
    }

    // Sign in with the new account
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });

    if (loginError) {
      setStatus("success");
      setMessage(
        "Admin criado! Se o Supabase exige confirmação de email, desative em: Authentication > Providers > Email > Confirm email (desmarque). Depois faça login normalmente."
      );
      return;
    }

    setStatus("success");
    setMessage("Admin criado e logado com sucesso!");
    setTimeout(() => router.push("/admin"), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-600 mb-4">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Setup Admin</h1>
          <p className="text-gray-400 mt-2">Configurar conta de administrador</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="space-y-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Email</p>
              <p className="font-mono text-sm font-medium text-gray-900">{ADMIN_EMAIL}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Senha</p>
              <p className="font-mono text-sm font-medium text-gray-900">••••••••</p>
            </div>
          </div>

          {status === "success" && (
            <div className="flex items-start gap-3 bg-green-50 text-green-700 px-4 py-3 rounded-lg text-sm mb-6">
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <p>{message}</p>
            </div>
          )}

          {status === "error" && (
            <div className="flex items-start gap-3 bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <p>{message}</p>
            </div>
          )}

          {status !== "success" ? (
            <button
              onClick={handleSetup}
              disabled={status === "loading"}
              className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Configurando...
                </>
              ) : (
                <>
                  <Shield className="h-5 w-5" />
                  Criar Admin e Entrar
                </>
              )}
            </button>
          ) : (
            <Link
              href="/admin"
              className="w-full bg-violet-600 text-white py-3 rounded-lg hover:bg-violet-700 transition font-semibold flex items-center justify-center gap-2"
            >
              Ir para o Painel Admin
            </Link>
          )}

          <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
            <p className="text-xs text-yellow-700">
              <strong>Importante:</strong> No Supabase, vá em Authentication → Providers → Email e <strong>desmarque &quot;Confirm email&quot;</strong> para o admin conseguir logar sem confirmação por email.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
