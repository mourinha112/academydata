"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";

export function BuyButton({ courseId, price }: { courseId: string; price: number }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleBuy = async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth/login");
      return;
    }

    // Check if already purchased
    const { data: existing } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .single();

    if (existing) {
      router.push(`/courses/${courseId}/learn`);
      return;
    }

    // Create purchase (in a real app, integrate with payment gateway)
    const { error } = await supabase.from("purchases").insert({
      user_id: user.id,
      course_id: courseId,
      amount: price,
      status: "completed",
    });

    if (error) {
      alert("Erro ao comprar curso. Tente novamente.");
      setLoading(false);
      return;
    }

    router.push(`/courses/${courseId}/learn`);
    router.refresh();
  };

  return (
    <button
      onClick={handleBuy}
      disabled={loading}
      className="w-full bg-violet-600 text-white py-3 rounded-lg hover:bg-violet-700 transition font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
    >
      <ShoppingCart className="h-5 w-5" />
      {loading ? "Processando..." : `Comprar por R$ ${price.toFixed(2)}`}
    </button>
  );
}
