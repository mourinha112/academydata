import { createClient } from "@/lib/supabase/server";
import { CourseCard } from "@/components/course-card";
import { SearchBar } from "@/components/search-bar";
import { BookOpen, SlidersHorizontal } from "lucide-react";
import Link from "next/link";

const CATEGORIES = [
  "Todos", "Programação", "Design", "Marketing", "Fotografia",
  "Música", "Idiomas", "Tecnologia", "Negócios",
];

const LEVELS = [
  { value: "all", label: "Todos os níveis" },
  { value: "beginner", label: "Iniciante" },
  { value: "intermediate", label: "Intermediário" },
  { value: "advanced", label: "Avançado" },
];

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; level?: string }>;
}) {
  const params = await searchParams;
  const query = params.q || "";
  const category = params.category || "Todos";
  const level = params.level || "all";

  const supabase = await createClient();

  let courseQuery = supabase
    .from("courses")
    .select("*, instructor:profiles!instructor_id(id, full_name, avatar_url)")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (query) {
    courseQuery = courseQuery.or(`title.ilike.%${query}%,description.ilike.%${query}%,short_description.ilike.%${query}%`);
  }

  if (category && category !== "Todos") {
    courseQuery = courseQuery.eq("category", category);
  }

  if (level && level !== "all") {
    courseQuery = courseQuery.eq("level", level);
  }

  const { data: courses } = await courseQuery;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Explorar Cursos</h1>
          <div className="max-w-2xl">
            <SearchBar initialQuery={query} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <div className="flex items-center gap-2 mr-4">
            <SlidersHorizontal className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filtros:</span>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/courses?${new URLSearchParams({
                  ...(query ? { q: query } : {}),
                  ...(cat !== "Todos" ? { category: cat } : {}),
                  ...(level !== "all" ? { level } : {}),
                }).toString()}`}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  category === cat || (cat === "Todos" && !category)
                    ? "bg-violet-600 text-white"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-violet-300 hover:text-violet-600"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>

        {/* Level filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {LEVELS.map((lvl) => (
            <Link
              key={lvl.value}
              href={`/courses?${new URLSearchParams({
                ...(query ? { q: query } : {}),
                ...(category !== "Todos" ? { category } : {}),
                ...(lvl.value !== "all" ? { level: lvl.value } : {}),
              }).toString()}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                level === lvl.value || (lvl.value === "all" && !level)
                  ? "bg-violet-100 text-violet-700"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {lvl.label}
            </Link>
          ))}
        </div>

        {/* Results */}
        <div className="mb-4">
          <p className="text-sm text-gray-500">
            {courses?.length || 0} curso{(courses?.length || 0) !== 1 ? "s" : ""} encontrado{(courses?.length || 0) !== 1 ? "s" : ""}
            {query && <span> para &quot;{query}&quot;</span>}
          </p>
        </div>

        {courses && courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course as any} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Nenhum curso encontrado</h3>
            <p className="text-gray-500 mb-6">
              {query ? `Não encontramos cursos para "${query}". Tente outra busca.` : "Ainda não há cursos nesta categoria."}
            </p>
            <Link
              href="/courses"
              className="text-violet-600 font-semibold hover:underline"
            >
              Ver todos os cursos
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
