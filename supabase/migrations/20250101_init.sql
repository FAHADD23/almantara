-- Mengaktifkan ekstensi UUID generator
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUM DEFINITIONS
CREATE TYPE verification_status_type AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE announcement_category_type AS ENUM ('reuni', 'kabar_alumni', 'karir', 'sosial');
CREATE TYPE submission_status_type AS ENUM ('pending', 'approved');

-- 2. TABEL PROFIL ALUMNI (alumni_profiles)
CREATE TABLE alumni_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    nickname TEXT,
    graduation_year INTEGER NOT NULL CHECK (graduation_year >= 1990 AND graduation_year <= 2035),
    major TEXT NOT NULL,
    current_status TEXT NOT NULL,
    institution_or_company TEXT NOT NULL,
    field_or_study_program TEXT NOT NULL,
    city TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    email TEXT NOT NULL,
    social_link TEXT,
    willing_to_mentor BOOLEAN DEFAULT FALSE,
    willing_to_receive_info BOOLEAN DEFAULT TRUE,
    avatar_url TEXT,
    verification_status verification_status_type DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indeks untuk mempercepat pencarian direktori
CREATE INDEX idx_alumni_year ON alumni_profiles(graduation_year);
CREATE INDEX idx_alumni_status ON alumni_profiles(verification_status);
CREATE INDEX idx_alumni_mentor ON alumni_profiles(willing_to_mentor);
CREATE INDEX idx_alumni_search ON alumni_profiles USING gin(to_tsvector('indonesian', full_name || ' ' || institution_or_company || ' ' || city));

-- Trigger untuk memperbarui updated_at otomatis
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_alumni_profiles_updated_at
BEFORE UPDATE ON alumni_profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 3. TABEL PENGUMUMAN & AGENDA (announcements)
CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    category announcement_category_type NOT NULL DEFAULT 'kabar_alumni',
    content TEXT NOT NULL,
    event_date DATE,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TABEL ARSIP KENANGAN ANGKATAN (memory_submissions)
CREATE TABLE memory_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submitter_name TEXT NOT NULL,
    graduation_year INTEGER NOT NULL,
    caption TEXT NOT NULL,
    photo_url TEXT NOT NULL,
    status submission_status_type DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE alumni_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory_submissions ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses: Publik hanya boleh melihat data alumni yang sudah disetujui (Approved)
-- Catatan: Kolom sensitif (whatsapp, email) disaring melalui API / Server Component agar tidak pernah bocor ke payload publik.
CREATE POLICY "Public profiles are viewable by everyone"
ON alumni_profiles FOR SELECT
USING (verification_status = 'approved');

-- Kebijakan Pendaftaran: Siapapun dapat mendaftarkan formulir baru
CREATE POLICY "Anyone can submit alumni profile"
ON alumni_profiles FOR INSERT
WITH CHECK (true);

-- Pengumuman yang diterbitkan dapat dibaca publik
CREATE POLICY "Published announcements are viewable by everyone"
ON announcements FOR SELECT
USING (is_published = true);

-- Kontribusi kenangan dapat dikirim oleh publik
CREATE POLICY "Anyone can submit memories"
ON memory_submissions FOR INSERT
WITH CHECK (true);

-- 6. REAL-TIME SUMMARY STATS FUNCTION
CREATE OR REPLACE FUNCTION get_almantara_stats()
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'total_alumni', count(*),
        'total_cohorts', count(DISTINCT graduation_year),
        'min_year', min(graduation_year),
        'max_year', max(graduation_year),
        'total_institutions', count(DISTINCT institution_or_company),
        'total_cities', count(DISTINCT city),
        'total_mentors', count(*) FILTER (WHERE willing_to_mentor = true)
    ) INTO result
    FROM alumni_profiles
    WHERE verification_status = 'approved';

    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. STORAGE BUCKETS (Opsional: jalankan jika bucket belum dibuat lewat dashboard)
INSERT INTO storage.buckets (id, name, public)
VALUES ('alumni-avatars', 'alumni-avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('cohort-memories', 'cohort-memories', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for alumni-avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'alumni-avatars');

CREATE POLICY "Public upload access for alumni-avatars"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'alumni-avatars');

CREATE POLICY "Public read access for cohort-memories"
ON storage.objects FOR SELECT
USING (bucket_id = 'cohort-memories');

CREATE POLICY "Public upload access for cohort-memories"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'cohort-memories');

-- 8. GRANT TABLE & FUNCTION PERMISSIONS FOR API ROLES
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT ON TABLE public.alumni_profiles TO anon, authenticated;
GRANT SELECT ON TABLE public.announcements TO anon, authenticated;
GRANT INSERT ON TABLE public.memory_submissions TO anon, authenticated;
GRANT ALL ON TABLE public.alumni_profiles, public.announcements, public.memory_submissions TO service_role;
GRANT EXECUTE ON FUNCTION public.get_almantara_stats() TO anon, authenticated, service_role;
