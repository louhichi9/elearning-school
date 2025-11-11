/*
  # Add Instructor Specialties and Online Course Features

  1. New Columns for Profiles Table
    - `specialties` (text array) - Teaching specialties/categories (e.g., ['Web Development', 'React', 'Node.js'])
    - `bio` (text) - Instructor bio/description
    - `verified` (boolean) - Whether instructor is verified

  2. New Columns for Courses Table
    - `category` (text) - Course category for filtering
    - `course_type` (text) - Type of course ('online', 'hybrid', 'live')
    - `language` (text) - Course language
    - `prerequisites` (text array) - Required prior knowledge
    - `learning_outcomes` (text array) - What students will learn
    - `is_active` (boolean) - Whether course is active/accepting enrollments

  3. New Tables
    - `course_specialties` - Junction table linking courses to specialties for better filtering

  4. Security
    - Enable RLS on all tables
    - Add policies for reading public course data
    - Add policies for instructors to manage own courses
*/

-- Add columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'specialties'
  ) THEN
    ALTER TABLE profiles ADD COLUMN specialties text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'bio'
  ) THEN
    ALTER TABLE profiles ADD COLUMN bio text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'verified'
  ) THEN
    ALTER TABLE profiles ADD COLUMN verified boolean DEFAULT false;
  END IF;
END $$;

-- Add columns to courses table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'category'
  ) THEN
    ALTER TABLE courses ADD COLUMN category text DEFAULT 'General';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'course_type'
  ) THEN
    ALTER TABLE courses ADD COLUMN course_type text DEFAULT 'online' CHECK (course_type IN ('online', 'hybrid', 'live'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'language'
  ) THEN
    ALTER TABLE courses ADD COLUMN language text DEFAULT 'English';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'prerequisites'
  ) THEN
    ALTER TABLE courses ADD COLUMN prerequisites text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'learning_outcomes'
  ) THEN
    ALTER TABLE courses ADD COLUMN learning_outcomes text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'is_active'
  ) THEN
    ALTER TABLE courses ADD COLUMN is_active boolean DEFAULT true;
  END IF;
END $$;

-- Create course_specialties junction table if it doesn't exist
CREATE TABLE IF NOT EXISTS course_specialties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  specialty text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(course_id, specialty)
);

-- Enable RLS on course_specialties
ALTER TABLE course_specialties ENABLE ROW LEVEL SECURITY;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_course_specialties_course_id ON course_specialties(course_id);
CREATE INDEX IF NOT EXISTS idx_course_specialties_specialty ON course_specialties(specialty);

-- RLS Policy: Allow viewing course specialties for published courses
CREATE POLICY "Anyone can view specialties for published courses"
  ON course_specialties FOR SELECT
  TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM courses c
      WHERE c.id = course_specialties.course_id
      AND c.status = 'published'
    )
  );

-- RLS Policy: Instructors can manage specialties for their own courses
CREATE POLICY "Instructors can manage specialties for own courses"
  ON course_specialties FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses c
      WHERE c.id = course_specialties.course_id
      AND c.instructor_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses c
      WHERE c.id = course_specialties.course_id
      AND c.instructor_id = auth.uid()
    )
  );
