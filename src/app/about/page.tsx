'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Target,
  Heart,
  Award,
  BookOpen,
  TrendingUp,
  Shield,
  Lightbulb,
  Star,
  Code,
  Rocket,
  Zap,
  Github,
  Linkedin,
  Mail,
  Globe,
  ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';

export default function AboutPage() {
  const features = [
    {
      icon: <Target className="h-6 w-6 text-blue-600" />,
      title: 'Personalized Guidance',
      description: 'AI-powered career recommendations tailored to your unique profile'
    },
    {
      icon: <BookOpen className="h-6 w-6 text-green-600" />,
      title: 'Comprehensive Resources',
      description: 'Access courses, colleges, and scholarships in one place'
    },
    {
      icon: <TrendingUp className="h-6 w-6 text-purple-600" />,
      title: 'Progress Tracking',
      description: 'Monitor your journey with detailed analytics and insights'
    },
    {
      icon: <Shield className="h-6 w-6 text-red-600" />,
      title: 'Trusted Information',
      description: 'Verified and up-to-date information from reliable sources'
    }
  ];

  const techStack = [
    { name: 'Next.js', color: 'bg-black text-white' },
    { name: 'React', color: 'bg-blue-500 text-white' },
    { name: 'TypeScript', color: 'bg-blue-600 text-white' },
    { name: 'Tailwind CSS', color: 'bg-cyan-500 text-white' },
    { name: 'Firebase', color: 'bg-orange-500 text-white' },
    { name: 'Framer Motion', color: 'bg-pink-500 text-white' }
  ];

  const socialLinks = [
    {
      name: 'GitHub',
      icon: <Github className="h-5 w-5" />,
      url: 'https://github.com/Meghraj2004',
      color: 'hover:bg-gray-900 hover:text-white'
    },
    {
      name: 'LinkedIn',
      icon: <Linkedin className="h-5 w-5" />,
      url: 'https://www.linkedin.com/in/megharaj-dandgavhal-832683259',
      color: 'hover:bg-blue-600 hover:text-white'
    },
    {
      name: 'Email',
      icon: <Mail className="h-5 w-5" />,
      url: 'mailto:megharajdandgavhal2004@gmail.com',
      color: 'hover:bg-red-500 hover:text-white'
    },
    {
      name: 'Portfolio',
      icon: <Globe className="h-5 w-5" />,
      url: 'https://meghportfolio.vercel.app/',
      color: 'hover:bg-purple-600 hover:text-white'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div
            className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-1 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-2xl"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="bg-white rounded-full w-20 h-20 flex items-center justify-center">
              <Rocket className="h-10 w-10 text-purple-600" />
            </div>
          </motion.div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            About EduPath Pro
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Empowering students with AI-powered career guidance and comprehensive educational resources 🎓
          </p>
        </motion.div>

        {/* Mission & Vision */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16"
        >
          <Card className="border-2 border-gray-200 shadow-xl hover:shadow-2xl transition-all bg-white/90 backdrop-blur-sm group relative overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <CardHeader className="relative">
              <CardTitle className="flex items-center text-2xl font-bold">
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-100 to-cyan-100 mr-3">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <p className="text-gray-600 leading-relaxed">
                To democratize access to quality career guidance, ensuring every student can make informed decisions about their future 🎯
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-gray-200 shadow-xl hover:shadow-2xl transition-all bg-white/90 backdrop-blur-sm group relative overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <CardHeader className="relative">
              <CardTitle className="flex items-center text-2xl font-bold">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-100 to-pink-100 mr-3">
                  <Lightbulb className="h-6 w-6 text-purple-600" />
                </div>
                Our Vision
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <p className="text-gray-600 leading-relaxed">
                To become India's leading platform for career guidance with AI-powered recommendations and expert mentorship 💡
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Why Choose Us?
          </h2>
          <p className="text-center text-gray-600 mb-10 max-w-2xl mx-auto">
            Discover what makes EduPath Pro the perfect partner for your educational journey
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1, type: "spring" }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group"
              >
                <Card className="h-full hover:shadow-xl transition-all border-2 hover:border-purple-300 bg-white/80 backdrop-blur-sm relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CardHeader className="relative">
                    <motion.div
                      className="mb-3 p-3 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 w-fit"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      {feature.icon}
                    </motion.div>
                    <CardTitle className="text-lg font-bold">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="relative">
                    <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Developer Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Meet the Developer
          </h2>
          <p className="text-center text-gray-600 mb-10 max-w-2xl mx-auto">
            The mind behind EduPath Pro
          </p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, type: "spring" }}
            className="max-w-4xl mx-auto"
          >
            <Card className="border-2 border-gray-200 shadow-2xl bg-white/90 backdrop-blur-sm overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  {/* Profile Image */}
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl blur-xl opacity-50"></div>
                    <div className="relative w-48 h-48 rounded-3xl overflow-hidden border-4 border-white shadow-2xl">
                      <Image
                        src="/dev.jpg"
                        alt="Megharaj Dandgavhal"
                        fill
                        className="object-cover"
                        priority
                      />
                    </div>
                  </motion.div>

                  {/* Profile Info */}
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      Megharaj Dandgavhal
                    </h3>
                    <p className="text-xl text-purple-600 font-semibold mb-4">Frontend Developer</p>
                    <p className="text-gray-600 leading-relaxed mb-6">
                      Passionate about creating intuitive and engaging web experiences.
                      Specialized in building modern, responsive applications using cutting-edge technologies.
                    </p>

                    {/* Social Links */}
                    <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-6">
                      {socialLinks.map((social, index) => (
                        <motion.a
                          key={index}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          whileHover={{ scale: 1.1, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-gray-300 bg-white transition-all ${social.color}`}
                        >
                          {social.icon}
                          <span className="font-medium">{social.name}</span>
                        </motion.a>
                      ))}
                    </div>

                    {/* Tech Stack */}
                    <div>
                      <p className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">Tech Stack</p>
                      <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                        {techStack.map((tech, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.9 + index * 0.05 }}
                            whileHover={{ scale: 1.1 }}
                          >
                            <Badge className={`${tech.color} px-3 py-1 font-medium`}>
                              {tech.name}
                            </Badge>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="relative rounded-3xl p-10 text-white overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-10"></div>
          <div className="relative text-center">
            <h2 className="text-4xl font-bold mb-4">Ready to Start Your Journey? 🚀</h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Take our career aptitude quiz and discover the perfect path for your future
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                size="lg"
                className="bg-white text-purple-600 hover:bg-gray-100 font-bold text-lg px-8 py-6 rounded-xl shadow-2xl"
                onClick={() => window.location.href = '/quiz'}
              >
                <Zap className="h-5 w-5 mr-2" />
                Take the Quiz Now
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}