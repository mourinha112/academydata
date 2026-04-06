export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
  role: 'student' | 'instructor'
  bio: string | null
  created_at: string
}

export interface Course {
  id: string
  title: string
  description: string
  short_description: string
  thumbnail_url: string | null
  price: number
  instructor_id: string
  category: string
  level: 'beginner' | 'intermediate' | 'advanced'
  is_published: boolean
  created_at: string
  updated_at: string
  instructor?: Profile
  modules?: Module[]
  lessons_count?: number
  students_count?: number
  average_rating?: number
}

export interface Module {
  id: string
  course_id: string
  title: string
  description: string | null
  order_index: number
  created_at: string
  lessons?: Lesson[]
}

export interface Lesson {
  id: string
  module_id: string
  title: string
  description: string | null
  video_url: string | null
  duration_minutes: number | null
  order_index: number
  is_free: boolean
  created_at: string
}

export interface Purchase {
  id: string
  user_id: string
  course_id: string
  amount: number
  status: 'pending' | 'completed' | 'refunded'
  created_at: string
  course?: Course
}

export interface Review {
  id: string
  user_id: string
  course_id: string
  rating: number
  comment: string | null
  created_at: string
  profile?: Profile
}
