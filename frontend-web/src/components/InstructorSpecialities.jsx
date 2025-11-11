import { useState, useEffect } from 'react';
import { X, Plus, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function InstructorSpecialties({ instructorId, onSpecialtiesChange }) {
  const [specialties, setSpecialties] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const commonSpecialties = [
    'Web Development',
    'Mobile Development',
    'Data Science',
    'Machine Learning',
    'Python',
    'JavaScript',
    'React',
    'Vue.js',
    'Angular',
    'Node.js',
    'TypeScript',
    'Frontend Development',
    'Backend Development',
    'Full Stack Development',
    'DevOps',
    'Cloud Computing',
    'AWS',
    'Google Cloud',
    'Azure',
    'Docker',
    'Kubernetes',
    'Database Design',
    'SQL',
    'MongoDB',
    'PostgreSQL',
    'UI/UX Design',
    'Graphic Design',
    'Video Production',
    'Digital Marketing',
    'SEO',
    'Content Writing',
    'Business',
    'Project Management',
    'Leadership',
    'Soft Skills',
    'English',
    'Spanish',
    'French',
    'German',
    'Coding',
    'Programming',
    'Java',
    'C++',
    'C#',
    '.NET',
    'PHP',
    'Ruby',
    'Go',
    'Rust',
    'Artificial Intelligence',
    'Blockchain',
    'Cybersecurity',
    'Game Development',
    'Fitness',
    'Yoga',
    'Cooking',
    'Photography',
  ];

  useEffect(() => {
    loadSpecialties();
  }, [instructorId]);

  const loadSpecialties = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('specialties')
        .eq('id', instructorId)
        .maybeSingle();

      if (error) throw error;
      if (data?.specialties) {
        setSpecialties(data.specialties);
      }
    } catch (error) {
      console.error('Error loading specialties:', error);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);

    if (value.length > 0) {
      const filtered = commonSpecialties.filter(
        (spec) =>
          spec.toLowerCase().includes(value.toLowerCase()) &&
          !specialties.includes(spec)
      );
      setSuggestions(filtered.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  };

  const addSpecialty = (specialty) => {
    if (specialties.length >= 5) {
      alert('Maximum 5 specialties allowed');
      return;
    }

    const newSpecialties = [...specialties, specialty];
    setSpecialties(newSpecialties);
    setInputValue('');
    setSuggestions([]);
    saveSpecialties(newSpecialties);
  };

  const removeSpecialty = (specialty) => {
    const newSpecialties = specialties.filter((s) => s !== specialty);
    setSpecialties(newSpecialties);
    saveSpecialties(newSpecialties);
  };

  const saveSpecialties = async (updatedSpecialties) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ specialties: updatedSpecialties })
        .eq('id', instructorId);

      if (error) throw error;
      if (onSpecialtiesChange) {
        onSpecialtiesChange(updatedSpecialties);
      }
    } catch (error) {
      console.error('Error saving specialties:', error);
      alert('Failed to save specialties');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = inputValue.trim();
      if (value && !specialties.includes(value)) {
        addSpecialty(value);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-3">
          Your Teaching Specialties
          <span className="text-gray-600 font-normal text-xs ml-2">
            ({specialties.length}/5 selected)
          </span>
        </label>

        <div className="relative">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                placeholder="Search or type a specialty..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={specialties.length >= 5}
              />

              {suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-10">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => addSpecialty(suggestion)}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 text-gray-400" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => {
                const value = inputValue.trim();
                if (value && !specialties.includes(value)) {
                  addSpecialty(value);
                }
              }}
              disabled={!inputValue.trim() || specialties.length >= 5 || loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </div>

        {specialties.length === 0 && (
          <p className="text-sm text-gray-600 mt-3">
            Add specialties to help students find you and see your expertise.
          </p>
        )}
      </div>

      {specialties.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {specialties.map((specialty) => (
            <div
              key={specialty}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 px-4 py-2 rounded-full"
            >
              <span className="font-medium text-gray-900">{specialty}</span>
              <button
                onClick={() => removeSpecialty(specialty)}
                className="text-gray-500 hover:text-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">Pro tip:</span> Adding specialties helps potential students
          discover your courses faster and builds your instructor profile.
        </p>
      </div>
    </div>
  );
}
