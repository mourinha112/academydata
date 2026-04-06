"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { GraduationCap, LogOut, Menu, User as UserIcon, X, BookOpen, LayoutDashboard, Shield } from "lucide-react";

export function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>("student");
  const [menuOpen, setMenuOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        if (data) setRole(data.role);
      }
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-violet-600" />
            <span className="text-xl font-bold text-gray-900">
              Academy <span className="text-violet-600">Digital</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/courses" className="text-gray-600 hover:text-violet-600 transition font-medium flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              Cursos
            </Link>
            {user ? (
              <>
                <Link
                  href={role === "instructor" ? "/instructor/dashboard" : "/dashboard"}
                  className="text-gray-600 hover:text-violet-600 transition font-medium flex items-center gap-1"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                {role === "admin" && (
                  <Link
                    href="/admin"
                    className="text-red-600 hover:text-red-700 transition font-medium flex items-center gap-1"
                  >
                    <Shield className="h-4 w-4" />
                    Admin
                  </Link>
                )}
                <Link href="/profile" className="text-gray-600 hover:text-violet-600 transition font-medium flex items-center gap-1">
                  <UserIcon className="h-4 w-4" />
                  Perfil
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-red-600 transition font-medium flex items-center gap-1"
                >
                  <LogOut className="h-4 w-4" />
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-gray-600 hover:text-violet-600 transition font-medium"
                >
                  Entrar
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-violet-600 text-white px-4 py-2 rounded-lg hover:bg-violet-700 transition font-medium"
                >
                  Cadastrar
                </Link>
              </>
            )}
          </nav>

          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2">
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col gap-3">
              <Link href="/courses" className="text-gray-600 hover:text-violet-600 transition font-medium" onClick={() => setMenuOpen(false)}>
                Cursos
              </Link>
              {user ? (
                <>
                  <Link href={role === "instructor" ? "/instructor/dashboard" : "/dashboard"} className="text-gray-600 hover:text-violet-600 transition font-medium" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Link>
                  {role === "admin" && (
                    <Link href="/admin" className="text-red-600 hover:text-red-700 transition font-medium" onClick={() => setMenuOpen(false)}>
                      Admin
                    </Link>
                  )}
                  <Link href="/profile" className="text-gray-600 hover:text-violet-600 transition font-medium" onClick={() => setMenuOpen(false)}>
                    Perfil
                  </Link>
                  <button onClick={handleLogout} className="text-left text-gray-600 hover:text-red-600 transition font-medium">
                    Sair
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" className="text-gray-600 hover:text-violet-600 transition font-medium" onClick={() => setMenuOpen(false)}>
                    Entrar
                  </Link>
                  <Link href="/auth/register" className="bg-violet-600 text-white px-4 py-2 rounded-lg text-center hover:bg-violet-700 transition font-medium" onClick={() => setMenuOpen(false)}>
                    Cadastrar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
