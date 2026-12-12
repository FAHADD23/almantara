export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export type AnnouncementCategory = 'reuni' | 'kabar_alumni' | 'karir' | 'sosial';

export type SubmissionStatus = 'pending' | 'approved';

/**
 * Public-safe alumni profile (strictly excludes whatsapp & email).
 */
export interface PublicAlumniProfile {
  id: string;
  full_name: string;
  nickname: string | null;
  graduation_year: number;
  major: string;
  current_status: string;
  institution_or_company: string;
  field_or_study_program: string;
  city: string;
  social_link: string | null;
  willing_to_mentor: boolean;
  avatar_url: string | null;
  verification_status: VerificationStatus;
  created_at: string;
}

/**
 * Full alumni profile used strictly in authenticated admin contexts.
 */
export interface AdminAlumniProfile extends PublicAlumniProfile {
  whatsapp: string;
  email: string;
  willing_to_receive_info: boolean;
  updated_at: string;
}

export interface AlmantaraStats {
  total_alumni: number;
  total_cohorts: number;
  min_year: number | null;
  max_year: number | null;
  total_institutions: number;
  total_cities: number;
  total_mentors: number;
}

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  content: string;
  event_date: string | null;
  is_published: boolean;
  created_at: string;
}

export interface MemorySubmission {
  id: string;
  submitter_name: string;
  graduation_year: number;
  caption: string;
  photo_url: string;
  status: SubmissionStatus;
  created_at: string;
}
