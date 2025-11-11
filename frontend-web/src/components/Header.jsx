import { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  Menu,
  X,
  BookOpen,
  User,
  LogOut,
  Settings,
  GraduationCap,
  Heart,
  Award,
  ChevronDown,
  Sparkles,
  Library,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

export default function Header({ onSearch }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, profile, signOut } = useAuth();
  const profileRef = useRef(null);
  const categoriesRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setIsCategoriesOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setIsProfileOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    }
  };

  const openAuthModal = (mode) => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
    setIsMenuOpen(false);
  };

  const categories = [
    { name: 'Web Development', icon: '💻', href: '/?category=web-development' },
    { name: 'Data Science', icon: '📊', href: '/?category=data-science' },
    { name: 'Business', icon: '💼', href: '/?category=business' },
    { name: 'Design', icon: '🎨', href: '/?category=design' },
    { name: 'Mobile Development', icon: '📱', href: '/?category=mobile-development' },
    { name: 'Marketing', icon: '📈', href: '/?category=marketing' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-lg'
            : 'bg-white shadow-md'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4 lg:gap-8">
              <a href="/" className="flex items-center gap-2 group">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent hidden sm:inline">
                  LearnHub
                </span>
              </a>

              <nav className="hidden lg:flex items-center gap-1">
                <div className="relative" ref={categoriesRef}>
                  <button
                    onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                    className="flex items-center gap-1.5 px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors rounded-lg hover:bg-blue-50"
                  >
                    <Library className="w-4 h-4" />
                    Categories
                    <ChevronDown className={`w-4 h-4 transition-transform ${isCategoriesOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isCategoriesOpen && (
                    <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 py-3 animate-slide-up">
                      <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Explore Topics
                      </div>
                      <div className="grid grid-cols-1 gap-1 px-2">
                        {categories.map((category) => (
                          <a
                            key={category.name}
                            href={category.href}
                            className="flex items-center gap-3 px-3 py-2.5 text-gray-700 hover:bg-blue-50 rounded-lg transition-colors group"
                          >
                            <span className="text-2xl">{category.icon}</span>
                            <span className="font-medium group-hover:text-blue-600">{category.name}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {user ? (
                  <>
                    <a
                      href={profile?.role === 'instructor' ? '/dashboard/instructor' : '/dashboard/student'}
                      className="flex items-center gap-1.5 px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors rounded-lg hover:bg-blue-50"
                    >
                      <TrendingUp className="w-4 h-4" />
                      Dashboard
                    </a>
                    <a
                      href="/my-courses"
                      className="flex items-center gap-1.5 px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors rounded-lg hover:bg-blue-50"
                    >
                      <BookOpen className="w-4 h-4" />
                      My Learning
                    </a>
                    {profile?.role === 'student' && (
                      <a
                        href="/wishlist"
                        className="flex items-center gap-1.5 px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors rounded-lg hover:bg-blue-50"
                      >
                        <Heart className="w-4 h-4" />
                        Wishlist
                      </a>
                    )}
                  </>
                ) : (
                  <a
                    href="/#features"
                    className="flex items-center gap-1.5 px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors rounded-lg hover:bg-blue-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    Why LearnHub?
                  </a>
                )}
              </nav>
            </div>

            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl mx-4 lg:mx-8">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses, topics, or instructors..."
                  className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-400"
                />
              </div>
            </form>

            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <button className="hidden sm:flex relative p-2.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                  </button>

                  <div className="relative" ref={profileRef}>
                    <button
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded-xl transition-all"
                    >
                      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center ring-2 ring-transparent hover:ring-blue-200 transition-all">
                        <span className="text-white text-sm font-bold">
                          {profile?.full_name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-gray-600 hidden sm:block" />
                    </button>

                    {isProfileOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-slide-up">
                        <div className="px-4 py-4 bg-gradient-to-r from-blue-50 to-green-50 border-b border-gray-100">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold">
                                {profile?.full_name?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-gray-900 truncate">{profile?.full_name}</p>
                              <p className="text-sm text-gray-600 truncate">{profile?.email}</p>
                            </div>
                          </div>
                        </div>
                        <div className="py-2">
                          <a
                            href={profile?.role === 'instructor' ? '/dashboard/instructor' : '/dashboard/student'}
                            className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 transition-colors group"
                          >
                            <TrendingUp className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                            <span className="font-medium">Dashboard</span>
                          </a>
                          <a
                            href="/my-courses"
                            className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 transition-colors group"
                          >
                            <BookOpen className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                            <span className="font-medium">My Courses</span>
                          </a>
                          {profile?.role === 'student' && (
                            <a
                              href="/achievements"
                              className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 transition-colors group"
                            >
                              <Award className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                              <span className="font-medium">Achievements</span>
                            </a>
                          )}
                          <a
                            href="/profile"
                            className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 transition-colors group"
                          >
                            <User className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                            <span className="font-medium">Profile</span>
                          </a>
                          <a
                            href="/settings"
                            className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 transition-colors group"
                          >
                            <Settings className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                            <span className="font-medium">Settings</span>
                          </a>
                        </div>
                        <div className="border-t border-gray-100 py-2">
                          <button
                            onClick={handleSignOut}
                            className="flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors w-full group"
                          >
                            <LogOut className="w-5 h-5" />
                            <span className="font-medium">Sign Out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <button
                    onClick={() => openAuthModal('signin')}
                    className="px-5 py-2 text-gray-700 hover:text-blue-600 font-semibold transition-colors rounded-lg hover:bg-blue-50"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => openAuthModal('signup')}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all"
                  >
                    Sign Up
                  </button>
                </div>
              )}

              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {isMenuOpen && (
            <div className="lg:hidden border-t border-gray-100 py-4 animate-slide-up">
              <div className="md:hidden mb-4">
                <form onSubmit={handleSearch}>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses..."
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </form>
              </div>

              <nav className="flex flex-col space-y-1">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Categories
                </div>
                {categories.slice(0, 4).map((category) => (
                  <a
                    key={category.name}
                    href={category.href}
                    className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <span className="text-xl">{category.icon}</span>
                    <span className="font-medium">{category.name}</span>
                  </a>
                ))}

                <div className="border-t border-gray-100 mt-2 pt-2">
                  {user ? (
                    <>
                      <a
                        href={profile?.role === 'instructor' ? '/dashboard/instructor' : '/dashboard/student'}
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <TrendingUp className="w-5 h-5" />
                        Dashboard
                      </a>
                      <a
                        href="/my-courses"
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <BookOpen className="w-5 h-5" />
                        My Learning
                      </a>
                      {profile?.role === 'student' && (
                        <a
                          href="/wishlist"
                          className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Heart className="w-5 h-5" />
                          Wishlist
                        </a>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full"
                      >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => openAuthModal('signin')}
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 rounded-lg transition-colors w-full"
                      >
                        <User className="w-5 h-5" />
                        Sign In
                      </button>
                      <button
                        onClick={() => openAuthModal('signup')}
                        className="flex items-center gap-3 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg font-semibold mt-2"
                      >
                        <Sparkles className="w-5 h-5" />
                        Sign Up Free
                      </button>
                    </>
                  )}
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
      />
    </>
  );
}
