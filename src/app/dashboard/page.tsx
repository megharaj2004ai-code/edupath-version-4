'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BookOpen,
  GraduationCap,
  Building2,
  Trophy,
  Target,
  Brain,
  Bookmark,
  Zap,
  Activity,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Loader2,
  TrendingUp,
  Briefcase,
  Calendar,
  Clock,
  Award,
  BarChart3,
  BookmarkPlus,
  BookmarkCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, limit, orderBy, addDoc, deleteDoc, doc } from 'firebase/firestore';
import Timeline from '@/components/Timeline';
import AIRecommendations from '@/components/AIRecommendations';
import { TimelineEvent } from '@/types';

// Type definitions
interface Course {
  id: string;
  name: string;
  shortName?: string;
  description: string;
  duration: string;
  eligibility?: string;
  stream: string[];
  fees?: number;
  rating: number;
  provider?: string;
}

interface College {
  id: string;
  name: string;
  location: {
    city: string;
    state: string;
    district?: string;
  };
  coursesOffered?: Course[];
  facilities?: string[];
  rating: number;
  isGovernment?: boolean;
}

interface CareerPath {
  id: string;
  title: string;
  description: string;
  averageSalary?: {
    min: number;
    max: number;
  };
  requiredSkills?: string[];
  jobRoles?: any[];
}

interface QuizResultAnalysis {
  primaryField: string;
  secondaryField: string;
  strengths: string[];
  personality: string;
  recommendedStreams: string[];
  scores: {
    analytical: number;
    creative: number;
    technical: number;
    social: number;
  };
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  score: number;
  reasons: string[];
  type: 'college' | 'course' | 'career';
  data: any;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizAnalysis, setQuizAnalysis] = useState<QuizResultAnalysis | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  const [suggestedColleges, setSuggestedColleges] = useState<College[]>([]);
  const [careerPaths, setCareerPaths] = useState<CareerPath[]>([]);
  const [activeTab, setActiveTab] = useState('colleges');
  const [dashboardStats, setDashboardStats] = useState({
    totalApplications: 0,
    bookmarkedItems: 0,
    completedEvents: 0,
    upcomingDeadlines: 0
  });
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  // Analyze user's quiz results
  const analyzeQuizResults = (quizResults: any): QuizResultAnalysis | null => {
    if (!quizResults) return null;

    const scores = quizResults.scores || {};

    if (Object.keys(scores).length > 0) {
      const sortedStreams = Object.entries(scores)
        .sort(([, a], [, b]) => (b as number) - (a as number));

      const primaryStream = sortedStreams[0]?.[0] || 'science';
      const secondaryStream = sortedStreams[1]?.[0] || 'commerce';

      const streamToFieldMap: Record<string, string> = {
        'science': 'Engineering',
        'engineering': 'Engineering',
        'medical': 'Medical',
        'business': 'Business',
        'commerce': 'Business',
        'arts': 'Arts',
        'humanities': 'Arts'
      };

      const primaryField = streamToFieldMap[primaryStream] || 'Engineering';
      const secondaryField = streamToFieldMap[secondaryStream] || 'Business';

      let personality = 'Analytical';
      if (scores.arts > scores.science && scores.arts > scores.commerce) {
        personality = 'Creative';
      } else if (scores.business > scores.science || scores.commerce > scores.science) {
        personality = 'Social';
      }

      const strengths = Object.entries(scores)
        .filter(([, score]) => (score as number) > 60)
        .map(([stream]) => stream.charAt(0).toUpperCase() + stream.slice(1))
        .slice(0, 3);

      return {
        primaryField,
        secondaryField,
        strengths,
        personality,
        recommendedStreams: Object.keys(scores).filter(stream => scores[stream] > 50),
        scores: {
          analytical: scores.science || scores.engineering || 70,
          creative: scores.arts || scores.design || 60,
          technical: scores.engineering || scores.science || 65,
          social: scores.business || scores.commerce || 55
        }
      };
    }

    return null;
  };

  // Fetch courses based on quiz field
  const fetchRecommendedCourses = async (primaryField: string) => {
    try {
      console.log('🔍 Fetching courses for field:', primaryField);
      const coursesQuery = query(
        collection(db, 'courses'),

        limit(50)
      );
      const coursesSnapshot = await getDocs(coursesQuery);
      let allCourses = coursesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Course));

      console.log('📚 Total courses from DB:', allCourses.length);
      console.log('📚 Sample course:', allCourses[0]);

      const filteredCourses = allCourses.filter(course => {
        const courseName = course.name?.toLowerCase() || '';
        const courseDescription = course.description?.toLowerCase() || '';
        const courseStream = Array.isArray(course.stream) ?
          course.stream.join(' ').toLowerCase() :
          String(course.stream || '').toLowerCase();
        const fieldLower = primaryField.toLowerCase();
        const searchText = `${courseName} ${courseDescription} ${courseStream}`;

        if (fieldLower === 'engineering') {
          return searchText.includes('engineering') || searchText.includes('technology') ||
            searchText.includes('computer') || searchText.includes('b.tech');
        }
        if (fieldLower === 'medical') {
          return searchText.includes('medical') || searchText.includes('medicine') ||
            searchText.includes('mbbs') || searchText.includes('healthcare');
        }
        if (fieldLower === 'business') {
          return searchText.includes('business') || searchText.includes('management') ||
            searchText.includes('commerce') || searchText.includes('bba');
        }
        if (fieldLower === 'arts') {
          return searchText.includes('arts') || searchText.includes('design') ||
            searchText.includes('creative') || searchText.includes('bfa');
        }
        return true;
      });

      console.log('📚 Filtered courses:', filteredCourses.length);

      const finalCourses = filteredCourses.length > 0 ? filteredCourses.slice(0, 6) : allCourses.slice(0, 6);
      console.log('📚 Final courses to set:', finalCourses.length);
      setRecommendedCourses(finalCourses);

      // Also populate recommendations array for All Recommendations tabs
      const courseRecommendations: Recommendation[] = finalCourses.slice(0, 5).map((course, index) => ({
        id: course.id,
        type: 'course' as const,
        title: course.name,
        description: course.description || '',
        score: 85 - (index * 5), // Descending scores
        reasons: [
          `Matches your ${primaryField} interest`,
          course.rating ? `High rating: ${course.rating}/5` : 'Quality course',
          course.duration ? `Duration: ${course.duration}` : 'Flexible duration'
        ],
        data: course
      }));

      setRecommendations(prev => [
        ...prev.filter(r => r.type !== 'course'),
        ...courseRecommendations
      ]);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setRecommendedCourses([]);
    }
  };

  // Fetch colleges based on quiz field
  const fetchSuggestedColleges = async (primaryField: string) => {
    try {
      console.log('🔍 Fetching colleges for field:', primaryField);
      const collegesQuery = query(
        collection(db, 'colleges'),

        limit(50)
      );
      const collegesSnapshot = await getDocs(collegesQuery);
      const allColleges = collegesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as College));

      console.log('🏛️ Total colleges from DB:', allColleges.length);
      console.log('🏛️ Sample college:', allColleges[0]);

      const filteredColleges = allColleges.filter(college => {
        const coursesText = college.coursesOffered?.map(course => course.name).join(' ').toLowerCase() || '';
        const fieldLower = primaryField.toLowerCase();

        if (fieldLower === 'engineering') {
          return coursesText.includes('engineering') || coursesText.includes('technology');
        }
        if (fieldLower === 'medical') {
          return coursesText.includes('medical') || coursesText.includes('medicine') ||
            coursesText.includes('healthcare') || coursesText.includes('mbbs') || coursesText.includes('health');
        }
        if (fieldLower === 'business') {
          return coursesText.includes('business') || coursesText.includes('management');
        }
        if (fieldLower === 'arts') {
          return coursesText.includes('arts') || coursesText.includes('design');
        }
        return true;
      }).slice(0, 6);

      console.log('🏛️ Filtered colleges:', filteredColleges.length);

      setSuggestedColleges(filteredColleges);

      // Also populate recommendations array for All Recommendations tabs
      const collegeRecommendations: Recommendation[] = filteredColleges.slice(0, 5).map((college, index) => ({
        id: college.id,
        type: 'college' as const,
        title: college.name,
        description: `${college.location?.district}, ${college.location?.state}`,
        score: 90 - (index * 5), // Descending scores
        reasons: [
          `Offers ${primaryField} programs`,
          college.isGovernment ? 'Government college' : 'Quality institution',
          college.rating ? `Rating: ${college.rating}/5` : 'Well-established'
        ],
        data: college
      }));

      setRecommendations(prev => [
        ...prev.filter(r => r.type !== 'college'),
        ...collegeRecommendations
      ]);
    } catch (error) {
      console.error('Error fetching colleges:', error);
      setSuggestedColleges([]);
    }
  };

  // Fetch careers based on quiz field
  const fetchCareerPaths = async (primaryField: string) => {
    try {
      console.log('🔍 Fetching careers for field:', primaryField);
      const careersQuery = query(
        collection(db, 'careers'),
        limit(10)
      );
      const careersSnapshot = await getDocs(careersQuery);
      const allCareers = careersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as CareerPath));

      console.log('💼 Total careers from DB:', allCareers.length);
      console.log('💼 Sample career:', allCareers[0]);

      const filteredCareers = allCareers.filter(career => {
        const careerTitle = career.title?.toLowerCase() || '';
        const careerDesc = career.description?.toLowerCase() || '';
        const fieldLower = primaryField.toLowerCase();

        if (fieldLower === 'engineering') {
          return careerTitle.includes('engineer') || careerTitle.includes('technology');
        }
        if (fieldLower === 'medical') {
          return careerTitle.includes('medical') || careerTitle.includes('doctor') ||
            careerTitle.includes('healthcare') || careerTitle.includes('medicine') ||
            careerTitle.includes('health') || careerTitle.includes('nurse') || careerTitle.includes('surgeon');
        }
        if (fieldLower === 'business') {
          return careerTitle.includes('business') || careerTitle.includes('manager');
        }
        if (fieldLower === 'arts') {
          return careerTitle.includes('design') || careerTitle.includes('creative');
        }
        return true;
      }).slice(0, 6);

      console.log('💼 Filtered careers:', filteredCareers.length);

      setCareerPaths(filteredCareers);

      // Also populate recommendations array for All Recommendations tabs
      const careerRecommendations: Recommendation[] = filteredCareers.slice(0, 5).map((career, index) => ({
        id: career.id,
        type: 'career' as const,
        title: career.title,
        description: career.description || '',
        score: 88 - (index * 5), // Descending scores
        reasons: [
          `Aligns with ${primaryField} field`,
          (career as any).salary ? `Salary: ${(career as any).salary}` : 'Competitive salary',
          (career as any).growthProspect || 'Good growth prospects'
        ],
        data: career
      }));

      setRecommendations(prev => [
        ...prev.filter(r => r.type !== 'career'),
        ...careerRecommendations
      ]);
    } catch (error) {
      console.error('Error fetching careers:', error);
      setCareerPaths([]);
    }
  };

  // Fetch dashboard stats
  const fetchDashboardStats = async (userId: string) => {
    try {
      const applicationsQuery = query(
        collection(db, 'applications'),
        where('userId', '==', userId)
      );
      const applicationsSnapshot = await getDocs(applicationsQuery);

      const bookmarksQuery = query(
        collection(db, 'bookmarks'),
        where('userId', '==', userId)
      );
      const bookmarksSnapshot = await getDocs(bookmarksQuery);

      const allTimelineQuery = query(
        collection(db, 'timeline'),
        where('userId', '==', userId)
      );
      const allTimelineSnapshot = await getDocs(allTimelineQuery);

      const completedEvents = allTimelineSnapshot.docs.filter(doc => doc.data().isCompleted === true).length;

      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

      const upcomingDeadlines = allTimelineSnapshot.docs.filter(doc => {
        const data = doc.data();
        const eventDate = data.date?.toDate ? data.date.toDate() : new Date(data.date);
        return !data.isCompleted && eventDate <= thirtyDaysFromNow && eventDate >= new Date();
      }).length;

      setDashboardStats({
        totalApplications: applicationsSnapshot.size,
        bookmarkedItems: bookmarksSnapshot.size,
        completedEvents,
        upcomingDeadlines
      });

      // Store bookmarked IDs
      const bookmarkedIdsSet = new Set(bookmarksSnapshot.docs.map(doc => doc.data().itemId));
      setBookmarkedIds(bookmarkedIdsSet);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  // Fetch timeline events
  const fetchUserTimelineEvents = async (userId: string) => {
    try {
      const timelineQuery = query(
        collection(db, 'timeline'),
        where('userId', '==', userId),
        limit(10)
      );

      const timelineSnapshot = await getDocs(timelineQuery);

      if (timelineSnapshot.empty) {
        setTimelineEvents([]);
        return;
      }

      const allEvents: TimelineEvent[] = timelineSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date.toDate ? data.date.toDate() : new Date(data.date)
        } as TimelineEvent;
      });

      const now = new Date();
      const upcomingEvents = allEvents.filter(event =>
        !event.isCompleted && event.date >= now
      ).slice(0, 5);

      setTimelineEvents(upcomingEvents);
    } catch (error) {
      console.error('Error fetching timeline events:', error);
      setTimelineEvents([]);
    }
  };

  // Toggle bookmark
  const toggleBookmark = async (itemId: string, itemType: 'course' | 'college' | 'career', itemData: any) => {
    if (!user) return;

    try {
      const bookmarkQuery = query(
        collection(db, 'bookmarks'),
        where('userId', '==', user.uid),
        where('itemId', '==', itemId),
        where('itemType', '==', itemType)
      );
      const bookmarkSnapshot = await getDocs(bookmarkQuery);

      if (bookmarkSnapshot.empty) {
        await addDoc(collection(db, 'bookmarks'), {
          userId: user.uid,
          itemId,
          itemType,
          itemData,
          createdAt: new Date()
        });

        setBookmarkedIds(prev => new Set(prev).add(itemId));
        setDashboardStats(prev => ({
          ...prev,
          bookmarkedItems: prev.bookmarkedItems + 1
        }));
      } else {
        const bookmarkDoc = bookmarkSnapshot.docs[0];
        await deleteDoc(doc(db, 'bookmarks', bookmarkDoc.id));

        setBookmarkedIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(itemId);
          return newSet;
        });
        setDashboardStats(prev => ({
          ...prev,
          bookmarkedItems: Math.max(0, prev.bookmarkedItems - 1)
        }));
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  // Fetch quiz results
  const fetchQuizResults = async (userId: string) => {
    try {
      const quizResultsQuery = query(
        collection(db, 'quiz-results'),
        where('userId', '==', userId)
      );

      const quizSnapshot = await getDocs(quizResultsQuery);

      if (!quizSnapshot.empty) {
        const allQuizResults = quizSnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            completedAt: data.completedAt.toDate ? data.completedAt.toDate() : new Date(data.completedAt)
          };
        });
        const sortedResults = allQuizResults.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
        const latestQuizResult = sortedResults[0];
        setQuizCompleted(true);

        const convertedQuizResult = {
          answers: (latestQuizResult as any).answers || [],
          scores: (latestQuizResult as any).scores || {}
        };

        const analysis = analyzeQuizResults(convertedQuizResult);
        setQuizAnalysis(analysis);

        // Debug logging
        console.log('📊 Quiz Analysis:', analysis);
        console.log('🎯 Primary Field:', analysis?.primaryField);

        if (analysis) {
          await fetchRecommendedCourses(analysis.primaryField);
          await fetchSuggestedColleges(analysis.primaryField);
          await fetchCareerPaths(analysis.primaryField);
          console.log('✅ Fetched recommendations for:', analysis.primaryField);
        }
      } else {
        setQuizCompleted(false);
        setQuizAnalysis(null);
        await fetchRecommendedCourses('Engineering');
        await fetchSuggestedColleges('Engineering');
        await fetchCareerPaths('Engineering');
      }
    } catch (error) {
      console.error('Error fetching quiz results:', error);
      setQuizCompleted(false);
      setQuizAnalysis(null);
    }
  };

  // Define fetchDashboardData with useCallback to ensure it's properly memoized
  const fetchDashboardData = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      console.log('🔄 Fetching dashboard data...');

      // Calculate profile completion
      let completion = 0;
      if (user.displayName) completion += 20;
      if (user.email) completion += 20;
      if ((user as any).class) completion += 20;
      if ((user as any).interests?.length) completion += 20;
      if ((user as any).careerGoals?.length) completion += 20;
      setProfileCompletion(Math.min(completion, 100));

      // Fetch all data
      await Promise.all([
        fetchQuizResults(user.uid),
        fetchDashboardStats(user.uid),
        fetchUserTimelineEvents(user.uid)
      ]);

      console.log('✅ Dashboard data loaded');
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, fetchDashboardData]);

  // Calculate match score based on quiz analysis
  const calculateMatchScore = (itemName: string, itemType: 'college' | 'course' | 'career'): number => {
    if (!quizAnalysis) return Math.floor(Math.random() * 20) + 60; // Fallback to 60-80 if no quiz

    let baseScore = 50;
    const primaryField = quizAnalysis.primaryField.toLowerCase();
    const itemNameLower = itemName.toLowerCase();

    // Primary field match (up to +30 points)
    if (itemNameLower.includes(primaryField)) {
      baseScore += 30;
    } else if (itemNameLower.includes(quizAnalysis.secondaryField.toLowerCase())) {
      baseScore += 20;
    }

    // Type-specific bonuses
    if (itemType === 'course') {
      if (primaryField.includes('engineering') && (itemNameLower.includes('engineering') || itemNameLower.includes('technology'))) {
        baseScore += 15;
      } else if (primaryField.includes('medical') && (itemNameLower.includes('medical') || itemNameLower.includes('health'))) {
        baseScore += 15;
      } else if (primaryField.includes('business') && (itemNameLower.includes('business') || itemNameLower.includes('management'))) {
        baseScore += 15;
      } else if (primaryField.includes('arts') && (itemNameLower.includes('arts') || itemNameLower.includes('design'))) {
        baseScore += 15;
      }
    }

    // Personality-based matching (up to +10 points)
    const personality = quizAnalysis.personality.toLowerCase();
    if (personality === 'analytical' && (itemNameLower.includes('engineering') || itemNameLower.includes('science'))) {
      baseScore += 10;
    } else if (personality === 'creative' && (itemNameLower.includes('design') || itemNameLower.includes('arts'))) {
      baseScore += 10;
    } else if (personality === 'social' && (itemNameLower.includes('management') || itemNameLower.includes('business'))) {
      baseScore += 10;
    }

    // Add some variance based on quiz scores (up to +10 points)
    const avgScore = (quizAnalysis.scores.analytical + quizAnalysis.scores.creative +
      quizAnalysis.scores.technical + quizAnalysis.scores.social) / 4;
    baseScore += Math.floor((avgScore - 50) * 0.2);

    // Ensure score is between 40-100
    return Math.min(100, Math.max(40, baseScore));
  };

  // Prepare recommendations for display with intelligent scoring
  useEffect(() => {
    const colleges: Recommendation[] = suggestedColleges.map(college => ({
      id: college.id,
      title: college.name,
      description: `Located in ${college.location?.city}, ${college.location?.state}`,
      score: calculateMatchScore(college.name, 'college'),
      reasons: [
        'Matches your academic profile',
        'Strong placement record',
        'Excellent facilities'
      ],
      type: 'college' as const,
      data: college
    }));

    const courses: Recommendation[] = recommendedCourses.map(course => ({
      id: course.id,
      title: course.name,
      description: course.description || `${course.duration} program`,
      score: calculateMatchScore(course.name, 'course'),
      reasons: [
        'Aligns with your interests',
        'High industry demand',
        'Good career prospects'
      ],
      type: 'course' as const,
      data: course
    }));

    const careers: Recommendation[] = careerPaths.map(career => ({
      id: career.id,
      title: career.title,
      description: career.description || 'Exciting career opportunity',
      score: calculateMatchScore(career.title, 'career'),
      reasons: [
        'Matches your skills',
        'Growing field',
        'Competitive salary'
      ],
      type: 'career' as const,
      data: career
    }));

    // Combine and sort all recommendations by score (highest first)
    const allRecommendations = [...colleges, ...courses, ...careers].sort((a, b) => b.score - a.score);
    setRecommendations(allRecommendations);
  }, [suggestedColleges, recommendedCourses, careerPaths, quizAnalysis]);

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'from-green-500 to-emerald-600';
    if (score >= 60) return 'from-yellow-500 to-orange-500';
    return 'from-orange-500 to-red-500';
  };

  const getMatchLabel = (score: number) => {
    if (score >= 80) return { text: 'Excellent Match', color: 'text-green-700', bg: 'bg-green-100' };
    if (score >= 60) return { text: 'Good Match', color: 'text-yellow-700', bg: 'bg-yellow-100' };
    return { text: 'Fair Match', color: 'text-orange-700', bg: 'bg-orange-100' };
  };

  // Get top 5 recommendations by type, sorted by score
  const getRecommendationsByType = (type: string) => {
    return recommendations
      .filter(r => r.type === type)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5); // Only show top 5 of each type
  };


  // Chart data
  const scoreChartData = quizAnalysis ? [
    { name: 'Analytical', value: quizAnalysis.scores.analytical },
    { name: 'Creative', value: quizAnalysis.scores.creative },
    { name: 'Technical', value: quizAnalysis.scores.technical },
    { name: 'Social', value: quizAnalysis.scores.social }
  ] : [];

  const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B'];

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
          <Navbar />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard</h2>
              <p className="text-gray-600">Please wait...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Navbar />

        {/* Hero Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 to-blue-600 py-12 sm:py-16">
          <div className="absolute inset-0 bg-grid-white/10"></div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="inline-block mb-4"
                >
                  <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl">
                    <Sparkles className="h-10 w-10 sm:h-12 sm:w-12 text-white" />
                  </div>
                </motion.div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-3">
                  Welcome back, {user?.displayName || 'Student'}!
                </h1>
                <p className="text-base sm:text-lg md:text-xl text-purple-100 max-w-3xl">
                  {quizCompleted
                    ? `Your personalized ${quizAnalysis?.primaryField} education dashboard`
                    : 'Take the quiz to unlock personalized recommendations'}
                </p>
              </div>
              <div className="mt-6 md:mt-0">
                <div className="bg-white/20 backdrop-blur-sm p-6 rounded-2xl">
                  <div className="text-sm text-purple-100 mb-2">Profile Completion</div>
                  <div className="text-4xl font-black text-white mb-3">{profileCompletion}%</div>
                  <Progress value={profileCompletion} className="w-32 h-2" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 pb-12">
          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8"
          >
            <Card className="bg-white border-2 border-gray-200 hover:border-purple-400 hover:shadow-xl transition-all duration-300 cursor-pointer"
              onClick={() => router.push('/quiz')}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-purple-500 to-blue-500 p-3 rounded-xl">
                    <Brain className="h-6 w-6 text-white" />
                  </div>
                  <Badge className={quizCompleted ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}>
                    {quizCompleted ? 'Done' : 'Pending'}
                  </Badge>
                </div>
                <h3 className="text-sm font-semibold text-gray-700">Career Quiz</h3>
                <p className="text-xs text-gray-600 mt-1">
                  {quizCompleted ? 'View results' : 'Get recommendations'}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 cursor-pointer"
              onClick={() => router.push('/bookmarks')}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-xl">
                    <Bookmark className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-black text-blue-600">{dashboardStats.bookmarkedItems}</span>
                </div>
                <h3 className="text-sm font-semibold text-gray-700">Saved Items</h3>
                <p className="text-xs text-gray-600 mt-1">Colleges, courses & more</p>
              </CardContent>
            </Card>

            <Card className="bg-white border-2 border-gray-200 hover:border-green-400 hover:shadow-xl transition-all duration-300 cursor-pointer"
              onClick={() => router.push('/timeline')}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-3 rounded-xl">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-black text-green-600">{dashboardStats.upcomingDeadlines}</span>
                </div>
                <h3 className="text-sm font-semibold text-gray-700">Upcoming</h3>
                <p className="text-xs text-gray-600 mt-1">Deadlines & events</p>
              </CardContent>
            </Card>

            <Card className="bg-white border-2 border-gray-200 hover:border-orange-400 hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-yellow-500 to-orange-500 p-3 rounded-xl">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-black text-orange-600">{dashboardStats.completedEvents}</span>
                </div>
                <h3 className="text-sm font-semibold text-gray-700">Completed</h3>
                <p className="text-xs text-gray-600 mt-1">Tasks & milestones</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quiz Analysis Section */}
          {quizCompleted && quizAnalysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <Card className="bg-white border-2 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center text-2xl">
                    <BarChart3 className="h-6 w-6 mr-3 text-purple-600" />
                    Your Career Profile
                  </CardTitle>
                  <CardDescription>Based on your aptitude test results</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left: Key Info */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Primary Field</h4>
                        <Badge className="bg-purple-100 text-purple-800 text-lg px-4 py-2">
                          {quizAnalysis.primaryField}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Personality Type</h4>
                        <Badge className="bg-blue-100 text-blue-800 text-lg px-4 py-2">
                          {quizAnalysis.personality}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Top Strengths</h4>
                        <div className="flex flex-wrap gap-2">
                          {quizAnalysis.strengths.map((strength, idx) => (
                            <Badge key={idx} className="bg-green-100 text-green-800">
                              {strength}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Chart */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-4">Score Breakdown</h4>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={scoreChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="#8B5CF6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Quiz Prompt or Recommendations */}
          {!quizCompleted ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 text-center p-8">
                <CardContent>
                  <Brain className="h-16 w-16 text-purple-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Discover Your Perfect Path</h2>
                  <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                    Take our comprehensive career quiz to get personalized college, course, and career recommendations tailored just for you.
                  </p>
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    onClick={() => router.push('/quiz')}
                  >
                    <Brain className="h-5 w-5 mr-2" />
                    Take Career Quiz
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <>
              {/* Top Recommendations */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-8"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-purple-600" />
                    Top Recommendations
                  </h2>
                  <Button
                    variant="outline"
                    onClick={() => router.push('/recommendations')}
                  >
                    View All
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendations.slice(0, 6).map((rec, index) => {
                    const matchLabel = getMatchLabel(rec.score);
                    const isBookmarked = bookmarkedIds.has(rec.id);
                    return (
                      <motion.div
                        key={rec.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 + index * 0.1 }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="cursor-pointer relative"
                      >
                        <Card className="h-full bg-white border-2 border-gray-200 hover:border-purple-400 hover:shadow-2xl transition-all duration-300">
                          <div className={`h-2 bg-gradient-to-r ${getMatchColor(rec.score)}`}></div>

                          {/* Bookmark button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmark(rec.id, rec.type, rec.data);
                            }}
                            className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all"
                          >
                            {isBookmarked ? (
                              <BookmarkCheck className="h-5 w-5 text-purple-600" />
                            ) : (
                              <BookmarkPlus className="h-5 w-5 text-gray-400" />
                            )}
                          </button>

                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between mb-2 pr-8">
                              <CardTitle className="text-lg line-clamp-2 flex-1">{rec.title}</CardTitle>
                              <div className={`text-2xl font-black bg-gradient-to-r ${getMatchColor(rec.score)} bg-clip-text text-transparent ml-2`}>
                                {rec.score}%
                              </div>
                            </div>
                            <Badge className={`${matchLabel.bg} ${matchLabel.color} w-fit`}>
                              {matchLabel.text}
                            </Badge>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <p className="text-sm text-gray-600 line-clamp-2">{rec.description}</p>

                            <div className="space-y-2">
                              <div className="flex justify-between text-xs text-gray-600">
                                <span>Match Score</span>
                                <span className="font-semibold">{rec.score}%</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${rec.score}%` }}
                                  transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                                  className={`h-full bg-gradient-to-r ${getMatchColor(rec.score)}`}
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <h4 className="text-xs font-semibold text-gray-700">Why recommended:</h4>
                              {rec.reasons.slice(0, 2).map((reason, idx) => (
                                <div key={idx} className="flex items-start text-xs text-gray-600">
                                  <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-purple-500 flex-shrink-0" />
                                  <span className="line-clamp-1">{reason}</span>
                                </div>
                              ))}
                            </div>

                            <Button
                              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                              onClick={() => {
                                if (rec.type === 'college') router.push(`/colleges/${rec.id}`);
                                else if (rec.type === 'course') router.push(`/courses/${rec.id}`);
                                else router.push('/recommendations');
                              }}
                            >
                              View Details
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Progress Tracker Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mb-8"
              >
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 flex items-center">
                  <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-purple-600" />
                  Your Progress
                </h2>
                <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Profile Completion */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Target className="h-5 w-5 text-purple-600" />
                            <span className="font-semibold text-gray-900">Profile Completion</span>
                          </div>
                          <span className="text-2xl font-bold text-purple-600">{profileCompletion}%</span>
                        </div>
                        <Progress value={profileCompletion} className="h-3" />
                        <p className="text-sm text-gray-600">
                          {profileCompletion === 100 ? '🎉 Profile complete!' : `${100 - profileCompletion}% to go`}
                        </p>
                      </div>

                      {/* Quiz Status */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Brain className="h-5 w-5 text-blue-600" />
                            <span className="font-semibold text-gray-900">Career Quiz</span>
                          </div>
                          <Badge className={quizCompleted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {quizCompleted ? '✓ Completed' : 'Pending'}
                          </Badge>
                        </div>
                        <Progress value={quizCompleted ? 100 : 0} className="h-3" />
                        <p className="text-sm text-gray-600">
                          {quizCompleted ? 'Great! Your recommendations are personalized' : 'Take the quiz to get personalized recommendations'}
                        </p>
                      </div>

                      {/* Applications */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Building2 className="h-5 w-5 text-green-600" />
                            <span className="font-semibold text-gray-900">Applications</span>
                          </div>
                          <span className="text-2xl font-bold text-green-600">{dashboardStats.totalApplications}</span>
                        </div>
                        <Progress value={Math.min(100, dashboardStats.totalApplications * 10)} className="h-3" />
                        <p className="text-sm text-gray-600">
                          {dashboardStats.totalApplications === 0 ? 'Start applying to colleges' : `${dashboardStats.totalApplications} application${dashboardStats.totalApplications > 1 ? 's' : ''} submitted`}
                        </p>
                      </div>

                      {/* Bookmarks */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Bookmark className="h-5 w-5 text-orange-600" />
                            <span className="font-semibold text-gray-900">Saved Items</span>
                          </div>
                          <span className="text-2xl font-bold text-orange-600">{dashboardStats.bookmarkedItems}</span>
                        </div>
                        <Progress value={Math.min(100, dashboardStats.bookmarkedItems * 5)} className="h-3" />
                        <p className="text-sm text-gray-600">
                          {dashboardStats.bookmarkedItems === 0 ? 'Bookmark items you like' : `${dashboardStats.bookmarkedItems} item${dashboardStats.bookmarkedItems > 1 ? 's' : ''} bookmarked`}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Upcoming Deadlines Section */}
              {timelineEvents.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mb-8"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 flex items-center">
                    <Clock className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-red-600" />
                    Upcoming Deadlines
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {timelineEvents.slice(0, 6).map((event, index) => {
                      const daysUntil = Math.ceil((event.date.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                      const isUrgent = daysUntil <= 7;
                      const isWarning = daysUntil <= 14 && daysUntil > 7;

                      return (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ scale: 1.02 }}
                        >
                          <Card className={`border-2 ${isUrgent ? 'border-red-300 bg-red-50' : isWarning ? 'border-yellow-300 bg-yellow-50' : 'border-blue-300 bg-blue-50'} hover:shadow-lg transition-all`}>
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <Badge className={isUrgent ? 'bg-red-500 text-white' : isWarning ? 'bg-yellow-500 text-white' : 'bg-blue-500 text-white'}>
                                  {daysUntil} day{daysUntil !== 1 ? 's' : ''}
                                </Badge>
                                <Calendar className={`h-5 w-5 ${isUrgent ? 'text-red-600' : isWarning ? 'text-yellow-600' : 'text-blue-600'}`} />
                              </div>
                              <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{event.title}</h3>
                              <p className="text-sm text-gray-600 mb-2">{event.date.toLocaleDateString()}</p>
                              {event.description && (
                                <p className="text-xs text-gray-500 line-clamp-2">{event.description}</p>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                  {timelineEvents.length > 6 && (
                    <div className="mt-4 text-center">
                      <Button
                        variant="outline"
                        onClick={() => router.push('/timeline')}
                        className="border-2 border-purple-300 hover:bg-purple-50"
                      >
                        View All Deadlines
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Learning Resources Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mb-8"
              >
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 flex items-center">
                  <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-green-600" />
                  Learning Resources
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <motion.div whileHover={{ y: -4 }}>
                    <Link href="/resources">
                      <Card className="bg-gradient-to-br from-purple-500 to-blue-600 text-white border-0 hover:shadow-xl transition-all cursor-pointer h-full">
                        <CardContent className="p-6">
                          <BookOpen className="h-10 w-10 mb-3" />
                          <h3 className="font-bold text-lg mb-2">Study Materials</h3>
                          <p className="text-sm text-purple-100">Access curated study resources for your field</p>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ y: -4 }}>
                    <Link href="/scholarships">
                      <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0 hover:shadow-xl transition-all cursor-pointer h-full">
                        <CardContent className="p-6">
                          <Award className="h-10 w-10 mb-3" />
                          <h3 className="font-bold text-lg mb-2">Scholarships</h3>
                          <p className="text-sm text-green-100">Find scholarships and financial aid opportunities</p>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ y: -4 }}>
                    <Link href="/quiz">
                      <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-0 hover:shadow-xl transition-all cursor-pointer h-full">
                        <CardContent className="p-6">
                          <Brain className="h-10 w-10 mb-3" />
                          <h3 className="font-bold text-lg mb-2">Career Quiz</h3>
                          <p className="text-sm text-orange-100">{quizCompleted ? 'Retake the quiz' : 'Discover your ideal career path'}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ y: -4 }}>
                    <Link href="/careers">
                      <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white border-0 hover:shadow-xl transition-all cursor-pointer h-full">
                        <CardContent className="p-6">
                          <Briefcase className="h-10 w-10 mb-3" />
                          <h3 className="font-bold text-lg mb-2">Career Paths</h3>
                          <p className="text-sm text-blue-100">Explore different career opportunities</p>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                </div>
              </motion.div>

              {/* Quick Actions Panel */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="mb-8"
              >
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 flex items-center">
                  <Zap className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-yellow-600" />
                  Quick Actions
                </h2>
                <Card className="bg-white border-2 border-gray-200">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      <Button
                        onClick={() => router.push('/colleges')}
                        className="h-auto py-4 px-3 flex flex-col items-center space-y-2 bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0"
                      >
                        <GraduationCap className="h-6 w-6" />
                        <span className="text-xs font-medium">Browse Colleges</span>
                      </Button>

                      <Button
                        onClick={() => router.push('/courses')}
                        className="h-auto py-4 px-3 flex flex-col items-center space-y-2 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0"
                      >
                        <BookOpen className="h-6 w-6" />
                        <span className="text-xs font-medium">Explore Courses</span>
                      </Button>

                      <Button
                        onClick={() => router.push('/recommendations')}
                        className="h-auto py-4 px-3 flex flex-col items-center space-y-2 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white border-0"
                      >
                        <Sparkles className="h-6 w-6" />
                        <span className="text-xs font-medium">Recommendations</span>
                      </Button>

                      <Button
                        onClick={() => router.push('/applications')}
                        className="h-auto py-4 px-3 flex flex-col items-center space-y-2 bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-0"
                      >
                        <Building2 className="h-6 w-6" />
                        <span className="text-xs font-medium">Applications</span>
                      </Button>

                      <Button
                        onClick={() => router.push('/bookmarks')}
                        className="h-auto py-4 px-3 flex flex-col items-center space-y-2 bg-gradient-to-br from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white border-0"
                      >
                        <Bookmark className="h-6 w-6" />
                        <span className="text-xs font-medium">Bookmarks</span>
                      </Button>

                      <Button
                        onClick={() => router.push('/timeline')}
                        className="h-auto py-4 px-3 flex flex-col items-center space-y-2 bg-gradient-to-br from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white border-0"
                      >
                        <Calendar className="h-6 w-6" />
                        <span className="text-xs font-medium">Timeline</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}



          {/* AI Recommendations */}
          {quizCompleted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 flex items-center">
                <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-yellow-600" />
                AI-Powered Insights
              </h2>
              <AIRecommendations
                quizAnalysis={quizAnalysis}
                recommendedCourses={recommendedCourses}
                suggestedColleges={suggestedColleges}
                careerPaths={careerPaths}
                hasCompletedQuiz={quizCompleted}
              />
            </motion.div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
