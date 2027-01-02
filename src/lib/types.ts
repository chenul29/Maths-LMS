export type UserRole = "student" | "admin";

export type OlYear = "2026" | "2027" | "2028";

export interface Profile {
  id: string;
  full_name: string;
  mobile_number: string;
  ol_year: OlYear;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Student {
  id: string;
  full_name: string;
  mobile_number: string;
  ol_year: OlYear;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Unit {
  id: string;
  grade: "9" | "10" | "11";
  title_si: string;
  description_si: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface Lesson {
  id: string;
  unit_id: string | null;
  title_si: string;
  description_si: string | null;
  youtube_url: string;
  pdf_url: string | null;
  duration_label: string | null;
  is_quick_learn: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface LessonWithUnit extends Lesson {
  unit?: Pick<Unit, "id" | "title_si" | "grade"> | null;
}

export type PaperCategory =
  | "past_paper"
  | "model_paper"
  | "term_paper"
  | "tutorial";

export type GradeFilter = "9" | "10" | "11" | "all";

export interface Paper {
  id: string;
  title_si: string;
  description_si: string | null;
  category: PaperCategory;
  grade: GradeFilter;
  year: string | null;
  file_url: string;
  answer_url: string | null;
  source_name?: string | null;
  source_url?: string | null;
  is_published: boolean;
  created_at: string;
}

export interface LivePaper {
  id: string;
  title_si: string;
  description_si: string | null;
  grade: GradeFilter;
  time_limit_minutes: number;
  is_published: boolean;
  created_at: string;
}

export interface McqQuestion {
  id: string;
  live_paper_id: string;
  question_text: string;
  options: string[];
  correct_option: number; // 0..3
  explanation_si: string | null;
  sort_order: number;
  created_at: string;
}

export interface LivePaperWithCount extends LivePaper {
  question_count: number;
}

export interface YouTubeChannelVideo {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  published_at: string;
  topic: string;
}

export interface ClassTestMark {
  id: string;
  user_id?: string;
  test_name_si: string;
  topic_si: string;
  test_date: string; // YYYY-MM-DD
  marks: number;
  max_marks: number;
  class_average: number | null;
  remark_si: string | null;
}

export type PaymentStatus = "paid" | "unpaid" | "pending";

export interface ClassPayment {
  id: string;
  user_id?: string;
  month_key: string; // YYYY-MM (e.g. "2026-01")
  month_label_si: string; // e.g. "ජනවාරි 2026"
  amount: number; // LKR
  status: PaymentStatus;
  paid_date: string | null; // YYYY-MM-DD
  method?: string | null;
  receipt_no?: string | null;
  note_si?: string | null;
}
