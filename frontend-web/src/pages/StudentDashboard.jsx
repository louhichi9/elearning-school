import { useState, useEffect } from 'react';
import {
  BookOpen,
  TrendingUp,
  Award,
  Clock,
  Target,
  Calendar,
  CheckCircle,
  PlayCircle,
  Flame,
  Trophy,
  Star,
  BarChart3,
  ArrowRight,
  Zap
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    inProgress: 0,
    completed: 0,
    totalHours: 0,
    streak: 7,
    certificates: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, profile } = useAuth();

  useEffect(() => {
    if (user) {
      loadStudentData();
    }
  }, [user]);

  const loadStudentData = async () => {
    try {
      const { data: enrollmentsData, error } = await supabase
        .from('enrollments')
        .select(`
          *,
          course:courses(
            *,
            instructor:profiles!courses_instructor_id_fkey(full_name),
            course_stats(average_rating, total_reviews)
          )
        `)
        .eq('user_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (error) throw error;

      if (enrollmentsData) {
        const enrichedEnrollments = enrollmentsData.map((e) => ({
          ...e,
          course: {
            ...e.course,
            average_rating: e.course.course_stats?.[0]?.average_rating || 0,
            total_reviews: e.course.course_stats?.[0]?.total_reviews || 0
          }
        }));

        setEnrollments(enrichedEnrollments);

        const completed = enrichedEnrollments.filter(e => e.progress === 100).length;
        const inProgress = enrichedEnrollments.filter(e => e.progress > 0 && e.progress < 100).length;
        const totalHours = enrichedEnrollments.reduce((sum, e) => sum + (e.course.duration_hours || 0), 0);

        setStats({
          totalCourses: enrichedEnrollments.length,
          inProgress,
          completed,
          totalHours,
          streak: 7,
          certificates: completed
        });

        setRecentActivity([
          { type: 'completed', text: 'Completed lesson: Introduction to React', time: '2 hours ago', icon: CheckCircle, color: 'green' },
          { type: 'started', text: 'Started new course: Advanced TypeScript', time: '1 day ago', icon: PlayCircle, color: 'blue' },
          { type: 'achievement', text: 'Earned achievement: 7 day streak', time: '2 days ago', icon: Flame, color: 'orange' }
        ]);
      }
    } catch (error) {
      console.error('Error loading student data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const continueLearning = enrollments.filter(e => e.progress > 0 && e.progress < 100).slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                Welcome back, {profile?.full_name?.split(' ')[0]}!
              </h1>
              <p className="text-gray-600 mt-2">Ready to continue your learning journey?</p>
            </div>
            <div className="hidden md:flex items-center gap-3 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-2xl shadow-lg">
              <Flame className="w-6 h-6" />
              <div>
                <div className="text-2xl font-bold">{stats.streak}</div>
                <div className="text-xs opacity-90">Day Streak</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <TrendingUp className="w-5 h-5 opacity-75" />
            </div>
            <div className="text-3xl font-bold mb-1">{stats.totalCourses}</div>
            <div className="text-blue-100 text-sm">Enrolled Courses</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <Zap className="w-5 h-5 opacity-75" />
            </div>
            <div className="text-3xl font-bold mb-1">{stats.inProgress}</div>
            <div className="text-yellow-100 text-sm">In Progress</div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
              <Trophy className="w-5 h-5 opacity-75" />
            </div>
            <div className="text-3xl font-bold mb-1">{stats.completed}</div>
            <div className="text-green-100 text-sm">Completed</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <BarChart3 className="w-5 h-5 opacity-75" />
            </div>
            <div className="text-3xl font-bold mb-1">{stats.totalHours}h</div>
            <div className="text-purple-100 text-sm">Learning Time</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 space-y-6">
            {continueLearning.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Continue Learning</h2>
                  <a href="/my-courses" className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 text-sm">
                    View All
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <div className="space-y-4">
                  {continueLearning.map((enrollment) => (
                    <div
                      key={enrollment.id}
                      className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="flex gap-4">
                        <img
                          src={enrollment.course.thumbnail_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=150&h=100'}
                          alt={enrollment.course.title}
                          className="w-32 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                            {enrollment.course.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-3">
                            {enrollment.course.instructor?.full_name}
                          </p>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                              <span>{enrollment.progress}% complete</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {enrollment.course.duration_hours}h
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-blue-600 to-green-600 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${enrollment.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Learning Progress</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Overall Completion</span>
                    <span className="font-semibold text-gray-900">
                      {stats.totalCourses > 0 ? Math.round((stats.completed / stats.totalCourses) * 100) : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-green-500 to-emerald-600 h-3 rounded-full transition-all"
                      style={{ width: `${stats.totalCourses > 0 ? (stats.completed / stats.totalCourses) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4">
                  <div className="text-center p-4 bg-blue-50 rounded-xl">
                    <div className="text-2xl font-bold text-blue-600">{stats.totalCourses}</div>
                    <div className="text-xs text-gray-600 mt-1">Total</div>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-xl">
                    <div className="text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
                    <div className="text-xs text-gray-600 mt-1">Active</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-xl">
                    <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                    <div className="text-xs text-gray-600 mt-1">Done</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-600 to-green-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm opacity-90">Achievements</div>
                  <div className="text-2xl font-bold">{stats.certificates}</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm bg-white/10 rounded-lg p-2">
                  <Trophy className="w-4 h-4" />
                  <span>Course Completion Master</span>
                </div>
                <div className="flex items-center gap-2 text-sm bg-white/10 rounded-lg p-2">
                  <Flame className="w-4 h-4" />
                  <span>7 Day Learning Streak</span>
                </div>
                <div className="flex items-center gap-2 text-sm bg-white/10 rounded-lg p-2">
                  <Star className="w-4 h-4" />
                  <span>First Course Complete</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Recent Activity
              </h2>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => {
                  const Icon = activity.icon;
                  const colorClasses = {
                    green: 'bg-green-100 text-green-600',
                    blue: 'bg-blue-100 text-blue-600',
                    orange: 'bg-orange-100 text-orange-600'
                  };

                  return (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`w-8 h-8 ${colorClasses[activity.color]} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{activity.text}</p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-bold text-gray-900">Weekly Goal</div>
                  <div className="text-sm text-gray-600">5 hours</div>
                </div>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Progress</span>
                  <span className="font-semibold text-gray-900">3.5 / 5 hours</span>
                </div>
                <div className="w-full bg-yellow-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full"
                    style={{ width: '70%' }}
                  ></div>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-3">
                You're doing great! Just 1.5 more hours to reach your goal.
              </p>
            </div>
          </div>
        </div>

        {enrollments.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Start Your Learning Journey</h3>
            <p className="text-gray-600 mb-6">Enroll in courses to see your progress here</p>
            <a
              href="/"
              className="inline-block bg-gradient-to-r from-blue-600 to-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Browse Courses
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
