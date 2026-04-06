import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, Play, Star, Clock } from "lucide-react";

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=225&fit=crop",
];

function getPlaceholder(id: string) {
  return PLACEHOLDER_IMAGES[id.charCodeAt(0) % PLACEHOLDER_IMAGES.length];
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profile?.role === "instructor") redirect("/instructor/dashboard");

  const { data: purchases } = await supabase
    .from("purchases")
    .select("*, course:courses(*, instructor:profiles!instructor_id(full_name))")
    .eq("user_id", user.id)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Olá, {profile?.full_name || "Estudante"}! 👋
          </h1>
          <p className="text-gray-600 mt-1">Continue sua jornada de aprendizado</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-violet-100 rounded-lg p-2.5">
                <BookOpen className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{purchases?.length || 0}</p>
                <p className="text-sm text-gray-500">Cursos adquiridos</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 rounded-lg p-2.5">
                <Play className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{purchases?.length || 0}</p>
                <p className="text-sm text-gray-500">Em andamento</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-100 rounded-lg p-2.5">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-500">Certificados</p>
              </div>
            </div>
          </div>
        </div>

        {/* My Courses */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Meus Cursos</h2>

        {purchases && purchases.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {purchases.map((purchase) => {
              const course = purchase.course as any;
              if (!course) return null;
              return (
                <Link key={purchase.id} href={`/courses/${course.id}/learn`} className="group">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300">
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={course.thumbnail_url || getPlaceholder(course.id)}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <div className="bg-white rounded-full p-3">
                          <Play className="h-6 w-6 text-violet-600" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-violet-600 transition">
                        {course.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-3">
                        {course.instructor?.full_name}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-violet-600 font-semibold bg-violet-50 px-3 py-1 rounded-full">
                          Continuar
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Nenhum curso ainda</h3>
            <p className="text-gray-500 mb-6">Explore nosso catálogo e comece a aprender!</p>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-lg hover:bg-violet-700 transition font-semibold"
            >
              Explorar Cursos
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
