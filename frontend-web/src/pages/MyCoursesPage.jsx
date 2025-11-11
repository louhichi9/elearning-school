import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Star,
  Clock,
  Users,
  Award,
  BookOpen,
  PlayCircle,
  CheckCircle,
  Globe,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (slug) {
      loadCourseData();
    }
  }, [slug, user]);

  const loadCourseData = async () => {
    try {
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select(`
          *,
          instructor:profiles!courses_instructor_id_fkey(id, full_name, avatar_url, bio),
          category:categories(name),
          course_stats(total_students, average_rating, total_reviews)
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (courseError) throw courseError;

      if (courseData) {
        setCourse({
          ...courseData,
          total_students: courseData.course_stats?.[0]?.total_students || 0,
          average_rating: courseData.course_stats?.[0]?.average_rating || 0,
          total_reviews: courseData.course_stats?.[0]?.total_reviews || 0,
        });

        const { data: lessonsData } = await supabase
          .from('lessons')
          .select('*')
          .eq('course_id', courseData.id)
          .order('order_index');

        if (lessonsData) setLessons(lessonsData);

        const { data: reviewsData } = await supabase
          .from('reviews')
          .select(`
            *,
            user:profiles(full_name, avatar_url)
          `)
          .eq('course_id', courseData.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (reviewsData) setReviews(reviewsData);

        if (user) {
          const { data: enrollmentData } = await supabase
            .from('enrollments')
            .select('id')
            .eq('user_id', user.id)
            .eq('course_id', courseData.id)
            .maybeSingle();

          setIsEnrolled(!!enrollmentData);
        }
      }
    } catch (error) {
      console.error('Error loading course:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      alert('Please sign in to enroll in this course');
      return;
    }

    try {
      const { error } = await supabase.from('enrollments').insert([
        {
          user_id: user.id,
          course_id: course.id,
          progress: 0,
        },
      ]);

      if (error) throw error;

      await supabase.rpc('increment', {
        table_name: 'course_stats',
        column_name: 'total_students',
        row_id: course.id,
      });

      setIsEnrolled(true);
      alert('Successfully enrolled in the course!');
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Failed to enroll in course');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Course not found</h2>
          <a href="/" className="text-blue-600 hover:text-blue-700">
            Back to home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="mb-4">
                <span className="bg-blue-500/30 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium">
                  {course.category?.name}
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-4">{course.title}</h1>
              <p className="text-xl text-blue-100 mb-6">{course.description}</p>

              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="font-bold">{course.average_rating?.toFixed(1) || '0.0'}</span>
                  <span className="text-blue-200">({course.total_reviews} reviews)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{course.total_students} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{course.duration_hours}h total</span>
                </div>
              </div>

              {course.instructor && (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-green-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">
                      {course.instructor.full_name?.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-blue-200">Instructor</p>
                    <p className="font-semibold">{course.instructor.full_name}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden sticky top-24">
                <img
                  src={
                    course.thumbnail_url ||
                    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&h=400'
                  }
                  alt={course.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <div className="text-3xl font-bold text-gray-900 mb-4">
                    {course.price === 0 ? 'Free' : `$${course.price}`}
                  </div>

                  {isEnrolled ? (
                    <button className="w-full bg-green-600 text-white py-4 rounded-xl font-semibold mb-4">
                      <CheckCircle className="w-5 h-5 inline mr-2" />
                      Enrolled
                    </button>
                  ) : (
                    <button
                      onClick={handleEnroll}
                      className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 mb-4"
                    >
                      Enroll Now
                    </button>
                  )}

                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center gap-3">
                      <Award className="w-5 h-5 text-gray-400" />
                      <span>Certificate of completion</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-gray-400" />
                      <span>{course.duration_hours} hours on-demand video</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-gray-400" />
                      <span>{course.language}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-gray-400" />
                      <span>{course.level} level</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-2xl shadow-sm p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Course</h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {course.long_description || course.description}
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Content</h2>
                <div className="space-y-3">
                  {lessons.map((lesson, index) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <PlayCircle className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{lesson.title}</h3>
                          {lesson.description && (
                            <p className="text-sm text-gray-600">{lesson.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        {lesson.is_preview && (
                          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                            Preview
                          </span>
                        )}
                        <span>{lesson.duration_minutes} min</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {reviews.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Student Reviews</h2>
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b border-gray-100 last:border-0 pb-6 last:pb-0">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-green-400 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold">
                              {review.user?.full_name?.charAt(0) || 'U'}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold text-gray-900">{review.user?.full_name}</h4>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                            <p className="text-sm text-gray-500 mt-2">
                              {new Date(review.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              {course.instructor && (
                <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Instructor</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-green-400 rounded-full flex items-center justify-center">
                      <span className="text-white text-xl font-bold">
                        {course.instructor.full_name?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{course.instructor.full_name}</h4>
                      <p className="text-sm text-gray-600">Expert Instructor</p>
                    </div>
                  </div>
                  {course.instructor.bio && (
                    <p className="text-gray-700 text-sm leading-relaxed">{course.instructor.bio}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
