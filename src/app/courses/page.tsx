'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { collection, getDocs, query, where, orderBy, addDoc, deleteDoc, limit, startAfter, DocumentSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BookOpen,
  Search,
  Filter,
  Clock,
  Users,
  Award,
  Star,
  ExternalLink,
  TrendingUp,
  GraduationCap,
  Briefcase,
  Code,
  Palette,
  Calculator,
  Stethoscope,
  Loader2,
  Heart,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Course, CareerPath } from '@/types';

const categories = ['All', 'Technology', 'Design', 'Business', 'Science', 'Arts', 'Engineering'];
const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const durations = ['All', '1-3 months', '3-6 months', '6-12 months', '1+ years'];

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [careers, setCareers] = useState<CareerPath[]>([]);
  const [filteredCareers, setFilteredCareers] = useState<CareerPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedDuration, setSelectedDuration] = useState('All');
  const [sortBy, setSortBy] = useState('popularity');
  const [bookmarkedCourses, setBookmarkedCourses] = useState<Set<string>>(new Set());
  const [bookmarkedCareers, setBookmarkedCareers] = useState<Set<string>>(new Set());
  const [lastCourseDoc, setLastCourseDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMoreCourses, setHasMoreCourses] = useState(true);
  const [loadingMoreCourses, setLoadingMoreCourses] = useState(false);
  const [careersLoaded, setCareersLoaded] = useState(false);
  const COURSES_PER_PAGE = 30;
  const COURSES_PER_LOAD_MORE = 20;

  const fetchCourseBookmarks = async () => {
    if (!user) return;
    try {
      const bookmarksQuery = query(
        collection(db, 'bookmarks'),
        where('userId', '==', user.uid),
        where('itemType', '==', 'course')
      );
      const bookmarksSnapshot = await getDocs(bookmarksQuery);
      const bookmarkedItemIds = new Set(bookmarksSnapshot.docs.map(doc => doc.data().itemId));
      setBookmarkedCourses(bookmarkedItemIds);
    } catch (error) {
      console.error('Error fetching course bookmarks:', error);
    }
  };

  const fetchCareerBookmarks = async () => {
    if (!user) return;
    try {
      const bookmarksQuery = query(
        collection(db, 'bookmarks'),
        where('userId', '==', user.uid),
        where('itemType', '==', 'career')
      );
      const bookmarksSnapshot = await getDocs(bookmarksQuery);
      const bookmarkedItemIds = new Set(bookmarksSnapshot.docs.map(doc => doc.data().itemId));
      setBookmarkedCareers(bookmarkedItemIds);
    } catch (error) {
      console.error('Error fetching career bookmarks:', error);
    }
  };

  const toggleCourseBookmark = async (course: Course, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) return;

    const isBookmarked = bookmarkedCourses.has(course.id);

    try {
      if (isBookmarked) {
        // Remove bookmark
        const bookmarksQuery = query(
          collection(db, 'bookmarks'),
          where('userId', '==', user.uid),
          where('itemId', '==', course.id),
          where('itemType', '==', 'course')
        );
        const bookmarksSnapshot = await getDocs(bookmarksQuery);

        if (!bookmarksSnapshot.empty) {
          await deleteDoc(bookmarksSnapshot.docs[0].ref);
          setBookmarkedCourses(prev => {
            const newSet = new Set(prev);
            newSet.delete(course.id);
            return newSet;
          });
        }
      } else {
        // Add bookmark
        await addDoc(collection(db, 'bookmarks'), {
          userId: user.uid,
          itemId: course.id,
          itemType: 'course',
          itemData: {
            title: course.name,
            provider: course.provider,
            category: course.category,
            fees: course.fees
          },
          createdAt: new Date()
        });

        setBookmarkedCourses(prev => new Set([...prev, course.id]));
      }
    } catch (error) {
      console.error('Error toggling course bookmark:', error);
    }
  };

  const toggleCareerBookmark = async (career: CareerPath, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) return;

    const isBookmarked = bookmarkedCareers.has(career.id);

    try {
      if (isBookmarked) {
        // Remove bookmark
        const bookmarksQuery = query(
          collection(db, 'bookmarks'),
          where('userId', '==', user.uid),
          where('itemId', '==', career.id),
          where('itemType', '==', 'career')
        );
        const bookmarksSnapshot = await getDocs(bookmarksQuery);

        if (!bookmarksSnapshot.empty) {
          await deleteDoc(bookmarksSnapshot.docs[0].ref);
          setBookmarkedCareers(prev => {
            const newSet = new Set(prev);
            newSet.delete(career.id);
            return newSet;
          });
        }
      } else {
        // Add bookmark
        await addDoc(collection(db, 'bookmarks'), {
          userId: user.uid,
          itemId: career.id,
          itemType: 'career',
          itemData: {
            title: career.title,
            description: career.description,
            averageSalary: career.averageSalary,
            growthProspects: career.growthProspects
          },
          createdAt: new Date()
        });

        setBookmarkedCareers(prev => new Set([...prev, career.id]));
      }
    } catch (error) {
      console.error('Error toggling career bookmark:', error);
    }
  };

  useEffect(() => {
    fetchCourses();
    // Don't fetch careers initially - lazy load when tab is clicked
    fetchCourseBookmarks();
    fetchCareerBookmarks();
  }, [user]);

  useEffect(() => {
    filterCourses();
    filterCareers();
  }, [courses, careers, searchTerm, selectedCategory, selectedLevel, selectedDuration, sortBy]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      // Fetch only first 30 courses for faster initial load
      const coursesQuery = query(
        collection(db, 'courses'),
        limit(COURSES_PER_PAGE)
      );
      const snapshot = await getDocs(coursesQuery);

      const coursesData: Course[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        coursesData.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date()
        } as Course);
      });

      setCourses(coursesData);

      // Set pagination state
      if (snapshot.docs.length > 0) {
        setLastCourseDoc(snapshot.docs[snapshot.docs.length - 1]);
        setHasMoreCourses(snapshot.docs.length === COURSES_PER_PAGE);
      } else {
        setHasMoreCourses(false);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      setSampleCourses();
    } finally {
      setLoading(false);
    }
  };

  const loadMoreCourses = async () => {
    if (!lastCourseDoc || !hasMoreCourses || loadingMoreCourses) return;

    try {
      setLoadingMoreCourses(true);
      const coursesQuery = query(
        collection(db, 'courses'),
        startAfter(lastCourseDoc),
        limit(COURSES_PER_LOAD_MORE)
      );
      const snapshot = await getDocs(coursesQuery);

      const newCourses: Course[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newCourses.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date()
        } as Course);
      });

      setCourses(prev => [...prev, ...newCourses]);

      if (snapshot.docs.length > 0) {
        setLastCourseDoc(snapshot.docs[snapshot.docs.length - 1]);
        setHasMoreCourses(snapshot.docs.length === COURSES_PER_LOAD_MORE);
      } else {
        setHasMoreCourses(false);
      }
    } catch (error) {
      console.error('Error loading more courses:', error);
    } finally {
      setLoadingMoreCourses(false);
    }
  };

  const fetchCareers = async () => {
    if (careersLoaded) return; // Don't fetch if already loaded

    try {
      const careersQuery = query(collection(db, 'careers'), limit(30));
      const snapshot = await getDocs(careersQuery);

      const careersData: CareerPath[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        careersData.push({
          id: doc.id,
          ...data,
        } as CareerPath);
      });

      setCareers(careersData);
      setCareersLoaded(true);
    } catch (error) {
      console.error('Error fetching careers:', error);
      setSampleCareers();
    }
  };

  // Handle tab change to lazy load careers
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === 'careers' && !careersLoaded) {
      fetchCareers();
    }
  };

  const setSampleCourses = () => {
    const sampleCourses: Course[] = [
      {
        id: 'course-1',
        name: 'Full Stack Web Development',
        shortName: 'FSWD',
        description: 'Complete web development course covering frontend and backend technologies',
        duration: '6 months',
        eligibility: '12th pass or equivalent',
        stream: ['science', 'commerce'],
        subjects: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'React'],
        skills: ['Programming', 'Problem Solving', 'Web Design'],
        level: 'Intermediate',
        category: 'Technology',
        provider: 'TechEd Institute',
        rating: 4.8,
        studentsEnrolled: 15420,
        fees: 25000,
        mode: 'Online',
        courseLink: 'https://www.udemy.com/course/full-stack-web-development/',
        certification: true,
        careerProspects: ['Full Stack Developer', 'Frontend Developer', 'Backend Developer'],
        careerPaths: [],
        syllabus: [],
        prerequisites: ['Basic computer knowledge'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'course-2',
        name: 'Digital Marketing Mastery',
        shortName: 'DMM',
        description: 'Comprehensive digital marketing course covering all major platforms and strategies',
        duration: '4 months',
        eligibility: 'Graduate in any field',
        stream: ['commerce', 'arts'],
        subjects: ['SEO', 'Social Media Marketing', 'Google Ads', 'Content Marketing'],
        skills: ['Marketing', 'Analytics', 'Content Creation'],
        level: 'Beginner',
        category: 'Business',
        provider: 'Marketing Pro Academy',
        rating: 4.6,
        studentsEnrolled: 8750,
        fees: 18000,
        mode: 'Hybrid',
        courseLink: 'https://www.coursera.org/specializations/digital-marketing',
        certification: true,
        careerProspects: ['Digital Marketing Specialist', 'SEO Expert', 'Social Media Manager'],
        careerPaths: [],
        syllabus: [],
        prerequisites: ['Basic internet knowledge'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    setCourses(sampleCourses);
  };

  const setSampleCareers = () => {
    const sampleCareers: CareerPath[] = [
      {
        id: 'career-1',
        title: 'Software Engineer',
        description: 'Design, develop, and maintain software applications and systems',
        courseId: 'course-1',
        jobRoles: [
          {
            title: 'Frontend Developer',
            description: 'Build user interfaces and user experiences',
            salaryRange: { min: 300000, max: 800000 },
            companies: ['Google', 'Microsoft', 'Amazon', 'Netflix'],
            requirements: ['React/Angular', 'JavaScript', 'CSS', 'HTML']
          }
        ],
        higherEducation: ['M.Tech in Computer Science', 'MS in Software Engineering'],
        governmentExams: ['ISRO', 'DRDO', 'BARC'],
        averageSalary: { min: 400000, max: 1200000 },
        growthProspects: 'Excellent growth with opportunities to become Tech Lead, Architect, or CTO',
        requiredSkills: ['Programming', 'Problem Solving', 'System Design', 'Teamwork']
      },
      {
        id: 'career-2',
        title: 'Digital Marketing Specialist',
        description: 'Plan and execute digital marketing campaigns across various platforms',
        courseId: 'course-2',
        jobRoles: [
          {
            title: 'SEO Specialist',
            description: 'Optimize websites for search engines',
            salaryRange: { min: 250000, max: 600000 },
            companies: ['HubSpot', 'Moz', 'SEMrush', 'Ahrefs'],
            requirements: ['SEO Tools', 'Analytics', 'Content Strategy']
          }
        ],
        higherEducation: ['MBA in Marketing', 'Masters in Digital Marketing'],
        governmentExams: ['UPSC', 'State Marketing Boards'],
        averageSalary: { min: 300000, max: 800000 },
        growthProspects: 'Good growth opportunities to Marketing Manager, CMO roles',
        requiredSkills: ['Marketing Strategy', 'Analytics', 'Communication', 'Creativity']
      }
    ];
    setCareers(sampleCareers);
  };

  const filterCourses = () => {
    let filtered = [...courses];

    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (course.category && course.category.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    if (selectedLevel !== 'All') {
      filtered = filtered.filter(course => course.level === selectedLevel);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popularity':
          return (b.studentsEnrolled || 0) - (a.studentsEnrolled || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredCourses(filtered);
  };

  const filterCareers = () => {
    let filtered = [...careers];

    if (searchTerm) {
      filtered = filtered.filter(career =>
        career.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        career.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        career.requiredSkills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    filtered.sort((a, b) => {
      return (b.averageSalary.max || 0) - (a.averageSalary.max || 0);
    });

    setFilteredCareers(filtered);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Technology': return <Code className="h-5 w-5" />;
      case 'Design': return <Palette className="h-5 w-5" />;
      case 'Business': return <Briefcase className="h-5 w-5" />;
      case 'Science': return <Calculator className="h-5 w-5" />;
      case 'Arts': return <BookOpen className="h-5 w-5" />;
      case 'Engineering': return <GraduationCap className="h-5 w-5" />;
      default: return <BookOpen className="h-5 w-5" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-green-100 text-green-800 border-green-200';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Advanced': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSelectedDuration('All');
  };

  const activeFiltersCount = [
    searchTerm,
    selectedCategory !== 'All' ? selectedCategory : '',
    selectedLevel !== 'All' ? selectedLevel : '',
    selectedDuration !== 'All' ? selectedDuration : ''
  ].filter(Boolean).length;

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Courses</h2>
              <p className="text-gray-600">Please wait while we fetch the latest courses...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
        <Navbar />

        {/* Hero Section with Gradient */}
        <div className="bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-white py-12 sm:py-16 mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <BookOpen className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 opacity-90" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
                Explore Courses & Careers
              </h1>
              <p className="text-lg sm:text-xl text-purple-100 max-w-2xl mx-auto">
                Discover your path to success with personalized recommendations
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8 -mt-16 relative z-10"
          >
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 hover:border-purple-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{courses.length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Total Courses</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{careers.length || '10+'}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Career Paths</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Users className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                    {Math.round(courses.reduce((sum, course) => sum + (course.studentsEnrolled || 0), 0) / 1000)}K+
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600">Students Enrolled</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 hover:border-orange-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Star className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                    {courses.length > 0 ? (courses.reduce((sum, course) => sum + (course.rating || 0), 0) / courses.length).toFixed(1) : '4.5'}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600">Average Rating</p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          {/* Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-6"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center">
                <Sparkles className="h-6 w-6 md:h-8 md:w-8 mr-2 md:mr-3 text-purple-600" />
                Browse {activeTab === 'courses' ? 'Courses' : 'Careers'}
              </h2>
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {/* Search */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm flex-1 sm:flex-initial">
                  <Search className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none text-sm w-full sm:w-32 md:w-48"
                  />
                </div>
                {/* Category Filter */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm">
                  <Filter className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap">Category:</span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                {/* Level Filter */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm">
                  <Filter className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap">Level:</span>
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm"
                  >
                    {levels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                {/* Sort */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm">
                  <TrendingUp className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm"
                  >
                    <option value="popularity">Popular</option>
                    <option value="rating">Rating</option>
                    <option value="name">Name</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Tabs for Courses and Careers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto bg-white border-2 border-purple-200 p-1 w-full h-12">
                <TabsTrigger
                  value="courses"
                  className="flex items-center data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Courses ({filteredCourses.length})
                </TabsTrigger>
                <TabsTrigger
                  value="careers"
                  className="flex items-center data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white"
                >
                  <Briefcase className="h-4 w-4 mr-2" />
                  Careers ({filteredCareers.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="courses">
                {filteredCourses.length === 0 ? (
                  <Card className="p-12 text-center">
                    <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses found</h3>
                    <p className="text-gray-600 mb-4">
                      Try adjusting your search criteria or filters to find more courses.
                    </p>
                    {activeFiltersCount > 0 && (
                      <Button onClick={clearFilters}>
                        Clear all filters
                      </Button>
                    )}
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {filteredCourses.map((course, index) => (
                      <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.5 }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="cursor-pointer"
                        onClick={() => window.location.href = `/courses/${course.id}`}
                      >
                        <Card className="h-full bg-white border-2 border-gray-200 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                          <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500"></div>

                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between mb-2">
                              <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1">
                                {course.name}
                              </CardTitle>
                              <div className="text-2xl font-black bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent ml-2">
                                {Math.round((course.rating || 4) * 20)}%
                              </div>
                            </div>
                            <Badge className="bg-blue-100 text-blue-800 border-blue-300 w-fit">
                              ⭐ {(course.rating || 4) >= 4.5 ? 'Great Course' : 'Good Course'}
                            </Badge>
                          </CardHeader>

                          <CardContent className="flex-1 flex flex-col space-y-4">
                            <p className="text-sm text-gray-600 line-clamp-2">{course.description}</p>

                            <div className="space-y-1 flex-1">
                              <h4 className="text-xs font-semibold text-gray-700 mb-2">Course Details:</h4>
                              <div className="flex items-start text-xs text-gray-600">
                                <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-blue-500 flex-shrink-0" />
                                <span className="line-clamp-1">Duration: {course.duration}</span>
                              </div>
                              <div className="flex items-start text-xs text-gray-600">
                                <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-blue-500 flex-shrink-0" />
                                <span className="line-clamp-1">Level: {course.level || 'Beginner'}</span>
                              </div>
                              <div className="flex items-start text-xs text-gray-600">
                                <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-blue-500 flex-shrink-0" />
                                <span className="line-clamp-1">{course.studentsEnrolled?.toLocaleString()} students enrolled</span>
                              </div>
                              {course.certification && (
                                <div className="flex items-start text-xs text-gray-600">
                                  <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-blue-500 flex-shrink-0" />
                                  <span className="line-clamp-1">Certificate provided</span>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto">
                              <Badge className="bg-gray-100 text-gray-700 border-gray-300">
                                {course.provider}
                              </Badge>
                              <span className="text-sm font-bold text-green-600">
                                ₹{((course.fees || 0) / 1000).toFixed(0)}K
                              </span>
                            </div>

                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                window.location.href = `/courses/${course.id}`;
                              }}
                              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border-0 mt-auto"
                            >
                              View Course
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="careers">
                {filteredCareers.length === 0 ? (
                  <Card className="p-12 text-center">
                    <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No career paths found</h3>
                    <p className="text-gray-600 mb-4">
                      Try adjusting your search criteria to find more career paths.
                    </p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {filteredCareers.map((career, index) => (
                      <motion.div
                        key={career.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.5 }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="cursor-pointer"
                        onClick={() => window.location.href = `/careers/${career.id}`}
                      >
                        <Card className="h-full bg-white border-2 border-gray-200 hover:border-green-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                          <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500"></div>

                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between mb-2">
                              <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1">
                                {career.title}
                              </CardTitle>
                              <div className="text-2xl font-black bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent ml-2">
                                90%
                              </div>
                            </div>
                            <Badge className="bg-green-100 text-green-800 border-green-300 w-fit">
                              🎯 Top Career
                            </Badge>
                          </CardHeader>

                          <CardContent className="flex-1 flex flex-col space-y-4">
                            <p className="text-sm text-gray-600 line-clamp-2">{career.description}</p>

                            <div className="space-y-1 flex-1">
                              <h4 className="text-xs font-semibold text-gray-700 mb-2">Why recommended:</h4>
                              {career.requiredSkills && career.requiredSkills.slice(0, 3).map((skill, idx) => (
                                <div key={idx} className="flex items-start text-xs text-gray-600">
                                  <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-green-500 flex-shrink-0" />
                                  <span className="line-clamp-1">{skill}</span>
                                </div>
                              ))}
                              {(!career.requiredSkills || career.requiredSkills.length === 0) && (
                                <>
                                  <div className="flex items-start text-xs text-gray-600">
                                    <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-green-500 flex-shrink-0" />
                                    <span className="line-clamp-1">High growth potential</span>
                                  </div>
                                  <div className="flex items-start text-xs text-gray-600">
                                    <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-green-500 flex-shrink-0" />
                                    <span className="line-clamp-1">Competitive salary</span>
                                  </div>
                                  <div className="flex items-start text-xs text-gray-600">
                                    <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-green-500 flex-shrink-0" />
                                    <span className="line-clamp-1">Multiple job opportunities</span>
                                  </div>
                                </>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto">
                              <Badge className="bg-gray-100 text-gray-700 border-gray-300">
                                {career.jobRoles?.length || 5}+ roles
                              </Badge>
                              <span className="text-sm font-bold text-green-600">
                                ₹{(career.averageSalary.min / 100000).toFixed(1)}L-{(career.averageSalary.max / 100000).toFixed(1)}L
                              </span>
                            </div>

                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                window.location.href = `/careers/${career.id}`;
                              }}
                              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white border-0 mt-auto"
                            >
                              Explore Career
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  );
}