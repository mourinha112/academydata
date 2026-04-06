import { createClient } from "@/lib/supabase/server";
import { Users, BookOpen, DollarSign, TrendingUp, UserCheck, ShoppingCart } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const { count: totalUsers } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const { count: totalStudents } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "student");

  const { count: totalInstructors } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "instructor");

  const { count: totalCourses } = await supabase
    .from("courses")
    .select("*", { count: "exact", head: true });

  const { count: publishedCourses } = await supabase
    .from("courses")
    .select("*", { count: "exact", head: true })
    .eq("is_published", true);

  const { data: purchases } = await supabase
    .from("purchases")
    .select("amount, status, created_at")
    .eq("status", "completed");

  const totalRevenue = purchases?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const totalSales = purchases?.length || 0;

  // Recent purchases
  const { data: recentPurchases } = await supabase
    .from("purchases")
    .select("*, user:profiles!user_id(full_name, email), course:courses(title)")
    .order("created_at", { ascending: false })
    .limit(5);

  // Recent users
  const { data: recentUsers } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Admin</h1>
        <p className="text-gray-600 mt-1">Visão geral da plataforma</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="bg-violet-100 rounded-lg p-2.5">
              <Users className="h-5 w-5 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalUsers || 0}</p>
              <p className="text-sm text-gray-500">Total Usuários</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
            <span>{totalStudents || 0} alunos</span>
            <span>{totalInstructors || 0} instrutores</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 rounded-lg p-2.5">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalCourses || 0}</p>
              <p className="text-sm text-gray-500">Total Cursos</p>
            </div>
          </div>
          <div className="mt-3 text-xs text-gray-500">
            {publishedCourses || 0} publicados
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 rounded-lg p-2.5">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">R$ {totalRevenue.toFixed(2)}</p>
              <p className="text-sm text-gray-500">Receita Total</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 rounded-lg p-2.5">
              <ShoppingCart className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalSales}</p>
              <p className="text-sm text-gray-500">Total Vendas</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-900">Últimos Usuários</h2>
            <Link href="/admin/users" className="text-violet-600 text-sm font-semibold hover:text-violet-700">
              Ver todos →
            </Link>
          </div>
          <div className="space-y-3">
            {recentUsers?.map((user) => (
              <div key={user.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center">
                    <UserCheck className="h-4 w-4 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.full_name || "Sem nome"}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  user.role === "instructor"
                    ? "bg-blue-100 text-blue-700"
                    : user.role === "admin"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}>
                  {user.role}
                </span>
              </div>
            ))}
            {(!recentUsers || recentUsers.length === 0) && (
              <p className="text-gray-500 text-sm text-center py-4">Nenhum usuário ainda</p>
            )}
          </div>
        </div>

        {/* Recent Purchases */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-900">Últimas Vendas</h2>
            <Link href="/admin/purchases" className="text-violet-600 text-sm font-semibold hover:text-violet-700">
              Ver todas →
            </Link>
          </div>
          <div className="space-y-3">
            {recentPurchases?.map((purchase) => (
              <div key={purchase.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {(purchase.course as any)?.title || "Curso"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(purchase.user as any)?.full_name || (purchase.user as any)?.email}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-green-600">R$ {Number(purchase.amount).toFixed(2)}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(purchase.created_at).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>
            ))}
            {(!recentPurchases || recentPurchases.length === 0) && (
              <p className="text-gray-500 text-sm text-center py-4">Nenhuma venda ainda</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
