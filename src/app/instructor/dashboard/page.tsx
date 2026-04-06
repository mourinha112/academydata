import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, BookOpen, Users, DollarSign, Eye, EyeOff, Edit } from "lucide-react";

export default async function InstructorDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "instructor") redirect("/dashboard");

  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .eq("instructor_id", user.id)
    .order("created_at", { ascending: false });

  const { data: purchases } = await supabase
    .from("purchases")
    .select("amount, course_id")
    .in("course_id", courses?.map(c => c.id) || [])
    .eq("status", "completed");

  const totalRevenue = purchases?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const totalStudents = new Set(purchases?.map(p => p.course_id)).size;
  const publishedCount = courses?.filter(c => c.is_published).length || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard do Instrutor</h1>
            <p className="text-gray-600 mt-1">Gerencie seus cursos e acompanhe seu desempenho</p>
          </div>
          <Link
            href="/instructor/courses/new"
            className="flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-lg hover:bg-violet-700 transition font-semibold"
          >
            <Plus className="h-5 w-5" />
            Novo Curso
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-10">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-violet-100 rounded-lg p-2.5">
                <BookOpen className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{courses?.length || 0}</p>
                <p className="text-sm text-gray-500">Total de Cursos</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 rounded-lg p-2.5">
                <Eye className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{publishedCount}</p>
                <p className="text-sm text-gray-500">Publicados</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-lg p-2.5">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{purchases?.length || 0}</p>
                <p className="text-sm text-gray-500">Vendas</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-100 rounded-lg p-2.5">
                <DollarSign className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">R$ {totalRevenue.toFixed(2)}</p>
                <p className="text-sm text-gray-500">Receita Total</p>
              </div>
            </div>
          </div>
        </div>

        {/* Courses List */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Seus Cursos</h2>

        {courses && courses.length > 0 ? (
          <div className="space-y-4">
            {courses.map((course) => (
              <div key={course.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between hover:shadow-md transition">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-20 h-14 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {course.thumbnail_url ? (
                      <img src={course.thumbnail_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{course.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                        course.is_published
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                        {course.is_published ? (
                          <><Eye className="h-3 w-3" /> Publicado</>
                        ) : (
                          <><EyeOff className="h-3 w-3" /> Rascunho</>
                        )}
                      </span>
                      <span className="text-sm text-gray-500">R$ {Number(course.price).toFixed(2)}</span>
                      <span className="text-sm text-gray-500">{course.category}</span>
                    </div>
                  </div>
                </div>
                <Link
                  href={`/instructor/courses/${course.id}`}
                  className="flex items-center gap-1 text-violet-600 font-semibold text-sm hover:text-violet-700 transition ml-4"
                >
                  <Edit className="h-4 w-4" />
                  Editar
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Nenhum curso criado</h3>
            <p className="text-gray-500 mb-6">Crie seu primeiro curso e comece a ensinar!</p>
            <Link
              href="/instructor/courses/new"
              className="inline-flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-lg hover:bg-violet-700 transition font-semibold"
            >
              <Plus className="h-5 w-5" />
              Criar Primeiro Curso
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
