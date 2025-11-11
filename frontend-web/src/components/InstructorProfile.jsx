import { useState, useEffect } from 'react';
import { Star, Users, BookOpen, Award, Edit2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import InstructorSpecialties from './InstructorSpecialties';

export default function InstructorProfile({ instructorId, isEditable = false }) {
  const [instructor, setInstructor] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    avgRating: 0,
    totalReviews: 0
  });
  const [editData, setEditData] = useState({
    full_name: '',
    bio: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadInstructor();
  }, [instructorId]);

  const loadInstructor = async () => {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', instructorId)
        .maybeSingle();

      if (profileError) throw profileError;
      if (profileData) {
        setInstructor(profileData);
        setEditData({
          full_name: profileData.full_name,
          bio: profileData.bio || ''
        });

        // Load instructor stats
        const { data: coursesData } = await supabase
          .from('courses')
          .select('id')
          .eq('instructor_id', instructorId)
          .eq('status', 'published');

        const totalCourses = coursesData?.length || 0;

        if (totalCourses > 0) {
          const { data: enrollmentsData } = await supabase
            .from('enrollments')
            .select('id')
            .in('course_id', coursesData?.map(c => c.id) || []);

          const totalStudents = enrollmentsData?.length || 0;

          const { data: reviewsData } = await supabase
            .from('reviews')
            .select('rating')
            .in('course_id', coursesData?.map(c => c.id) || []);

          const avgRating = reviewsData && reviewsData.length > 0
            ? (reviewsData.reduce((sum, r) => sum + r.rating, 0) / reviewsData.length).toFixed(1)
            : 0;

          setStats({
            totalCourses,
            totalStudents,
            avgRating,
            totalReviews: reviewsData?.length || 0
          });
        }
      }
    } catch (error) {
      console.error('Error loading instructor:', error);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update(editData)
        .eq('id', instructorId);

      if (error) throw error;
      setInstructor({ ...instructor, ...editData });
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!instructor) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl shadow-lg p-8 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <input
                  type="text"
                  value={editData.full_name}
                  onChange={(e) => setEditData({ ...editData, full_name: e.target.value })}
                  className="w-full px-4 py-2 text-2xl font-bold bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/70"
                  placeholder="Full name"
                />
                <textarea
                  value={editData.bio}
                  onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                  className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/70 resize-none"
                  placeholder="Tell students about yourself"
                  rows="3"
                />
              </div>
            ) : (
              <>
                <h1 className="text-4xl font-bold mb-2">{instructor.full_name}</h1>
                {instructor.verified && (
                  <div className="inline-flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full mb-4">
                    <Award className="w-4 h-4" />
                    <span>Verified Instructor</span>
                  </div>
                )}
                {instructor.bio && (
                  <p className="text-white/90 text-lg max-w-2xl">{instructor.bio}</p>
                )}
              </>
            )}
          </div>

          {isEditable && (
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="px-4 py-2 bg-white text-green-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 bg-white/20 text-white font-semibold rounded-lg hover:bg-white/30 transition-colors"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-white/20 text-white font-semibold rounded-lg hover:bg-white/30 transition-colors flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.totalCourses}</div>
          <div className="text-sm text-gray-600">Courses Published</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.totalStudents}</div>
          <div className="text-sm text-gray-600">Total Students</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-3xl font-bold text-gray-900">{stats.avgRating}</div>
            <div className="text-yellow-500 flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < Math.floor(stats.avgRating) ? 'fill-current' : ''}`}
                />
              ))}
            </div>
          </div>
          <div className="text-sm text-gray-600 mt-1">({stats.totalReviews} reviews)</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {instructor.verified ? 'Yes' : 'No'}
          </div>
          <div className="text-sm text-gray-600">Verified Status</div>
        </div>
      </div>

      {/* Specialties Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Teaching Specialties</h2>
        {instructor.specialties && instructor.specialties.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {instructor.specialties.map((specialty) => (
              <div
                key={specialty}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 px-4 py-2 rounded-full"
              >
                <span className="font-medium text-gray-900">{specialty}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No specialties added yet</p>
        )}

        {isEditable && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <InstructorSpecialties
              instructorId={instructorId}
              onSpecialtiesChange={(specialties) => {
                setInstructor({ ...instructor, specialties });
              }}
            />
          </div>
        )}
      </div>

      {/* Contact Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
        <h3 className="font-bold text-gray-900 mb-3">Contact</h3>
        <div className="text-gray-700">
          <p className="mb-2">
            <span className="font-semibold">Email:</span> {instructor.email}
          </p>
          {instructor.created_at && (
            <p>
              <span className="font-semibold">Member since:</span>{' '}
              {new Date(instructor.created_at).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
