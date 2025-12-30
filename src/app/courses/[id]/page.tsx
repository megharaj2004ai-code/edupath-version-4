'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { doc, getDoc, collection, addDoc, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Users,
  Award,
  Star,
  GraduationCap,
  Code,
  Share2,
  Heart,
  CheckCircle,
  IndianRupee,
  Calendar,
  Globe,
  Briefcase,
  TrendingUp,
  Loader2,
  ExternalLink,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  MessageSquare,
  Play,
  Download,
  Shield,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Course } from '@/types';

// Mock data for reviews
const mockReviews = [
  {
    id: '1',
    userName: 'Priya Sharma',
    rating: 5,
    date: '2 weeks ago',
    comment: 'Excellent course! The instructor explains concepts very clearly and the projects are practical. Highly recommended for beginners.',
    helpful: 24,
    verified: true
  },
  {
    id: '2',
    userName: 'Rahul Kumar',
    rating: 4,
    date: '1 month ago',
    comment: 'Great content and well-structured syllabus. Would have loved more advanced topics, but overall very satisfied.',
    helpful: 18,
    verified: true
  },
  {
    id: '3',
    userName: 'Ananya Patel',
    rating: 5,
    date: '3 weeks ago',
    comment: 'Best investment I made for my career! Got a job within 2 months of completing the course.',
    helpful: 31,
    verified: true
  }
];

// Mock FAQs
const mockFAQs = [
  {
    question: 'What are the prerequisites for this course?',
    answer: 'Basic computer knowledge and logical thinking skills are sufficient. No prior programming experience required.'
  },
  {
    question: 'Is certification included?',
    answer: 'Yes! You will receive a verified certificate upon successful completion of the course.'
  },
  {
    question: 'Can I get a refund?',
    answer: 'We offer a 30-day money-back guarantee if you\'re not satisfied with the course.'
  },
  {
    question: 'How long do I have access to the course?',
    answer: 'You get lifetime access to all course materials, including future updates.'
  },
  {
    question: 'Are there any hidden fees?',
    answer: 'No hidden fees! The price you see is the complete cost with no additional charges.'
  }
];

export default function CourseDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const courseId = params.id as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  useEffect(() => {
    fetchCourse();
    if (user) {
      checkBookmarkStatus();
      checkApplicationStatus();
    }
  }, [courseId, user]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const courseDoc = await getDoc(doc(db, 'courses', courseId));

      if (courseDoc.exists()) {
        const courseData = {
          id: courseDoc.id,
          ...courseDoc.data(),
          createdAt: courseDoc.data().createdAt?.toDate() || new Date(),
          updatedAt: courseDoc.data().updatedAt?.toDate() || new Date()
        } as Course;
        setCourse(courseData);
      } else {
        // Fallback to sample data
        const sampleCourse: Course = {
          id: courseId,
          name: 'Full Stack Web Development',
          shortName: 'FSWD',
          description: 'Master modern web development with this comprehensive course covering frontend and backend technologies. Learn HTML, CSS, JavaScript, React, Node.js, and database management.',
          duration: '6 months',
          eligibility: '12th pass or equivalent',
          stream: ['science', 'commerce'],
          subjects: ['HTML5 & CSS3', 'JavaScript ES6+', 'React.js', 'Node.js', 'MongoDB', 'Express.js'],
          skills: ['Frontend Development', 'Backend Development', 'Database Management', 'API Development', 'Version Control', 'Problem Solving'],
          level: 'Intermediate',
          category: 'Technology',
          provider: 'TechEd Institute',
          rating: 4.8,
          studentsEnrolled: 15420,
          fees: 25000,
          mode: 'Online',
          courseLink: 'https://www.udemy.com/course/full-stack-web-development/',
          certification: true,
          careerProspects: ['Full Stack Developer', 'Frontend Developer', 'Backend Developer', 'Web Application Developer'],
          careerPaths: [],
          syllabus: [
            {
              module: 'Module 1: Frontend Fundamentals',
              topics: ['HTML5 Semantic Elements', 'CSS3 Flexbox & Grid', 'Responsive Design', 'JavaScript Basics'],
              duration: '4 weeks'
            },
            {
              module: 'Module 2: Advanced Frontend',
              topics: ['React.js Components', 'State Management', 'Hooks & Context', 'React Router'],
              duration: '6 weeks'
            },
            {
              module: 'Module 3: Backend Development',
              topics: ['Node.js Fundamentals', 'Express.js Framework', 'RESTful APIs', 'Authentication'],
              duration: '6 weeks'
            },
            {
              module: 'Module 4: Database & Deployment',
              topics: ['MongoDB Integration', 'Cloud Deployment', 'Testing', 'Performance Optimization'],
              duration: '4 weeks'
            }
          ],
          prerequisites: ['Basic computer knowledge', 'Logical thinking', 'English proficiency'],
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        setCourse(sampleCourse);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const checkBookmarkStatus = async () => {
    if (!user || !courseId) return;

    try {
      const bookmarkQuery = query(
        collection(db, 'bookmarks'),
        where('userId', '==', user.uid),
        where('itemId', '==', courseId),
        where('itemType', '==', 'course')
      );
      const bookmarkSnapshot = await getDocs(bookmarkQuery);
      setIsBookmarked(!bookmarkSnapshot.empty);
    } catch (error) {
      console.error('Error checking bookmark status:', error);
    }
  };

  const checkApplicationStatus = async () => {
    if (!user || !courseId) return;

    try {
      const applicationQuery = query(
        collection(db, 'applications'),
        where('userId', '==', user.uid),
        where('courseId', '==', courseId)
      );
      const applicationSnapshot = await getDocs(applicationQuery);
      setHasApplied(!applicationSnapshot.empty);
    } catch (error) {
      console.error('Error checking application status:', error);
    }
  };

  const toggleBookmark = async () => {
    if (!user) {
      alert('Please login to bookmark courses');
      return;
    }

    try {
      setBookmarking(true);
      if (isBookmarked) {
        const bookmarkQuery = query(
          collection(db, 'bookmarks'),
          where('userId', '==', user.uid),
          where('itemId', '==', courseId),
          where('itemType', '==', 'course')
        );
        const bookmarkSnapshot = await getDocs(bookmarkQuery);
        bookmarkSnapshot.forEach(async (doc) => {
          await deleteDoc(doc.ref);
        });
        setIsBookmarked(false);
      } else {
        await addDoc(collection(db, 'bookmarks'), {
          userId: user.uid,
          itemId: courseId,
          itemType: 'course',
          createdAt: new Date()
        });
        setIsBookmarked(true);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      alert('Failed to update bookmark');
    } finally {
      setBookmarking(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      alert('Please login to enroll in courses');
      return;
    }

    if (hasApplied) {
      alert('You have already enrolled in this course');
      return;
    }

    try {
      setApplying(true);
      await addDoc(collection(db, 'applications'), {
        userId: user.uid,
        courseId: courseId,
        courseName: course?.name,
        status: 'pending',
        appliedAt: new Date()
      });
      setHasApplied(true);
      alert('Successfully enrolled! Check your dashboard for details.');
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Failed to enroll in course');
    } finally {
      setApplying(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Technology': return <Code className="h-6 w-6" />;
      case 'Design': return <BookOpen className="h-6 w-6" />;
      case 'Business': return <Briefcase className="h-6 w-6" />;
      default: return <BookOpen className="h-6 w-6" />;
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Course</h2>
              <p className="text-gray-600">Please wait while we fetch the course details...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !course) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Alert className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {error || 'Course not found'}
              </AlertDescription>
            </Alert>
            <Button onClick={() => router.back()} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
        <Navbar />

        {/* Hero Section */}
        <div className="bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Button
                onClick={() => router.back()}
                variant="outline"
                className="mb-6 bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Courses
              </Button>

              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                  {getCategoryIcon(course.category || 'default')}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-white/20 backdrop-blur-sm border-white/30 text-white">
                    {course.category}
                  </Badge>
                  <Badge className={`backdrop-blur-sm border-white/30 ${course.level === 'Beginner' ? 'bg-green-500/30 text-white' :
                    course.level === 'Intermediate' ? 'bg-yellow-500/30 text-white' :
                      'bg-red-500/30 text-white'
                    }`}>
                    {course.level}
                  </Badge>
                  {course.certification && (
                    <Badge className="bg-green-500/30 backdrop-blur-sm border-white/30 text-white">
                      <Award className="h-3 w-3 mr-1" />
                      Certified
                    </Badge>
                  )}
                </div>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {course.name}
              </h1>
              <p className="text-xl text-purple-100 max-w-3xl mb-6">
                {course.description}
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400 mr-2" />
                  <span className="font-semibold">{course.rating}</span>
                  <span className="ml-1 text-purple-200">({course.studentsEnrolled?.toLocaleString()} students)</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center">
                  <Globe className="h-5 w-5 mr-2" />
                  <span>{course.mode}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 -mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">

              {/* Quick Stats Cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                <Card className="border-2 border-purple-200 hover:shadow-lg transition-all">
                  <CardContent className="p-4 text-center">
                    <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="font-bold text-lg">{course.duration}</p>
                  </CardContent>
                </Card>
                <Card className="border-2 border-blue-200 hover:shadow-lg transition-all">
                  <CardContent className="p-4 text-center">
                    <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Students</p>
                    <p className="font-bold text-lg">{course.studentsEnrolled?.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card className="border-2 border-orange-200 hover:shadow-lg transition-all">
                  <CardContent className="p-4 text-center">
                    <Star className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Rating</p>
                    <p className="font-bold text-lg">{course.rating}/5</p>
                  </CardContent>
                </Card>
                <Card className="border-2 border-green-200 hover:shadow-lg transition-all">
                  <CardContent className="p-4 text-center">
                    <Globe className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Mode</p>
                    <p className="font-bold text-lg">{course.mode}</p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Tabs Content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-5 mb-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="syllabus">Syllabus</TabsTrigger>
                    <TabsTrigger value="reviews">Reviews</TabsTrigger>
                    <TabsTrigger value="faq">FAQ</TabsTrigger>
                    <TabsTrigger value="career">Career</TabsTrigger>
                  </TabsList>

                  {/* Overview Tab */}
                  <TabsContent value="overview" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>About This Course</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h3 className="font-semibold text-lg mb-2">What You'll Learn</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {course.skills?.map((skill, index) => (
                              <div key={index} className="flex items-start">
                                <CheckCircle className="h-5 w-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
                                <span className="text-gray-700">{skill}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold text-lg mb-2">Prerequisites</h3>
                          <div className="space-y-2">
                            {course.prerequisites?.map((prereq, index) => (
                              <div key={index} className="flex items-start">
                                <CheckCircle className="h-5 w-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                                <span className="text-gray-700">{prereq}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-200">
                          <h3 className="font-semibold text-lg mb-2 flex items-center">
                            <GraduationCap className="h-5 w-5 mr-2 text-purple-600" />
                            Eligibility
                          </h3>
                          <p className="text-gray-700">{course.eligibility}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Syllabus Tab */}
                  <TabsContent value="syllabus" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Course Curriculum</CardTitle>
                        <CardDescription>
                          {course.syllabus?.length || 0} modules • {course.duration}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {course.syllabus && Array.isArray(course.syllabus) && course.syllabus.length > 0 ? (
                            course.syllabus.map((module, index) => (
                              <div key={index} className="border-2 border-purple-100 rounded-lg p-4 hover:border-purple-300 transition-all">
                                <div className="flex justify-between items-center mb-3">
                                  <h4 className="font-semibold text-lg">{module.module}</h4>
                                  <Badge variant="outline" className="bg-purple-50">{module.duration}</Badge>
                                </div>
                                <ul className="space-y-2">
                                  {module.topics && Array.isArray(module.topics) ? module.topics.map((topic, topicIndex) => (
                                    <li key={topicIndex} className="flex items-center text-gray-700">
                                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                                      {topic}
                                    </li>
                                  )) : (
                                    <li className="text-gray-500 italic">No topics available</li>
                                  )}
                                </ul>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8">
                              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                              <h3 className="text-lg font-medium text-gray-900 mb-2">No Syllabus Available</h3>
                              <p className="text-gray-500">Detailed syllabus information is not available for this course.</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Reviews Tab */}
                  <TabsContent value="reviews" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Student Reviews</CardTitle>
                        <CardDescription>See what our students are saying</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Rating Summary */}
                        <div className="flex items-center gap-8 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                          <div className="text-center">
                            <div className="text-5xl font-bold text-purple-600">{course.rating}</div>
                            <div className="flex justify-center my-2">
                              {renderStars(Math.round(course.rating || 0))}
                            </div>
                            <p className="text-sm text-gray-600">{course.studentsEnrolled?.toLocaleString()} ratings</p>
                          </div>
                          <div className="flex-1 space-y-2">
                            {[5, 4, 3, 2, 1].map((star) => (
                              <div key={star} className="flex items-center gap-2">
                                <span className="text-sm w-12">{star} star</span>
                                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-yellow-400"
                                    style={{ width: `${star === 5 ? 70 : star === 4 ? 20 : star === 3 ? 5 : star === 2 ? 3 : 2}%` }}
                                  />
                                </div>
                                <span className="text-sm text-gray-600 w-12">{star === 5 ? '70%' : star === 4 ? '20%' : star === 3 ? '5%' : star === 2 ? '3%' : '2%'}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Individual Reviews */}
                        <div className="space-y-4">
                          {mockReviews.map((review) => (
                            <div key={review.id} className="border rounded-lg p-4 hover:shadow-md transition-all">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center text-white font-semibold">
                                    {review.userName.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <p className="font-semibold">{review.userName}</p>
                                      {review.verified && (
                                        <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                          Verified
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="flex">
                                        {renderStars(review.rating)}
                                      </div>
                                      <span className="text-sm text-gray-500">{review.date}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <p className="text-gray-700 mb-3">{review.comment}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <button className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                                  <ThumbsUp className="h-4 w-4" />
                                  Helpful ({review.helpful})
                                </button>
                                <button className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                                  <MessageSquare className="h-4 w-4" />
                                  Reply
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* FAQ Tab */}
                  <TabsContent value="faq" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Frequently Asked Questions</CardTitle>
                        <CardDescription>Find answers to common questions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {mockFAQs.map((faq, index) => (
                            <div key={index} className="border rounded-lg overflow-hidden">
                              <button
                                onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                              >
                                <span className="font-semibold text-gray-900">{faq.question}</span>
                                {expandedFAQ === index ? (
                                  <ChevronUp className="h-5 w-5 text-gray-500" />
                                ) : (
                                  <ChevronDown className="h-5 w-5 text-gray-500" />
                                )}
                              </button>
                              <AnimatePresence>
                                {expandedFAQ === index && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden"
                                  >
                                    <div className="p-4 pt-0 text-gray-700 bg-gray-50">
                                      {faq.answer}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Career Tab */}
                  <TabsContent value="career" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Career Prospects</CardTitle>
                        <CardDescription>Potential career paths after completing this course</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {course.careerProspects?.map((career, index) => (
                            <div key={index} className="flex items-center p-4 border-2 border-purple-100 rounded-lg hover:border-purple-300 hover:shadow-md transition-all">
                              <div className="bg-purple-100 p-3 rounded-full mr-4">
                                <Briefcase className="h-6 w-6 text-purple-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold">{career}</h4>
                                <p className="text-sm text-gray-600">High demand career path</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
                          <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                            <TrendingUp className="h-5 w-5 mr-2" />
                            Career Support
                          </h4>
                          <p className="text-blue-800">Get career guidance, resume building, and interview preparation support throughout your learning journey.</p>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </motion.div>
            </div>

            {/* Sticky Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="sticky top-24"
              >
                <Card className="border-2 border-purple-200 shadow-xl">
                  <div className="h-2 bg-gradient-to-r from-purple-500 to-cyan-500" />
                  <CardContent className="p-6 space-y-4">
                    {/* Price */}
                    <div className="text-center pb-4 border-b">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <IndianRupee className="h-6 w-6 text-purple-600" />
                        <span className="text-4xl font-bold text-purple-600">
                          {course.fees?.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">One-time payment</p>
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-3">
                      <Button
                        onClick={handleEnroll}
                        disabled={applying || hasApplied}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-6 text-lg"
                      >
                        {applying ? (
                          <>
                            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                            Enrolling...
                          </>
                        ) : hasApplied ? (
                          <>
                            <CheckCircle className="h-5 w-5 mr-2" />
                            Already Enrolled
                          </>
                        ) : (
                          'Enroll Now'
                        )}
                      </Button>

                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          onClick={toggleBookmark}
                          disabled={bookmarking}
                          variant="outline"
                          className="w-full"
                        >
                          <Heart className={`h-4 w-4 mr-2 ${isBookmarked ? 'fill-red-500 text-red-500' : ''}`} />
                          {isBookmarked ? 'Saved' : 'Save'}
                        </Button>
                        <Button variant="outline" className="w-full">
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </Button>
                      </div>
                    </div>

                    {/* What's Included */}
                    <div className="pt-4 border-t space-y-3">
                      <h3 className="font-semibold text-lg">This course includes:</h3>
                      <div className="space-y-2 text-sm">
                        {(course.courseIncludes && course.courseIncludes.length > 0 ? course.courseIncludes : [
                          'Video lectures',
                          'Downloadable resources',
                          'Certificate of completion',
                          'Mobile & desktop access',
                          'Lifetime access'
                        ]).map((item, index) => {
                          // Determine icon based on item text
                          let IconComponent = CheckCircle;
                          if (item.toLowerCase().includes('video')) IconComponent = Play;
                          else if (item.toLowerCase().includes('download')) IconComponent = Download;
                          else if (item.toLowerCase().includes('certificate')) IconComponent = Award;
                          else if (item.toLowerCase().includes('mobile') || item.toLowerCase().includes('desktop')) IconComponent = Smartphone;
                          else if (item.toLowerCase().includes('lifetime') || item.toLowerCase().includes('access')) IconComponent = Clock;

                          return (
                            <div key={index} className="flex items-center text-gray-700">
                              <IconComponent className="h-4 w-4 mr-2 text-purple-600 flex-shrink-0" />
                              <span>{item}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Money-back Guarantee */}
                    <div className="pt-4 border-t">
                      <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                        <Shield className="h-5 w-5 text-green-600 flex-shrink-0" />
                        <p className="text-sm text-green-800 font-medium">30-day money-back guarantee</p>
                      </div>
                    </div>

                    {/* External Link */}
                    {course.courseLink && (
                      <Button
                        onClick={() => window.open(course.courseLink, '_blank')}
                        variant="outline"
                        className="w-full"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Visit Course Page
                      </Button>
                    )}
                  </CardContent>
                </Card>

                {/* Provider Info */}
                <Card className="mt-6 border-2 border-gray-200">
                  <CardHeader>
                    <CardTitle className="text-lg">About the Provider</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center text-white font-bold text-xl">
                        {course.provider?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold">{course.provider}</p>
                        <div className="flex items-center text-sm text-gray-600">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                          <span>4.7 provider rating</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Trusted education provider with thousands of successful students worldwide.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}