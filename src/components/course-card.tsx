import Link from "next/link";
import { Star, Users, Clock, BookOpen } from "lucide-react";
import type { Course } from "@/lib/types";

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=400&h=225&fit=crop",
];

function getPlaceholderImage(id: string) {
  const index = id.charCodeAt(0) % PLACEHOLDER_IMAGES.length;
  return PLACEHOLDER_IMAGES[index];
}

const levelLabels = {
  beginner: "Iniciante",
  intermediate: "Intermediário",
  advanced: "Avançado",
};

const levelColors = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

export function CourseCard({ course }: { course: Course }) {
  const imageUrl = course.thumbnail_url || getPlaceholderImage(course.id);
  const level = course.level as keyof typeof levelLabels;

  return (
    <Link href={`/courses/${course.id}`} className="group">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <div className="relative h-48 overflow-hidden">
          <img
            src={imageUrl}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 left-3">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${levelColors[level]}`}>
              {levelLabels[level]}
            </span>
          </div>
          {course.price === 0 && (
            <div className="absolute top-3 right-3">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-violet-600 text-white">
                GRÁTIS
              </span>
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="text-xs text-violet-600 font-semibold uppercase tracking-wide mb-1">
            {course.category}
          </div>
          <h3 className="font-bold text-gray-900 text-lg leading-tight mb-2 line-clamp-2 group-hover:text-violet-600 transition">
            {course.title}
          </h3>
          <p className="text-sm text-gray-500 mb-3 line-clamp-2">
            {course.short_description}
          </p>

          {course.instructor && (
            <p className="text-xs text-gray-400 mb-3">
              por <span className="text-gray-600 font-medium">{course.instructor.full_name}</span>
            </p>
          )}

          <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
              {course.average_rating?.toFixed(1) || "Novo"}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {course.students_count || 0} alunos
            </span>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <span className="text-2xl font-bold text-gray-900">
              {course.price === 0 ? "Grátis" : `R$ ${course.price.toFixed(2)}`}
            </span>
            <span className="text-sm text-violet-600 font-semibold group-hover:translate-x-1 transition-transform">
              Ver curso →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
