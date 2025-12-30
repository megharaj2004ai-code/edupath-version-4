'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle,
  Star,
  BookOpen,
  Building2,
  Trophy,
  ArrowLeft
} from 'lucide-react';
import { motion } from 'framer-motion';

// Stream information data
const streamInfo = {
  science: {
    name: 'Science & Research',
    description: 'Explore the mysteries of the natural world through research and experimentation',
    careers: ['Research Scientist', 'Laboratory Technician', 'Data Analyst', 'Environmental Scientist', 'Biomedical Researcher', 'Physicist', 'Chemist', 'Marine Biologist']
  },
  engineering: {
    name: 'Engineering & Technology',
    description: 'Design and build solutions that shape the future of technology',
    careers: ['Software Engineer', 'Mechanical Engineer', 'Civil Engineer', 'Electrical Engineer', 'Aerospace Engineer', 'Computer Hardware Engineer', 'Robotics Engineer']
  },
  medical: {
    name: 'Medical & Healthcare',
    description: 'Dedicate your career to healing, caring, and improving human health',
    careers: ['Doctor', 'Nurse', 'Pharmacist', 'Physical Therapist', 'Medical Technologist', 'Surgeon', 'Dentist', 'Veterinarian']
  },
  arts: {
    name: 'Arts & Creative',
    description: 'Express creativity and bring beauty to the world through various art forms',
    careers: ['Graphic Designer', 'Photographer', 'Artist', 'Film Director', 'Writer', 'Musician', 'Interior Designer', 'Fashion Designer']
  },
  business: {
    name: 'Business & Management',
    description: 'Lead organizations and drive economic growth through strategic thinking',
    careers: ['Business Analyst', 'Marketing Manager', 'Financial Advisor', 'Project Manager', 'Entrepreneur', 'Sales Manager', 'HR Manager']
  },
  humanities: {
    name: 'Humanities & Social Sciences',
    description: 'Study human society, culture, and behavior to make meaningful impact',
    careers: ['Psychologist', 'Social Worker', 'Teacher', 'Historian', 'Anthropologist', 'Journalist', 'Political Scientist', 'Counselor']
  },
  commerce: {
    name: 'Commerce & Finance',
    description: 'Navigate the world of finance, trade, and economic systems',
    careers: ['Accountant', 'Investment Banker', 'Financial Analyst', 'Auditor', 'Tax Consultant', 'Stock Broker', 'Insurance Agent']
  }
};

const getStreamInfo = (stream: string) => {
  return streamInfo[stream as keyof typeof streamInfo] || {
    name: 'Unknown Stream',
    description: 'Career information not available',
    careers: []
  };
};

const getRecommendations = (scores: Record<string, number>) => {
  const sortedStreams = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  return {
    primary: sortedStreams[0] || null,
    secondary: sortedStreams[1] || null,
    tertiary: sortedStreams[2] || null
  };
};

function QuizResults() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [quizData, setQuizData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get quiz results from URL params or session storage
    const resultsParam = searchParams.get('results');
    
    if (resultsParam) {
      try {
        const decodedResults = JSON.parse(decodeURIComponent(resultsParam));
        setQuizData(decodedResults);
      } catch (error) {
        console.error('Error parsing quiz results:', error);
        // Fallback to session storage
        const sessionResults = sessionStorage.getItem('quizResults');
        if (sessionResults) {
          setQuizData(JSON.parse(sessionResults));
        } else {
          // No results available, redirect to quiz
          router.push('/quiz');
          return;
        }
      }
    } else {
      // Try to get from session storage
      const sessionResults = sessionStorage.getItem('quizResults');
      if (sessionResults) {
        setQuizData(JSON.parse(sessionResults));
      } else {
        // No results available, redirect to quiz
        router.push('/quiz');
        return;
      }
    }
    
    setLoading(false);
  }, [searchParams, router]);

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your results...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!quizData) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-4">No quiz results found.</p>
            <Button onClick={() => router.push('/quiz')}>
              Take Quiz
            </Button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

const { streamScores } = quizData;
const recommendations = getRecommendations(streamScores);
  const maxScore = Math.max(...Object.values(streamScores).map(score => Number(score)));

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-6"
          >
            <Button
              variant="outline"
              onClick={() => router.push('/quiz')}
              className="flex items-center"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Quiz
            </Button>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Quiz Completed! 🎉</h1>
            <p className="text-gray-600">Here are your personalized career recommendations</p>
          </motion.div>

          {/* Recommendation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[recommendations.primary, recommendations.secondary, recommendations.tertiary].map((rec, index) => {
              if (!rec) return null;
              const [stream, score] = rec;
              const streamData = getStreamInfo(stream);
              const percentage = Math.round((score / maxScore) * 100);

              return (
                <motion.div
                  key={stream}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2, duration: 0.5 }}
                >
                  <Card 
                    className={`h-full cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 ${index === 0 ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => router.push('/recommendations')}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Badge variant={index === 0 ? 'default' : 'secondary'}>
                          {index === 0 ? 'Best Match' : index === 1 ? '2nd Match' : '3rd Match'}
                        </Badge>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-500 mr-1" />
                          <span className="font-semibold">{percentage}%</span>
                        </div>
                      </div>
                      <CardTitle className="text-xl">{streamData.name}</CardTitle>
                      <CardDescription>{streamData.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">Career Options:</h4>
                          <div className="flex flex-wrap gap-2">
                            {streamData.careers.slice(0, 3).map(career => (
                              <Badge key={career} variant="outline" className="text-xs">
                                {career}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Progress value={percentage} className="h-2" />
                        <div className="flex items-center justify-center text-sm text-blue-600 font-medium">
                          Click to view detailed recommendations →
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* What's Next Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="text-center space-y-4"
          >
            <h2 className="text-2xl font-bold">What's Next?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                onClick={() => router.push('/recommendations')}
                className="h-auto p-4"
              >
                <div className="text-center">
                  <BookOpen className="h-8 w-8 mx-auto mb-2" />
                  <div>
                    <div className="font-semibold">View Recommendations</div>
                    <div className="text-sm opacity-90">Detailed career analysis</div>
                  </div>
                </div>
              </Button>
              <Button 
                onClick={() => router.push('/colleges')}
                variant="outline" 
                className="h-auto p-4"
              >
                <div className="text-center">
                  <Building2 className="h-8 w-8 mx-auto mb-2" />
                  <div>
                    <div className="font-semibold">Find Colleges</div>
                    <div className="text-sm opacity-90">Search nearby institutions</div>
                  </div>
                </div>
              </Button>
              <Button 
                onClick={() => router.push('/scholarships')}
                variant="outline" 
                className="h-auto p-4"
              >
                <div className="text-center">
                  <Trophy className="h-8 w-8 mx-auto mb-2" />
                  <div>
                    <div className="font-semibold">View Scholarships</div>
                    <div className="text-sm opacity-90">Financial assistance</div>
                  </div>
                </div>
              </Button>
            </div>
          </motion.div>

          {/* Retake Quiz Option */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5 }}
            className="text-center mt-8"
          >
            <p className="text-gray-600 mb-4">Want to retake the quiz with different answers?</p>
            <Button 
              variant="outline"
              onClick={() => {
                // Clear quiz results from session storage
                sessionStorage.removeItem('quizResults');
                router.push('/quiz');
              }}
            >
              Retake Quiz
            </Button>
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default function QuizResultsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <QuizResults />
    </Suspense>
  );
}