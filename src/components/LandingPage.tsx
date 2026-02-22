'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import {
  GraduationCap,
  BookOpen,
  Building2,
  Trophy,
  Target,
  ArrowRight,
  CheckCircle,
  Brain,
  Map,
  Bell,
  Sparkles,
  Rocket,
  Zap,
  TrendingUp,
  Shield,
  Users
} from 'lucide-react';
import { motion } from 'framer-motion';
import { initializeDatabase } from '@/lib/database-init';

const features = [
  {
    icon: Brain,
    title: 'Smart Aptitude Quiz',
    description: 'Discover your strengths and ideal career paths through our comprehensive assessment',
    color: 'from-blue-500 to-cyan-500',
    href: '/quiz'
  },
  {
    icon: Map,
    title: 'Career Pathways',
    description: 'Visualize clear routes from courses to various career opportunities',
    color: 'from-purple-500 to-pink-500',
    href: '/courses'
  },
  {
    icon: Building2,
    title: 'College Directory',
    description: 'Find colleges with detailed information about courses and facilities',
    color: 'from-green-500 to-emerald-500',
    href: '/colleges'
  },
  {
    icon: Trophy,
    title: 'Scholarship Resources',
    description: 'Access scholarships and educational resources tailored to your profile',
    color: 'from-orange-500 to-red-500',
    href: '/scholarships'
  },
  {
    icon: Bell,
    title: 'Timeline Tracker',
    description: 'Never miss important dates with personalized notifications',
    color: 'from-indigo-500 to-blue-500',
    href: '/timeline'
  },
  {
    icon: Sparkles,
    title: 'AI Recommendations',
    description: 'Get personalized suggestions based on your unique profile',
    color: 'from-pink-500 to-rose-500',
    href: '/recommendations'
  }
];

const benefits = [
  {
    icon: Target,
    title: 'Personalized Guidance',
    description: 'AI-powered recommendations tailored to your goals'
  },
  {
    icon: Shield,
    title: 'Trusted Information',
    description: 'Verified and up-to-date educational resources'
  },
  {
    icon: TrendingUp,
    title: 'Track Progress',
    description: 'Monitor your educational journey with analytics'
  },
  {
    icon: Zap,
    title: 'Quick & Easy',
    description: 'Get started in minutes with our simple interface'
  }
];

export default function LandingPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    initializeDatabase();
  }, []);

  const handleFeatureClick = (href: string) => {
    if (user) {
      router.push(href);
    } else {
      router.push('/auth/login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-1 rounded-full w-24 h-24 mx-auto mb-8 flex items-center justify-center shadow-2xl"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="bg-white rounded-full w-20 h-20 flex items-center justify-center">
                  <Rocket className="h-10 w-10 text-purple-600" />
                </div>
              </motion.div>

              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                Discover Your Perfect
                <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Career Path
                </span>
              </h1>

              <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-4xl mx-auto leading-relaxed">
                Get personalized guidance for your education and career journey. Take our aptitude quiz,
                explore courses, find colleges, and access scholarships - all in one place. 🎓
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                {user ? (
                  <Link href="/dashboard">
                    <Button size="lg" className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-lg px-8 py-6 shadow-2xl hover:shadow-3xl hover:scale-105 transition-all">
                      Go to Dashboard
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/auth/register">
                      <Button size="lg" className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-lg px-8 py-6 shadow-2xl hover:shadow-3xl hover:scale-105 transition-all">
                        Get Started Free
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                    <Link href="/auth/login">
                      <Button variant="outline" size="lg" className="text-lg px-8 py-6 border-2 hover:bg-purple-50">
                        Sign In
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              <div className="flex flex-wrap justify-center items-center gap-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  Free to use
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  No hidden fees
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  Personalized guidance
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Everything You Need
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive tools and resources to make informed decisions about your future
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6, type: "spring" }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group"
                >
                  <Card
                    className="h-full hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-300 bg-white/80 backdrop-blur-sm cursor-pointer relative overflow-hidden"
                    onClick={() => handleFeatureClick(feature.href)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <CardHeader className="relative">
                      <motion.div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4 shadow-lg`}

                      >
                        <Icon className="h-7 w-7 text-white" />
                      </motion.div>
                      <CardTitle className="text-xl font-bold group-hover:text-purple-600 transition-colors">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                      <CardDescription className="text-gray-600 leading-relaxed mb-4">
                        {feature.description}
                      </CardDescription>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500 group-hover:text-purple-600 transition-colors font-medium">
                          {user ? 'Click to explore' : 'Login to access'}
                        </span>
                        <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Why Choose EduPath Pro?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The perfect platform for your educational journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1, type: "spring" }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <Card className="h-full text-center hover:shadow-xl transition-all border-2 hover:border-purple-300 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <motion.div
                        className="mx-auto mb-4 p-4 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 w-fit"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                      >
                        <Icon className="h-8 w-8 text-purple-600" />
                      </motion.div>
                      <CardTitle className="text-lg font-bold">{benefit.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-sm">{benefit.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative rounded-3xl p-12 text-white overflow-hidden text-center"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-10"></div>
            <div className="relative">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Shape Your Future? 🚀</h2>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Start your journey today with personalized career guidance and comprehensive resources
              </p>

              {!user && (
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/auth/register">
                    <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 font-bold text-lg px-8 py-6 shadow-2xl">
                      Start Your Journey
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/quiz">
                    <Button variant="outline" size="lg" className="border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-6">
                      Take Free Quiz
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* About & Contact Section */}
      <section className="py-16 px-4 bg-white/50">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Learn More About Us
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Discover our mission or get in touch with our team for personalized guidance
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/about">
                <Button size="lg" variant="outline" className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-6">
                  <BookOpen className="mr-2 h-5 w-5" />
                  About Us
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="border-2 border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white px-8 py-6">
                  <Users className="mr-2 h-5 w-5" />
                  Contact Us
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-2 rounded-lg">
                  <GraduationCap className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold">EduPath Pro</span>
              </div>
              <p className="text-gray-400">
                Your personalized career and education navigator for a brighter future.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Features</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/quiz" className="hover:text-white transition-colors">Aptitude Quiz</Link></li>
                <li><Link href="/courses" className="hover:text-white transition-colors">Career Mapping</Link></li>
                <li><Link href="/colleges" className="hover:text-white transition-colors">College Directory</Link></li>
                <li><Link href="/scholarships" className="hover:text-white transition-colors">Scholarships</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/resources" className="hover:text-white transition-colors">Education Resources</Link></li>
                <li><Link href="/timeline" className="hover:text-white transition-colors">Timeline</Link></li>
                <li><Link href="/recommendations" className="hover:text-white transition-colors">AI Recommendations</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 EduPath Pro. All rights reserved. Built with ❤️ for students.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}