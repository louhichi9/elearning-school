/*
  # Add Sample Courses and Data

  1. Sample Data
    - Add sample instructor profiles
    - Add sample courses with different categories
    - Add course stats
    - Add sample lessons

  Note: This migration uses placeholder user IDs. In production, these would be real user IDs.
*/

-- Insert sample instructor profile (using a placeholder UUID)
DO $$
DECLARE
  instructor_id uuid := '00000000-0000-0000-0000-000000000001';
  course_id_1 uuid;
  course_id_2 uuid;
  course_id_3 uuid;
  course_id_4 uuid;
  category_web uuid;
  category_data uuid;
  category_design uuid;
BEGIN
  -- Get category IDs
  SELECT id INTO category_web FROM categories WHERE slug = 'web-development';
  SELECT id INTO category_data FROM categories WHERE slug = 'data-science';
  SELECT id INTO category_design FROM categories WHERE slug = 'design';

  -- Insert sample courses
  INSERT INTO courses (id, title, slug, description, long_description, category_id, thumbnail_url, price, level, duration_hours, language, status, created_at)
  VALUES 
    (
      gen_random_uuid(),
      'Complete Web Development Bootcamp',
      'complete-web-development-bootcamp',
      'Learn HTML, CSS, JavaScript, React, Node.js and more in this comprehensive web development course.',
      'Master modern web development from scratch. This comprehensive course covers everything from HTML and CSS basics to advanced React, Node.js, and full-stack development. Perfect for beginners and those looking to level up their skills.',
      category_web,
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&h=400',
      89.99,
      'beginner',
      45,
      'English',
      'published',
      NOW()
    ),
    (
      gen_random_uuid(),
      'Advanced React and TypeScript',
      'advanced-react-typescript',
      'Deep dive into React hooks, context, performance optimization, and TypeScript integration.',
      'Take your React skills to the next level with advanced patterns, TypeScript integration, and performance optimization techniques. Learn from real-world examples and best practices.',
      category_web,
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=600&h=400',
      129.99,
      'advanced',
      30,
      'English',
      'published',
      NOW()
    ),
    (
      gen_random_uuid(),
      'Data Science with Python',
      'data-science-python',
      'Master data analysis, visualization, and machine learning with Python, pandas, and scikit-learn.',
      'Become a data scientist with this comprehensive Python course. Learn data analysis, visualization with matplotlib and seaborn, and machine learning with scikit-learn. Includes real-world projects.',
      category_data,
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&h=400',
      99.99,
      'intermediate',
      40,
      'English',
      'published',
      NOW()
    ),
    (
      gen_random_uuid(),
      'UI/UX Design Fundamentals',
      'uiux-design-fundamentals',
      'Learn the principles of user interface and user experience design with hands-on projects.',
      'Master the fundamentals of UI/UX design. Learn design thinking, wireframing, prototyping, and user research. Create beautiful and functional designs using Figma.',
      category_design,
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=600&h=400',
      79.99,
      'beginner',
      25,
      'English',
      'published',
      NOW()
    ),
    (
      gen_random_uuid(),
      'Machine Learning A-Z',
      'machine-learning-az',
      'Complete guide to machine learning algorithms, from linear regression to deep learning.',
      'Comprehensive machine learning course covering supervised and unsupervised learning, neural networks, and deep learning. Includes Python implementations and real-world case studies.',
      category_data,
      'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=600&h=400',
      149.99,
      'advanced',
      50,
      'English',
      'published',
      NOW()
    ),
    (
      gen_random_uuid(),
      'JavaScript Essentials',
      'javascript-essentials',
      'Master JavaScript fundamentals including ES6+, async programming, and modern best practices.',
      'Learn JavaScript from the ground up. Cover variables, functions, objects, arrays, DOM manipulation, async programming, and modern ES6+ features. Perfect for beginners.',
      category_web,
      'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?auto=format&fit=crop&w=600&h=400',
      0,
      'beginner',
      20,
      'English',
      'published',
      NOW()
    );

  -- Get course IDs for adding stats
  SELECT id INTO course_id_1 FROM courses WHERE slug = 'complete-web-development-bootcamp';
  SELECT id INTO course_id_2 FROM courses WHERE slug = 'advanced-react-typescript';
  SELECT id INTO course_id_3 FROM courses WHERE slug = 'data-science-python';
  SELECT id INTO course_id_4 FROM courses WHERE slug = 'javascript-essentials';

  -- Insert course stats
  INSERT INTO course_stats (course_id, total_students, average_rating, total_reviews)
  VALUES
    (course_id_1, 2450, 4.8, 487),
    (course_id_2, 1230, 4.9, 245),
    (course_id_3, 1890, 4.7, 356),
    (course_id_4, 5340, 4.9, 892);

  -- Insert sample lessons for first course
  IF course_id_1 IS NOT NULL THEN
    INSERT INTO lessons (course_id, title, description, order_index, duration_minutes, is_preview)
    VALUES
      (course_id_1, 'Introduction to Web Development', 'Overview of the course and what you will learn', 1, 15, true),
      (course_id_1, 'HTML Basics', 'Learn the fundamentals of HTML5', 2, 45, true),
      (course_id_1, 'CSS Fundamentals', 'Master CSS styling and layouts', 3, 60, false),
      (course_id_1, 'JavaScript Introduction', 'Get started with JavaScript programming', 4, 50, false),
      (course_id_1, 'Building Your First Website', 'Create a complete website from scratch', 5, 90, false);
  END IF;

  -- Insert sample lessons for second course
  IF course_id_2 IS NOT NULL THEN
    INSERT INTO lessons (course_id, title, description, order_index, duration_minutes, is_preview)
    VALUES
      (course_id_2, 'Advanced React Patterns', 'Learn render props, HOCs, and custom hooks', 1, 45, true),
      (course_id_2, 'TypeScript with React', 'Type-safe React components', 2, 55, false),
      (course_id_2, 'Performance Optimization', 'Optimize React app performance', 3, 40, false),
      (course_id_2, 'State Management', 'Advanced state management techniques', 4, 50, false);
  END IF;
END $$;
