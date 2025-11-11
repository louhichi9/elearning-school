import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';

export default function CourseFilter({ onFilterChange, isOpen, onToggle }) {
  const [filters, setFilters] = useState({
    category: '',
    courseType: '',
    level: '',
    language: '',
    priceRange: 'all',
    sortBy: 'rating'
  });

  const categories = [
    'Web Development',
    'Mobile Development',
    'Data Science',
    'Machine Learning',
    'UI/UX Design',
    'Digital Marketing',
    'Business',
    'Cybersecurity',
    'Cloud Computing',
    'General'
  ];

  const courseTypes = [
    { value: 'online', label: 'Online Self-Paced' },
    { value: 'live', label: 'Live Sessions' },
    { value: 'hybrid', label: 'Hybrid' }
  ];

  const levels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
    { value: 'all-levels', label: 'All Levels' }
  ];

  const languages = [
    'English',
    'Spanish',
    'French',
    'German',
    'Chinese',
    'Japanese',
    'Portuguese'
  ];

  const priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: 'free', label: 'Free' },
    { value: '0-50', label: '$0 - $50' },
    { value: '50-100', label: '$50 - $100' },
    { value: '100+', label: '$100+' }
  ];

  const sortOptions = [
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'popular', label: 'Most Popular' }
  ];

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const resetFilters = () => {
    const resetData = {
      category: '',
      courseType: '',
      level: '',
      language: '',
      priceRange: 'all',
      sortBy: 'rating'
    };
    setFilters(resetData);
    onFilterChange(resetData);
  };

  const activeFilterCount = Object.values(filters).filter(v => v && v !== 'all' && v !== 'rating').length;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <button
        onClick={onToggle}
        className="w-full md:hidden flex items-center justify-between p-4 border-b border-gray-100"
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900">Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <div className={`${isOpen ? 'block' : 'hidden'} md:block p-6 space-y-6`}>
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center justify-between">
            Category
            {filters.category && (
              <button
                onClick={() => handleFilterChange('category', '')}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                Clear
              </button>
            )}
          </h3>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center justify-between">
            Course Type
            {filters.courseType && (
              <button
                onClick={() => handleFilterChange('courseType', '')}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                Clear
              </button>
            )}
          </h3>
          <div className="space-y-2">
            {courseTypes.map(type => (
              <label key={type.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="courseType"
                  value={type.value}
                  checked={filters.courseType === type.value}
                  onChange={(e) => handleFilterChange('courseType', e.target.value)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-gray-700">{type.label}</span>
              </label>
            ))}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="courseType"
                value=""
                checked={filters.courseType === ''}
                onChange={(e) => handleFilterChange('courseType', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">All Types</span>
            </label>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center justify-between">
            Level
            {filters.level && (
              <button
                onClick={() => handleFilterChange('level', '')}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                Clear
              </button>
            )}
          </h3>
          <div className="space-y-2">
            {levels.map(level => (
              <label key={level.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="level"
                  value={level.value}
                  checked={filters.level === level.value}
                  onChange={(e) => handleFilterChange('level', e.target.value)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-gray-700">{level.label}</span>
              </label>
            ))}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="level"
                value=""
                checked={filters.level === ''}
                onChange={(e) => handleFilterChange('level', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">All Levels</span>
            </label>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center justify-between">
            Language
            {filters.language && (
              <button
                onClick={() => handleFilterChange('language', '')}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                Clear
              </button>
            )}
          </h3>
          <select
            value={filters.language}
            onChange={(e) => handleFilterChange('language', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Languages</option>
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center justify-between">
            Price
            {filters.priceRange !== 'all' && (
              <button
                onClick={() => handleFilterChange('priceRange', 'all')}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                Clear
              </button>
            )}
          </h3>
          <div className="space-y-2">
            {priceRanges.map(range => (
              <label key={range.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="priceRange"
                  value={range.value}
                  checked={filters.priceRange === range.value}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-gray-700">{range.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Sort By</h3>
          <select
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        {activeFilterCount > 0 && (
          <button
            onClick={resetFilters}
            className="w-full py-2 border border-gray-300 text-gray-900 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Reset All Filters
          </button>
        )}
      </div>
    </div>
  );
}
