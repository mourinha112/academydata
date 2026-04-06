import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const ADMIN_EMAIL = "mercadatadigital@admin.com";
const ADMIN_PASSWORD = "Sorte2025";
const ADMIN_NAME = "Admin";

export async function GET() {
  const supabase = await createClient();

  // Check if admin already exists
  const { data: existing } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("email", ADMIN_EMAIL)
    .single();

  if (existing) {
    // If exists but not admin, promote
    if (existing.role !== "admin") {
      await supabase
        .from("profiles")
        .update({ role: "admin" })
        .eq("id", existing.id);

      return NextResponse.json({
        success: true,
        message: "Usuário existente promovido para admin.",
        email: ADMIN_EMAIL,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Admin já existe. Faça login normalmente.",
      email: ADMIN_EMAIL,
    });
  }

  // Register new admin user
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    options: {
      data: { full_name: ADMIN_NAME, role: "admin" },
    },
  });

  if (signUpError) {
    return NextResponse.json(
      { success: false, error: signUpError.message },
      { status: 400 }
    );
  }

  // Update profile to admin role
  if (signUpData.user) {
    await supabase
      .from("profiles")
      .update({ role: "admin", full_name: ADMIN_NAME })
      .eq("id", signUpData.user.id);
  }

  return NextResponse.json({
    success: true,
    message: "Admin criado com sucesso!",
    email: ADMIN_EMAIL,
    password: "********",
    instructions: "Faça login em /auth/login com as credenciais.",
  });
}
