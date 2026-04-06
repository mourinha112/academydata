"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Search, DollarSign, TrendingUp } from "lucide-react";

interface Purchase {
  id: string;
  amount: number;
  status: string;
  created_at: string;
  user: { full_name: string; email: string } | null;
  course: { title: string } | null;
}

export default function AdminPurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    const { data } = await supabase
      .from("purchases")
      .select("*, user:profiles!user_id(full_name, email), course:courses(title)")
      .order("created_at", { ascending: false });
    setPurchases((data as any) || []);
    setLoading(false);
  };

  const updateStatus = async (purchaseId: string, newStatus: string) => {
    await supabase.from("purchases").update({ status: newStatus }).eq("id", purchaseId);
    setPurchases(purchases.map((p) => (p.id === purchaseId ? { ...p, status: newStatus } : p)));
  };

  const filtered = purchases.filter((p) => {
    const matchSearch =
      (p.user?.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.user?.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.course?.title || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalRevenue = purchases
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const statusBadge = (status: string) => {
    if (status === "completed") return "bg-green-100 text-green-700";
    if (status === "pending") return "bg-yellow-100 text-yellow-700";
    if (status === "refunded") return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-600";
  };

  const statusLabel = (status: string) => {
    if (status === "completed") return "Concluída";
    if (status === "pending") return "Pendente";
    if (status === "refunded") return "Reembolsada";
    return status;
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Vendas</h1>
        <p className="text-gray-600 mt-1">Acompanhe todas as transações da plataforma</p>
      </div>

      {/* Revenue Card */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-5 text-white">
          <div className="flex items-center gap-3">
            <DollarSign className="h-8 w-8 opacity-80" />
            <div>
              <p className="text-2xl font-bold">R$ {totalRevenue.toFixed(2)}</p>
              <p className="text-green-100 text-sm">Receita Total</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-violet-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{purchases.filter((p) => p.status === "completed").length}</p>
              <p className="text-sm text-gray-500">Vendas Concluídas</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <DollarSign className="h-6 w-6 text-yellow-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{purchases.filter((p) => p.status === "pending").length}</p>
              <p className="text-sm text-gray-500">Pendentes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por aluno ou curso..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-violet-500 text-sm"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-violet-500 text-sm"
        >
          <option value="all">Todas</option>
          <option value="completed">Concluídas</option>
          <option value="pending">Pendentes</option>
          <option value="refunded">Reembolsadas</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-violet-600 border-t-transparent"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Aluno</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Curso</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Valor</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Data</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((purchase) => (
                  <tr key={purchase.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-900">{purchase.user?.full_name || "Sem nome"}</p>
                      <p className="text-xs text-gray-500">{purchase.user?.email}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600 max-w-[200px] truncate">
                      {purchase.course?.title || "-"}
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-gray-900">
                      R$ {Number(purchase.amount).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusBadge(purchase.status)}`}>
                        {statusLabel(purchase.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(purchase.created_at).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={purchase.status}
                        onChange={(e) => updateStatus(purchase.id, e.target.value)}
                        className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-violet-500"
                      >
                        <option value="pending">Pendente</option>
                        <option value="completed">Concluída</option>
                        <option value="refunded">Reembolsada</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-center text-gray-500 py-8 text-sm">Nenhuma venda encontrada</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
