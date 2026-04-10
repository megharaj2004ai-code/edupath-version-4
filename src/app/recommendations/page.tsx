'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Brain,
  BookOpen,
  Target,
  TrendingUp,
  Star,
  MapPin,
  Users,
  Clock,
  Award,
  ExternalLink,
  Lightbulb,
  Sparkles,
  Rocket,
  ChevronRight,
  GraduationCap,
  Briefcase,
  Trophy,
  Loader2,
  Zap,
  Heart,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { College, Course, Resource, QuizResult, User } from '@/types';
import {
  analyzeUserProfileAdvanced,
  calculateCollegeMatchAdvanced,
  calculateCourseMatchAdvanced,
  generateCareerRecommendationsAdvanced,
  DetailedRecommendation,
  UserPreferences
} from '@/lib/advancedRecommendationEngine';
import { getFieldDisplay, FieldCategory } from '@/lib/recommendationEngine';
import { CATEGORY_METADATA } from '@/types/categories';

interface Recommendation {
  id: string;
  type: 'college' | 'course' | 'resource' | 'career';
  title: string;
  description: string;
  score: number;
  reasons: string[];
  data: any;
  fieldMatch?: boolean;
}

interface RecommendationState {
  colleges: Recommendation[];
  courses: Recommendation[];
  resources: Recommendation[];
  careers: Recommendation[];
  userPreferences: UserPreferences | null;
}

export default function RecommendationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationState>({
    colleges: [],
    courses: [],
    resources: [],
    careers: [],
    userPreferences: null
  });
  const [activeTab, setActiveTab] = useState('colleges');
  const [filterScore, setFilterScore] = useState(0);
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set(['colleges']));

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch user profile
      const usersSnapshot = await getDocs(query(collection(db, 'users'), where('email', '==', user.email)));
      const userData = usersSnapshot.docs[0]?.data() as User | null;
      setUserProfile(userData);

      // Fetch quiz results - sort client-side to avoid composite index requirement
      const quizSnapshot = await getDocs(
        query(collection(db, 'quiz-results'), where('userId', '==', user.uid))
      );
      const quizData = quizSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as QuizResult))
        .sort((a, b) => {
          const aTime = (a.completedAt as any)?.toDate?.() || new Date(a.completedAt);
          const bTime = (b.completedAt as any)?.toDate?.() || new Date(b.completedAt);
          return bTime.getTime() - aTime.getTime();
        })
        .slice(0, 1); // Get only the latest result
      setQuizResults(quizData);

      // Generate recommendations
      await generateRecommendations(userData, quizData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = async (profile: User | null, quizResults: QuizResult[]) => {
    try {
      const userPreferences = analyzeUserProfileAdvanced(profile, quizResults);

      // Fetch limited data for initial load (only colleges for first tab)
      const collegesSnapshot = await getDocs(
        query(collection(db, 'colleges'), limit(50))
      );

      // Fetch courses and resources with limit
      const [coursesSnapshot, resourcesSnapshot] = await Promise.all([
        getDocs(query(collection(db, 'courses'), limit(50))),
        getDocs(query(collection(db, 'resources'), limit(50)))
      ]);

      const colleges: College[] = [];
      collegesSnapshot.forEach((doc) => {
        colleges.push({ id: doc.id, ...doc.data() } as College);
      });

      const courses: Course[] = [];
      coursesSnapshot.forEach((doc) => {
        courses.push({ id: doc.id, ...doc.data() } as Course);
      });

      const resources: Resource[] = [];
      resourcesSnapshot.forEach((doc) => {
        resources.push({ id: doc.id, ...doc.data() } as Resource);
      });

      // Generate recommendations
      const collegeResults = colleges.map(college => {
        const result = calculateCollegeMatchAdvanced(college, userPreferences, []);
        return {
          id: college.id,
          type: 'college' as const,
          title: college.name,
          description: `Located in ${college.location?.district ?? ''}, ${college.location?.state ?? ''}. ${college.isGovernment ? 'Government' : 'Private'} institution.`,
          score: result.matchPercentage,
          reasons: result.reasons,
          data: college,
          fieldMatch: result.fieldMatch
        };
      });

      const courseResults = courses.map(course => {
        const result = calculateCourseMatchAdvanced(course, userPreferences, []);
        return {
          id: course.id,
          type: 'course' as const,
          title: course.name,
          description: course.description,
          score: result.matchPercentage,
          reasons: result.reasons,
          data: course,
          fieldMatch: result.fieldMatch
        };
      });

      // Generate resource recommendations based on user's field
      const resourceResults = resources.map(resource => {
        let score = 70; // Base score
        const fieldLower = userPreferences.primaryField.toLowerCase();
        const resourceSubjects = resource.subjects?.join(' ').toLowerCase() || '';
        const resourceCategory = resource.category?.toLowerCase() || '';

        // Boost score if resource matches user's field
        if (resourceSubjects.includes(fieldLower) || resourceCategory.includes(fieldLower)) {
          score += 20;
        }

        // Boost for verified resources
        if (resource.isVerified) {
          score += 10;
        }

        return {
          id: resource.id,
          type: 'resource' as const,
          title: resource.title,
          description: resource.description,
          score: Math.min(100, score),
          reasons: [
            resource.isVerified ? 'Verified resource' : 'Quality resource',
            `${resource.type.charAt(0).toUpperCase() + resource.type.slice(1)} format`,
            `Category: ${resource.category}`
          ],
          data: resource,
          fieldMatch: resourceSubjects.includes(fieldLower) || resourceCategory.includes(fieldLower)
        };
      });

      const careerRecsDetailed = await generateCareerRecommendationsAdvanced(userPreferences);
      const careerRecs = careerRecsDetailed.map(rec => ({
        id: rec.id,
        type: rec.type,
        title: rec.title,
        description: rec.description,
        score: rec.matchPercentage,
        reasons: rec.reasons,
        data: rec.data,
        fieldMatch: rec.fieldMatch
      }));

      setRecommendations({
        colleges: collegeResults.sort((a, b) => b.score - a.score).slice(0, 12),
        courses: courseResults.sort((a, b) => b.score - a.score).slice(0, 12),
        resources: resourceResults.sort((a, b) => b.score - a.score).slice(0, 12),
        careers: careerRecs,
        userPreferences
      });
    } catch (error) {
      console.error('Error generating recommendations:', error);
    }
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-teal-500';
    if (score >= 60) return 'from-blue-500 to-cyan-500';
    if (score >= 40) return 'from-amber-500 to-orange-500';
    return 'from-gray-500 to-slate-500';
  };

  const getMatchLabel = (score: number) => {
    if (score >= 80) return { text: 'Perfect Match', icon: '🎯', color: 'text-emerald-600' };
    if (score >= 60) return { text: 'Great Match', icon: '⭐', color: 'text-blue-600' };
    if (score >= 40) return { text: 'Good Match', icon: '👍', color: 'text-amber-600' };
    return { text: 'Fair Match', icon: '💡', color: 'text-gray-600' };
  };

  const filteredRecommendations = (recs: Recommendation[]) => {
    return recs.filter(rec => rec.score >= filterScore);
  };

  // Handle tab change with lazy loading
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (!loadedTabs.has(value)) {
      setLoadedTabs(prev => new Set([...prev, value]));
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
          <Navbar />
          <div className="flex items-center justify-center min-h-[80vh]">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <Loader2 className="h-16 w-16 animate-spin text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Analyzing Your Profile</h2>
              <p className="text-gray-600">Creating personalized recommendations...</p>
            </motion.div>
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
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 to-blue-600 py-8 sm:py-12 md:py-16">
          <div className="absolute inset-0 bg-grid-white/10"></div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.6 }}
                className="inline-block mb-3 sm:mb-4"
              >
                <div className="bg-white/20 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl">
                  <Brain className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-white" />
                </div>
              </motion.div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-3 sm:mb-4 px-2">
                AI-Powered Recommendations
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-purple-100 max-w-3xl mx-auto px-4">
                Discover your perfect career path with intelligent, personalized suggestions
              </p>
            </div>
          </motion.div>
        </div>

        {/* Profile Summary Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-6 md:-mt-8 mb-6 sm:mb-8">
          {recommendations.userPreferences && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="shadow-xl border-0">
                <CardContent className="p-4 sm:p-6 md:p-8">
                  {/* Detected Field Banner */}
                  <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6 text-white">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center space-x-3 sm:space-x-4">
                        <div className="bg-white/20 backdrop-blur-sm p-2 sm:p-3 rounded-lg sm:rounded-xl">
                          <Target className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                        </div>
                        <div>
                          <p className="text-purple-100 text-xs sm:text-sm font-medium mb-1">Your Perfect Field</p>
                          <h3 className="text-xl sm:text-2xl md:text-3xl font-black flex items-center flex-wrap">
                            {getFieldDisplay(recommendations.userPreferences.primaryField as FieldCategory).icon}
                            <span className="ml-2">{getFieldDisplay(recommendations.userPreferences.primaryField as FieldCategory).name}</span>
                          </h3>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className="text-3xl sm:text-4xl md:text-5xl font-black mb-1">
                          {Math.round((recommendations.userPreferences.quizScores[
                            recommendations.userPreferences.primaryField.toLowerCase() as keyof typeof recommendations.userPreferences.quizScores
                          ] / 10) || 0)}%
                        </div>
                        <p className="text-purple-100 text-xs sm:text-sm">Confidence Score</p>
                      </div>
                    </div>
                  </div>

                  {/* Smart Matching Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Interests */}
                    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-5 border-2 border-yellow-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <Lightbulb className="h-5 w-5 text-yellow-600" />
                          <h4 className="font-bold text-gray-900">Interests</h4>
                        </div>
                        {(() => {
                          const fieldKeywords = CATEGORY_METADATA[recommendations.userPreferences.primaryField]?.commonTags || [];
                          const matchCount = (userProfile?.interests || []).filter(interest =>
                            fieldKeywords.some(keyword =>
                              interest.toLowerCase().includes(keyword.toLowerCase()) ||
                              keyword.toLowerCase().includes(interest.toLowerCase())
                            )
                          ).length;
                          const total = (userProfile?.interests || []).length || 1;
                          return (
                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                              {matchCount}/{total} ✓
                            </Badge>
                          );
                        })()}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(userProfile?.interests || recommendations.userPreferences.interests || []).map((interest, idx) => {
                          const fieldKeywords = CATEGORY_METADATA[recommendations.userPreferences?.primaryField || 'Engineering']?.commonTags || [];
                          const isMatch = fieldKeywords.some(keyword =>
                            interest.toLowerCase().includes(keyword.toLowerCase()) ||
                            keyword.toLowerCase().includes(interest.toLowerCase())
                          );
                          return (
                            <Badge
                              key={idx}
                              className={isMatch
                                ? "bg-green-100 text-green-800 border-green-300"
                                : "bg-gray-100 text-gray-700 border-gray-300"
                              }
                            >
                              {isMatch && <Zap className="h-3 w-3 mr-1" />}
                              {interest}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>

                    {/* Skills */}
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border-2 border-blue-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <Star className="h-5 w-5 text-blue-600" />
                          <h4 className="font-bold text-gray-900">Skills</h4>
                        </div>
                        {(() => {
                          const skills = recommendations.userPreferences.skills;
                          const fieldKeywords = CATEGORY_METADATA[recommendations.userPreferences.primaryField]?.commonTags || [];
                          const matchCount = skills.filter(skill =>
                            fieldKeywords.some(keyword =>
                              skill.toLowerCase().includes(keyword.toLowerCase()) ||
                              keyword.toLowerCase().includes(skill.toLowerCase())
                            )
                          ).length;
                          return (
                            <Badge className="bg-blue-100 text-blue-800 border-blue-300">
                              {matchCount}/{skills.length} ✓
                            </Badge>
                          );
                        })()}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(recommendations.userPreferences.skills || []).map((skill, idx) => {
                          const fieldKeywords = CATEGORY_METADATA[recommendations.userPreferences?.primaryField || 'Engineering']?.commonTags || [];
                          const isMatch = fieldKeywords.some(keyword =>
                            skill.toLowerCase().includes(keyword.toLowerCase()) ||
                            keyword.toLowerCase().includes(skill.toLowerCase())
                          );
                          return (
                            <Badge
                              key={idx}
                              className={isMatch
                                ? "bg-green-100 text-green-800 border-green-300"
                                : "bg-gray-100 text-gray-700 border-gray-300"
                              }
                            >
                              {isMatch && <Zap className="h-3 w-3 mr-1" />}
                              {skill}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>

                    {/* Career Goals */}
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border-2 border-purple-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <Rocket className="h-5 w-5 text-purple-600" />
                          <h4 className="font-bold text-gray-900">Goals</h4>
                        </div>
                        {(() => {
                          const goals = userProfile?.careerGoals || recommendations.userPreferences.careerGoals;
                          const fieldKeywords = CATEGORY_METADATA[recommendations.userPreferences.primaryField]?.commonTags || [];
                          const matchCount = goals.filter(goal =>
                            fieldKeywords.some(keyword =>
                              goal.toLowerCase().includes(keyword.toLowerCase()) ||
                              keyword.toLowerCase().includes(goal.toLowerCase())
                            )
                          ).length;
                          return (
                            <Badge className="bg-purple-100 text-purple-800 border-purple-300">
                              {matchCount}/{goals.length} ✓
                            </Badge>
                          );
                        })()}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(userProfile?.careerGoals || recommendations.userPreferences.careerGoals || []).map((goal, idx) => {
                          const fieldKeywords = CATEGORY_METADATA[recommendations.userPreferences?.primaryField || 'Engineering']?.commonTags || [];
                          const isMatch = fieldKeywords.some(keyword =>
                            goal.toLowerCase().includes(keyword.toLowerCase()) ||
                            keyword.toLowerCase().includes(goal.toLowerCase())
                          );
                          return (
                            <Badge
                              key={idx}
                              className={isMatch
                                ? "bg-green-100 text-green-800 border-green-300"
                                : "bg-gray-100 text-gray-700 border-gray-300"
                              }
                            >
                              {isMatch && <Zap className="h-3 w-3 mr-1" />}
                              {goal}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Insight Banner */}
                  {(() => {
                    const fieldKeywords = CATEGORY_METADATA[recommendations.userPreferences.primaryField]?.commonTags || [];
                    const allItems = [
                      ...(userProfile?.interests || recommendations.userPreferences.interests),
                      ...recommendations.userPreferences.skills,
                      ...(userProfile?.careerGoals || recommendations.userPreferences.careerGoals)
                    ];
                    const matchCount = allItems.filter(item =>
                      fieldKeywords.some(keyword =>
                        item.toLowerCase().includes(keyword.toLowerCase()) ||
                        keyword.toLowerCase().includes(item.toLowerCase())
                      )
                    ).length;
                    const matchPercentage = Math.round((matchCount / allItems.length) * 100);

                    return (
                      <div className={`mt-6 p-4 rounded-xl border-2 ${matchPercentage >= 70 ? 'bg-green-50 border-green-300' :
                        matchPercentage >= 40 ? 'bg-yellow-50 border-yellow-300' :
                          'bg-orange-50 border-orange-300'
                        }`}>
                        <div className="flex items-start space-x-3">
                          <TrendingUp className={`h-6 w-6 mt-0.5 ${matchPercentage >= 70 ? 'text-green-600' :
                            matchPercentage >= 40 ? 'text-yellow-600' :
                              'text-orange-600'
                            }`} />
                          <div className="flex-1">
                            <p className="text-lg font-bold text-gray-900 mb-1">
                              {matchPercentage >= 70 ? '🎯 Excellent Alignment!' :
                                matchPercentage >= 40 ? '👍 Good Match' :
                                  '💡 Exploring New Paths'}
                            </p>
                            <p className="text-sm text-gray-700">
                              {matchPercentage >= 70 ?
                                `Your profile strongly aligns with ${recommendations.userPreferences.primaryField}. You're on the right track!` :
                                matchPercentage >= 40 ?
                                  `${matchPercentage}% of your profile matches ${recommendations.userPreferences.primaryField}. Consider exploring related areas.` :
                                  `Your interests are diverse! ${recommendations.userPreferences.primaryField} offers opportunities to explore new skills.`
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Recommendations Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
                <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-3 text-purple-600" />
                Your Recommendations
              </h2>
              <div className="flex items-center space-x-2 bg-white rounded-lg px-3 sm:px-4 py-2 border-2 border-gray-200 shadow-sm w-full sm:w-auto">
                <Filter className="h-4 w-4 text-gray-600" />
                <span className="text-xs sm:text-sm text-gray-700 font-medium">Min Score:</span>
                <select
                  value={filterScore}
                  onChange={(e) => setFilterScore(Number(e.target.value))}
                  className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm sm:text-base"
                >
                  <option value={0}>All</option>
                  <option value={60}>60%+</option>
                  <option value={80}>80%+</option>
                </select>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4 sm:space-y-6 w-full">
              <TabsList className="bg-white border-2 border-gray-200 p-1 grid grid-cols-2 sm:grid-cols-4 gap-1 shadow-sm rounded-lg hover:shadow-lg transition-all duration-300 ease-in-out w-full h-full">
                <TabsTrigger
                  value="colleges"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white text-gray-700 font-semibold transition-all text-xs sm:text-sm py-2 sm:py-2.5"
                >
                  <GraduationCap className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Colleges</span>
                  <span className="sm:hidden">Colleges</span>
                  <Badge className="ml-1 sm:ml-2 bg-purple-100 text-purple-800 data-[state=active]:bg-white/20 data-[state=active]:text-white text-xs">
                    {filteredRecommendations(recommendations.colleges).length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="courses"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white text-gray-700 font-semibold transition-all text-xs sm:text-sm py-2 sm:py-2.5"
                >
                  <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Courses</span>
                  <span className="sm:hidden">Courses</span>
                  <Badge className="ml-1 sm:ml-2 bg-blue-100 text-blue-800 data-[state=active]:bg-white/20 data-[state=active]:text-white text-xs">
                    {filteredRecommendations(recommendations.courses).length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="careers"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600 data-[state=active]:text-white text-gray-700 font-semibold transition-all text-xs sm:text-sm py-2 sm:py-2.5"
                >
                  <Briefcase className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Careers</span>
                  <span className="sm:hidden">Careers</span>
                  <Badge className="ml-1 sm:ml-2 bg-green-100 text-green-800 data-[state=active]:bg-white/20 data-[state=active]:text-white text-xs">
                    {filteredRecommendations(recommendations.careers).length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="resources"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-600 data-[state=active]:to-orange-600 data-[state=active]:text-white text-gray-700 font-semibold transition-all text-xs sm:text-sm py-2 sm:py-2.5"
                >
                  <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Resources</span>
                  <span className="sm:hidden">Resources</span>
                  <Badge className="ml-1 sm:ml-2 bg-yellow-100 text-yellow-800 data-[state=active]:bg-white/20 data-[state=active]:text-white text-xs">
                    {filteredRecommendations(recommendations.resources).length}
                  </Badge>
                </TabsTrigger>
              </TabsList>

              {/* Colleges Tab */}
              <TabsContent value="colleges" className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <AnimatePresence>
                    {filteredRecommendations(recommendations.colleges).map((rec, index) => {
                      const matchLabel = getMatchLabel(rec.score);
                      return (
                        <motion.div
                          key={rec.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ y: -8, scale: 1.02 }}
                          className="group cursor-pointer"
                          onClick={() => router.push(`/colleges/${rec.id}`)}
                        >
                          <Card className="h-full bg-white border-2 border-gray-200 hover:border-purple-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                            <div className={`h-2 bg-gradient-to-r ${getMatchColor(rec.score)}`}></div>

                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between mb-2">
                                <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1 group-hover:text-purple-600 transition-colors">
                                  {rec.title}
                                </CardTitle>
                                <div className={`text-2xl font-black bg-gradient-to-r ${getMatchColor(rec.score)} bg-clip-text text-transparent ml-2`}>
                                  {rec.score}%
                                </div>
                              </div>
                              <Badge className={`${matchLabel.color} bg-gray-100 border-gray-300 w-fit`}>
                                {matchLabel.icon} {matchLabel.text}
                              </Badge>
                            </CardHeader>

                            <CardContent className="flex-1 flex flex-col space-y-4">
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
                                    transition={{ duration: 1, delay: index * 0.05 }}
                                    className={`h-full bg-gradient-to-r ${getMatchColor(rec.score)}`}
                                  />
                                </div>
                              </div>

                              <div className="space-y-1 flex-1">
                                <h4 className="text-xs font-semibold text-gray-700 mb-2">Why recommended:</h4>
                                {rec.reasons.slice(0, 3).map((reason, idx) => (
                                  <div key={idx} className="flex items-start text-xs text-gray-600">
                                    <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-purple-500 flex-shrink-0" />
                                    <span className="line-clamp-1">{reason}</span>
                                  </div>
                                ))}
                              </div>

                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/colleges/${rec.id}`);
                                }}
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0 mt-auto"
                              >
                                View Details
                                <ExternalLink className="h-4 w-4 ml-2" />
                              </Button>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </TabsContent>

              {/* Courses Tab */}
              <TabsContent value="courses" className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <AnimatePresence>
                    {filteredRecommendations(recommendations.courses).map((rec, index) => {
                      const matchLabel = getMatchLabel(rec.score);
                      return (
                        <motion.div
                          key={rec.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ y: -8, scale: 1.02 }}
                          className="cursor-pointer"
                          onClick={() => router.push(`/courses/${rec.id}`)}
                        >
                          <Card className="h-full bg-white border-2 border-gray-200 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                            <div className={`h-2 bg-gradient-to-r ${getMatchColor(rec.score)}`}></div>

                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between mb-2">
                                <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1">
                                  {rec.title}
                                </CardTitle>
                                <div className={`text-2xl font-black bg-gradient-to-r ${getMatchColor(rec.score)} bg-clip-text text-transparent ml-2`}>
                                  {rec.score}%
                                </div>
                              </div>
                              <Badge className={`${matchLabel.color} bg-gray-100 border-gray-300 w-fit`}>
                                {matchLabel.icon} {matchLabel.text}
                              </Badge>
                            </CardHeader>

                            <CardContent className="flex-1 flex flex-col space-y-4">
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
                                    transition={{ duration: 1, delay: index * 0.05 }}
                                    className={`h-full bg-gradient-to-r ${getMatchColor(rec.score)}`}
                                  />
                                </div>
                              </div>

                              <div className="space-y-1 flex-1">
                                <h4 className="text-xs font-semibold text-gray-700 mb-2">Why recommended:</h4>
                                {rec.reasons.slice(0, 3).map((reason, idx) => (
                                  <div key={idx} className="flex items-start text-xs text-gray-600">
                                    <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-blue-500 flex-shrink-0" />
                                    <span className="line-clamp-1">{reason}</span>
                                  </div>
                                ))}
                              </div>

                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/courses/${rec.id}`);
                                }}
                                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border-0 mt-auto"
                              >
                                View Course
                                <ExternalLink className="h-4 w-4 ml-2" />
                              </Button>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </TabsContent>

              {/* Careers Tab */}
              <TabsContent value="careers" className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <AnimatePresence>
                    {filteredRecommendations(recommendations.careers).map((rec, index) => (
                      <motion.div
                        key={rec.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="cursor-pointer"
                        onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(rec.title + ' career in India')}`, '_blank')}
                      >
                        <Card className="h-full bg-white border-2 border-gray-200 hover:border-green-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                          <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500"></div>

                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between mb-2">
                              <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1">
                                {rec.title}
                              </CardTitle>
                              <div className="text-2xl font-black bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent ml-2">
                                {rec.score}%
                              </div>
                            </div>
                            <Badge className="bg-green-100 text-green-800 border-green-300 w-fit">
                              🎯 Top Career
                            </Badge>
                          </CardHeader>

                          <CardContent className="flex-1 flex flex-col space-y-4">
                            <p className="text-sm text-gray-600 line-clamp-2">{rec.description}</p>

                            <div className="space-y-1 flex-1">
                              <h4 className="text-xs font-semibold text-gray-700 mb-2">Why recommended:</h4>
                              {rec.reasons.slice(0, 3).map((reason, idx) => (
                                <div key={idx} className="flex items-start text-xs text-gray-600">
                                  <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-green-500 flex-shrink-0" />
                                  <span className="line-clamp-1">{reason}</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto">
                              <Badge className="bg-gray-100 text-gray-700 border-gray-300">
                                {rec.data.growthProspect}
                              </Badge>
                              <span className="text-sm font-bold text-green-600">
                                {rec.data.salary}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </TabsContent>

              {/* Resources Tab */}
              <TabsContent value="resources" className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <AnimatePresence>
                    {filteredRecommendations(recommendations.resources).map((rec, index) => {
                      const matchLabel = getMatchLabel(rec.score);
                      return (
                        <motion.div
                          key={rec.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ y: -8, scale: 1.02 }}
                          className="cursor-pointer"
                          onClick={() => router.push(`/resources/${rec.id}`)}
                        >
                          <Card className="h-full bg-white border-2 border-gray-200 hover:border-yellow-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                            <div className={`h-2 bg-gradient-to-r ${getMatchColor(rec.score)}`}></div>

                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between mb-2">
                                <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1">
                                  {rec.title}
                                </CardTitle>
                                <div className={`text-2xl font-black bg-gradient-to-r ${getMatchColor(rec.score)} bg-clip-text text-transparent ml-2`}>
                                  {rec.score}%
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge className={`${matchLabel.color} bg-gray-100 border-gray-300 w-fit`}>
                                  {matchLabel.icon} {matchLabel.text}
                                </Badge>
                                {rec.data.isVerified && (
                                  <Badge className="bg-green-100 text-green-800 border-green-300">
                                    ✓ Verified
                                  </Badge>
                                )}
                              </div>
                            </CardHeader>

                            <CardContent className="flex-1 flex flex-col space-y-4">
                              <p className="text-sm text-gray-600 line-clamp-2">{rec.description}</p>

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-gray-600">Type</span>
                                  <Badge variant="outline" className="text-xs">
                                    {rec.data.type.charAt(0).toUpperCase() + rec.data.type.slice(1)}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-gray-600">Category</span>
                                  <Badge variant="secondary" className="text-xs">
                                    {rec.data.category}
                                  </Badge>
                                </div>
                              </div>

                              <div className="space-y-1 flex-1">
                                <h4 className="text-xs font-semibold text-gray-700 mb-2">Why recommended:</h4>
                                {rec.reasons.slice(0, 3).map((reason, idx) => (
                                  <div key={idx} className="flex items-start text-xs text-gray-600">
                                    <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-yellow-500 flex-shrink-0" />
                                    <span className="line-clamp-1">{reason}</span>
                                  </div>
                                ))}
                              </div>

                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(rec.data.url, '_blank');
                                }}
                                size="sm"
                                className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white border-0 w-full mt-auto"
                              >
                                Access Resource
                                <ExternalLink className="h-3 w-3 ml-1" />
                              </Button>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
