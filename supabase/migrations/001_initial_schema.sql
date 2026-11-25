-- DEVCON Kids Inventory Hub - Initial Schema

-- Enum types
CREATE TYPE kit_ownership AS ENUM ('permanent', 'hq_loaned', 'lgu_donated');
CREATE TYPE kit_condition AS ENUM ('good', 'fair', 'needs_repair', 'missing_lost', 'decommissioned');
CREATE TYPE loan_status AS ENUM ('on_loan', 'overdue', 'returned');
CREATE TYPE user_role AS ENUM ('admin', 'coordinator', 'viewer');

-- Chapters
CREATE TABLE chapters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  region TEXT,
  coordinator_name TEXT,
  coordinator_email TEXT,
  is_hq BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Users (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role DEFAULT 'viewer',
  chapter_id UUID REFERENCES chapters(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Kits (the core entity)
CREATE TABLE kits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  chapter_id UUID NOT NULL REFERENCES chapters(id),
  ownership_type kit_ownership NOT NULL,
  kit_code TEXT,
  kit_name TEXT NOT NULL,
  category TEXT,
  quantity INTEGER DEFAULT 1,
  condition kit_condition DEFAULT 'good',
  storage_location TEXT,
  photo_urls TEXT[] DEFAULT '{}',
  notes TEXT,
  donor_name TEXT,
  date_donated DATE,
  date_acquired DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Loans (tracks HQ <-> Chapter kit movements)
CREATE TABLE loans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  kit_id UUID NOT NULL REFERENCES kits(id) ON DELETE CASCADE,
  from_chapter_id UUID NOT NULL REFERENCES chapters(id),
  to_chapter_id UUID NOT NULL REFERENCES chapters(id),
  purpose TEXT,
  date_sent DATE NOT NULL,
  expected_return DATE,
  actual_return DATE,
  status loan_status DEFAULT 'on_loan',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Audit log (immutable append-only)
CREATE TABLE audit_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  changes JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_kits_chapter ON kits(chapter_id);
CREATE INDEX idx_kits_ownership ON kits(ownership_type);
CREATE INDEX idx_kits_category ON kits(category);
CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_loans_kit ON loans(kit_id);
CREATE INDEX idx_audit_record ON audit_log(record_id);

-- Enable RLS
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE kits ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Chapters: everyone can read
CREATE POLICY "chapters_select" ON chapters FOR SELECT USING (true);
CREATE POLICY "chapters_modify" ON chapters FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- Profiles: users can read all, update own
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (id = auth.uid());

-- Kits: everyone can read
CREATE POLICY "kits_select" ON kits FOR SELECT USING (true);
CREATE POLICY "kits_modify_admin" ON kits FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
CREATE POLICY "kits_modify_coordinator" ON kits FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'coordinator' AND profiles.chapter_id = kits.chapter_id)
);

-- Loans: everyone can read
CREATE POLICY "loans_select" ON loans FOR SELECT USING (true);
CREATE POLICY "loans_modify" ON loans FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND (
    profiles.role = 'admin' OR
    (profiles.role = 'coordinator' AND (profiles.chapter_id = loans.from_chapter_id OR profiles.chapter_id = loans.to_chapter_id))
  ))
);

-- Audit log: everyone can read, only system inserts (via service role)
CREATE POLICY "audit_select" ON audit_log FOR SELECT USING (true);

-- Seed chapters
INSERT INTO chapters (name, region, is_hq) VALUES
  ('Manila', 'NCR', false),
  ('Laguna', 'Luzon', false),
  ('Pampanga', 'Luzon', false),
  ('Legazpi', 'Luzon', false),
  ('Iloilo', 'Visayas', false),
  ('Cebu', 'Visayas', false),
  ('Bukidnon', 'Mindanao', false),
  ('Davao', 'Mindanao', false),
  ('Iligan', 'Mindanao', false),
  ('HQ', NULL, true);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER kits_updated_at BEFORE UPDATE ON kits
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER loans_updated_at BEFORE UPDATE ON loans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER chapters_updated_at BEFORE UPDATE ON chapters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
