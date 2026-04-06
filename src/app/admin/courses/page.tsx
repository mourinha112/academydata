"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Search, BookOpen, Eye, EyeOff, Trash2, ExternalLink } from "lucide-react";
import Link from "next/link";

interface Course {
  id: string;
  title: string;
  category: string;
  price: number;
  is_published: boolean;
  created_at: string;
  instructor: { full_name: string; email: string } | null;
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    const { data } = await supabase
      .from("courses")
      .select("*, instructor:profiles!instructor_id(full_name, email)")
      .order("created_at", { ascending: false });
    setCourses((data as any) || []);
    setLoading(false);
  };

  const togglePublish = async (courseId: string, current: boolean) => {
    await supabase.from("courses").update({ is_published: !current }).eq("id", courseId);
    setCourses(courses.map((c) => (c.id === courseId ? { ...c, is_published: !current } : c)));
  };

  const deleteCourse = async (courseId: string) => {
    if (!confirm("Tem certeza que deseja excluir este curso? Esta ação não pode ser desfeita.")) return;
    await supabase.from("courses").delete().eq("id", courseId);
    setCourses(courses.filter((c) => c.id !== courseId));
  };

  const filtered = courses.filter((c) => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      filterStatus === "all" ||
      (filterStatus === "published" && c.is_published) ||
      (filterStatus === "draft" && !c.is_published);
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Cursos</h1>
        <p className="text-gray-600 mt-1">Gerencie todos os cursos da plataforma</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar cursos..."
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
          <option value="all">Todos</option>
          <option value="published">Publicados</option>
          <option value="draft">Rascunhos</option>
        </select>
      </div>

      {/* Stats */}
      <div className="flex gap-4 mb-6 text-sm">
        <span className="bg-gray-100 px-3 py-1 rounded-full text-gray-600">
          Total: {courses.length}
        </span>
        <span className="bg-green-50 px-3 py-1 rounded-full text-green-600">
          Publicados: {courses.filter((c) => c.is_published).length}
        </span>
        <span className="bg-yellow-50 px-3 py-1 rounded-full text-yellow-600">
          Rascunhos: {courses.filter((c) => !c.is_published).length}
        </span>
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
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Curso</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Instrutor</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Preço</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Criado em</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((course) => (
                  <tr key={course.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                          <BookOpen className="h-4 w-4 text-violet-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 max-w-[200px] truncate">{course.title}</p>
                          <p className="text-xs text-gray-500">{course.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {course.instructor?.full_name || course.instructor?.email || "-"}
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-gray-900">
                      {Number(course.price) === 0 ? (
                        <span className="text-green-600">Grátis</span>
                      ) : (
                        `R$ ${Number(course.price).toFixed(2)}`
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
                        course.is_published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                      }`}>
                        {course.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {course.is_published ? "Publicado" : "Rascunho"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(course.created_at).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/courses/${course.id}`}
                          className="text-gray-400 hover:text-violet-600 transition"
                          title="Ver curso"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => togglePublish(course.id, course.is_published)}
                          className="text-gray-400 hover:text-blue-600 transition"
                          title={course.is_published ? "Despublicar" : "Publicar"}
                        >
                          {course.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => deleteCourse(course.id)}
                          className="text-gray-400 hover:text-red-600 transition"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-center text-gray-500 py-8 text-sm">Nenhum curso encontrado</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
