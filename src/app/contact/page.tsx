'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  HelpCircle,
  Users,
  FileText,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion } from 'framer-motion';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [emailWarning, setEmailWarning] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Save to Firestore
      const contactData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || '',
        subject: formData.subject,
        message: formData.message,
        timestamp: new Date(),
        status: 'new'
      };

      await addDoc(collection(db, 'contacts'), contactData);

      // Send email notification (non-blocking)
      try {
        const response = await fetch('/api/send-contact-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(contactData),
        });

        const result = await response.json();

        // Check if email was sent successfully
        if (result.success && result.emailSent) {
          // Email sent successfully - no warning needed
          if (process.env.NODE_ENV === 'development') {
            console.log('✅ Email notification sent');
          }
        } else if (result.success && !result.emailSent) {
          // Form saved but email failed - show warning
          if (result.warning) {
            setEmailWarning(`Your message was saved successfully! ${result.warning}`);
          }
          if (process.env.NODE_ENV === 'development') {
            console.warn('⚠️ Email notification not sent:', result.warning);
          }
        }
      } catch (emailError) {
        // Email API call failed completely - still okay since data is saved
        if (process.env.NODE_ENV === 'development') {
          console.warn('⚠️ Email API call failed:', emailError);
        }
        setEmailWarning('Your message was saved successfully! Email notification may have failed.');
      }

      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        category: '',
        message: ''
      });
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error submitting form:', error);
      }
      // Show error to user
      alert('There was an error submitting your message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: <Mail className="h-6 w-6 text-blue-600" />,
      title: 'Email Support',
      primary: 'support@edupathpro.com',
      secondary: 'Response within 24 hours'
    },
    {
      icon: <Phone className="h-6 w-6 text-green-600" />,
      title: 'Phone Support',
      primary: '+91 94216-12345',
      secondary: 'Mon-Fri, 9 AM - 6 PM'
    },
    {
      icon: <MapPin className="h-6 w-6 text-red-600" />,
      title: 'Office Location',
      primary: 'Pune, India',
      secondary: 'Available for consultations'
    }
  ];

  const faqCategories = [
    {
      id: 'general',
      icon: <HelpCircle className="h-5 w-5" />,
      title: 'General Questions',
      questions: [
        {
          question: 'What is EduPath Pro?',
          answer: 'EduPath Pro is a comprehensive educational platform that helps students make informed decisions about their career and education. We provide career guidance, college recommendations, scholarship information, and educational resources.'
        },
        {
          question: 'How do I get started with EduPath Pro?',
          answer: 'Simply create an account by clicking the Register button. Once registered, you can take our aptitude quiz, explore career options, browse colleges, and access our extensive resource library.'
        },
        {
          question: 'Is EduPath Pro free to use?',
          answer: 'Yes! EduPath Pro offers many free features including career exploration, college browsing, and basic resources. Some premium features may require a subscription in the future.'
        },
        {
          question: 'How accurate are the career recommendations?',
          answer: 'Our recommendations are based on scientifically validated aptitude tests, your interests, and academic performance. While highly accurate, they should be used as guidance alongside your own research and counselor advice.'
        }
      ]
    },
    {
      id: 'career',
      icon: <Users className="h-5 w-5" />,
      title: 'Career Guidance',
      questions: [
        {
          question: 'How does the aptitude quiz work?',
          answer: 'Our aptitude quiz evaluates your strengths, interests, and personality traits across multiple dimensions. It takes about 15-20 minutes to complete and provides personalized career recommendations based on your results.'
        },
        {
          question: 'Can I retake the aptitude quiz?',
          answer: 'Yes, you can retake the quiz anytime from your dashboard. However, we recommend waiting at least a month between attempts to ensure meaningful results.'
        },
        {
          question: 'What career information do you provide?',
          answer: 'For each career, we provide detailed information including job descriptions, required qualifications, salary ranges, growth prospects, top companies, and recommended educational paths.'
        },
        {
          question: 'How do I explore different career paths?',
          answer: 'Visit the Careers section to browse careers by category, or take our aptitude quiz for personalized recommendations. You can also use the search function to find specific careers.'
        }
      ]
    },
    {
      id: 'applications',
      icon: <FileText className="h-5 w-5" />,
      title: 'Applications',
      questions: [
        {
          question: 'How do I track my college applications?',
          answer: 'Use the Applications page to add colleges you\'re applying to, set deadlines, track application status, and receive reminders. You can also upload required documents and notes.'
        },
        {
          question: 'Can I remove applications I no longer need?',
          answer: 'Yes, you can remove any application from your Applications page by clicking the remove button. This action cannot be undone, so please confirm before removing.'
        },
        {
          question: 'How do I find scholarship opportunities?',
          answer: 'Browse our Scholarships section which lists various scholarships with eligibility criteria, application deadlines, and requirements. You can filter by category, amount, and deadline.'
        },
        {
          question: 'What information should I include in my applications?',
          answer: 'Include all required documents, maintain accurate deadlines, and regularly update your application status. Use our timeline feature to stay organized throughout the application process.'
        }
      ]
    },
    {
      id: 'technical',
      icon: <MessageCircle className="h-5 w-5" />,
      title: 'Technical Support',
      questions: [
        {
          question: 'I forgot my password. How can I reset it?',
          answer: 'On the login page, click "Forgot Password" and enter your email address. You\'ll receive a password reset link in your email within a few minutes.'
        },
        {
          question: 'Why can\'t I access certain features?',
          answer: 'Some features require you to be logged in. Make sure you\'re signed in to your account. If you\'re still having issues, try clearing your browser cache or using a different browser.'
        },
        {
          question: 'The website is loading slowly. What should I do?',
          answer: 'Try refreshing the page, clearing your browser cache, or checking your internet connection. If the problem persists, please contact our support team.'
        },
        {
          question: 'How do I update my profile information?',
          answer: 'Go to your Profile page from the dashboard or navigation menu. You can update your personal information, academic details, and preferences there.'
        },
        {
          question: 'Are my data and privacy protected?',
          answer: 'Yes, we take data privacy seriously. All your personal information is encrypted and stored securely. We never share your data with third parties without your consent.'
        }
      ]
    }
  ];

  const subjects = [
    'General Inquiry',
    'Technical Support',
    'Career Guidance',
    'Account Issues',
    'Other'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Premium Header */}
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
              <Mail className="h-10 w-10 text-purple-600" />
            </div>
          </motion.div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Get In Touch</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Have questions about your career journey? Need help with our platform?
            We're here to support you every step of the way. 💬
          </p>
        </motion.div>

        {/* Contact Information Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          {contactInfo.map((info, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.6, type: "spring" }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group"
            >
              <Card className="h-full text-center hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-300 bg-white/80 backdrop-blur-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="relative">
                  <motion.div
                    className="mx-auto mb-4 p-4 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 w-fit"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    {info.icon}
                  </motion.div>
                  <CardTitle className="text-xl font-bold text-gray-800">{info.title}</CardTitle>
                  <CardDescription className="font-bold text-lg text-gray-900 mt-2">
                    {info.primary}
                  </CardDescription>
                  <CardDescription className="text-sm text-purple-600 font-medium mt-1">
                    {info.secondary}
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="lg:col-span-2"
          >
            <Card className="relative border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 bg-white/95 backdrop-blur-md overflow-hidden">
              {/* Animated gradient border */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-75"></div>
              <div className="absolute inset-[2px] bg-white rounded-lg"></div>
              
              {/* Content */}
              <div className="relative">
                <CardHeader className="pb-8">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                  >
                    <CardTitle className="flex items-center text-4xl font-bold mb-3">
                      <motion.div 
                        className="p-3 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 mr-4 shadow-lg"
                        whileHover={{ rotate: 360, scale: 1.1 }}
                        transition={{ duration: 0.6 }}
                      >
                        <Send className="h-8 w-8 text-white" />
                      </motion.div>
                      <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Send us a Message
                      </span>
                    </CardTitle>
                    <CardDescription className="text-lg text-gray-600 ml-16">
                      We'd love to hear from you! Fill out the form and we'll respond within 24 hours ⚡
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                
                <CardContent className="px-8 pb-8">
                  {submitted ? (
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="space-y-4"
                    >
                      <Alert className="border-2 border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 shadow-lg">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <AlertDescription className="text-green-800 font-medium">
                          🎉 Thank you for your message! We've received your inquiry and will respond within 24 hours.
                        </AlertDescription>
                      </Alert>
                      {emailWarning && (
                        <Alert className="border-2 border-yellow-300 bg-gradient-to-r from-yellow-50 to-orange-50 shadow-lg">
                          <AlertTriangle className="h-5 w-5 text-yellow-600" />
                          <AlertDescription className="text-yellow-800 font-medium">
                            {emailWarning}
                          </AlertDescription>
                        </Alert>
                      )}
                      <Button
                        onClick={() => setSubmitted(false)}
                        className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 shadow-lg hover:shadow-xl transition-all"
                        size="lg"
                      >
                        Send Another Message
                      </Button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Personal Information Section */}
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2 mb-4">
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-300 to-transparent"></div>
                          <span className="text-sm font-semibold text-purple-600 px-3">Personal Information</span>
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-300 to-transparent"></div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <Label htmlFor="name" className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                              <Users className="h-4 w-4 mr-2 text-blue-500" />
                              Full Name *
                            </Label>
                            {isClient ? (
                              <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                placeholder="John Doe"
                                className="border-2 border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all h-12 text-base"
                                required
                              />
                            ) : (
                              <div className="h-12 bg-gray-100 rounded-md animate-pulse"></div>
                            )}
                          </motion.div>
                          
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <Label htmlFor="email" className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                              <Mail className="h-4 w-4 mr-2 text-purple-500" />
                              Email Address *
                            </Label>
                            {isClient ? (
                              <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleInputChange('email', e.target.value)}
                                placeholder="john@example.com"
                                className="border-2 border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all h-12 text-base"
                                required
                              />
                            ) : (
                              <div className="h-12 bg-gray-100 rounded-md animate-pulse"></div>
                            )}
                          </motion.div>
                        </div>
                      </div>

                      {/* Contact Details Section */}
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2 mb-4">
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>
                          <span className="text-sm font-semibold text-blue-600 px-3">Contact Details</span>
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                              <Phone className="h-4 w-4 mr-2 text-green-500" />
                              Phone Number
                            </Label>
                            {isClient ? (
                              <Input
                                id="phone"
                                value={formData.phone}
                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                placeholder="+91 98765 43210"
                                className="border-2 border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all h-12 text-base"
                              />
                            ) : (
                              <div className="h-12 bg-gray-100 rounded-md animate-pulse"></div>
                            )}
                          </motion.div>
                          
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <Label htmlFor="subject" className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                              <FileText className="h-4 w-4 mr-2 text-pink-500" />
                              Subject *
                            </Label>
                            {isClient ? (
                              <Select
                                value={formData.subject}
                                onValueChange={(value) => handleInputChange('subject', value)}
                                required
                              >
                                <SelectTrigger className="border-2 border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all h-12 text-base">
                                  <SelectValue placeholder="Choose a topic" />
                                </SelectTrigger>
                                <SelectContent>
                                  {subjects.map(subject => (
                                    <SelectItem key={subject} value={subject} className="text-base">
                                      {subject}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <div className="h-12 bg-gray-100 rounded-md animate-pulse"></div>
                            )}
                          </motion.div>
                        </div>
                      </div>

                      {/* Message Section */}
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2 mb-4">
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-pink-300 to-transparent"></div>
                          <span className="text-sm font-semibold text-pink-600 px-3">Your Message</span>
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-pink-300 to-transparent"></div>
                        </div>
                        
                        <motion.div
                          whileHover={{ scale: 1.01 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <Label htmlFor="message" className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                            <MessageCircle className="h-4 w-4 mr-2 text-purple-500" />
                            Message *
                          </Label>
                          {isClient ? (
                            <Textarea
                              id="message"
                              value={formData.message}
                              onChange={(e) => handleInputChange('message', e.target.value)}
                              placeholder="Tell us how we can help you... We're here to support your educational journey!"
                              rows={6}
                              className="border-2 border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all text-base resize-none"
                              required
                            />
                          ) : (
                            <div className="h-40 bg-gray-100 rounded-md animate-pulse"></div>
                          )}
                          <p className="text-xs text-gray-500 mt-2">
                            {formData.message.length} / 1000 characters
                          </p>
                        </motion.div>
                      </div>

                      {/* Submit Button */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          type="submit"
                          disabled={loading || !formData.name || !formData.email || !formData.subject || !formData.message}
                          className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 shadow-xl hover:shadow-2xl transition-all duration-300 h-14 text-lg font-semibold"
                          size="lg"
                        >
                          {loading ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                              Sending Your Message...
                            </>
                          ) : (
                            <>
                              <Send className="h-5 w-5 mr-3" />
                              Send Message
                            </>
                          )}
                        </Button>
                      </motion.div>
                      
                      <p className="text-center text-sm text-gray-500 mt-4">
                        🔒 Your information is secure and will never be shared with third parties
                      </p>
                    </form>
                  )}
                </CardContent>
              </div>
            </Card>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="space-y-6"
          >
            {/* FAQ Categories */}
            <Card className="border-2 border-gray-200 shadow-xl bg-white/90 backdrop-blur-sm">
              <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
              <CardHeader>
                <CardTitle className="flex items-center text-xl font-bold">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-100 to-pink-100 mr-2">
                    <HelpCircle className="h-5 w-5 text-purple-600" />
                  </div>
                  Quick Help
                </CardTitle>
                <CardDescription>
                  Browse common questions by category 📚
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {faqCategories.map((category, index) => (
                  <div key={category.id} className="border rounded-lg overflow-hidden">
                    <div
                      className="flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => toggleCategory(category.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="text-gray-500">{category.icon}</div>
                        <h4 className="font-medium text-gray-900">{category.title}</h4>
                      </div>
                      {expandedCategory === category.id ? (
                        <ChevronUp className="h-4 w-4 text-gray-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-500" />
                      )}
                    </div>

                    {expandedCategory === category.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t"
                      >
                        <div className="p-4 space-y-4 bg-gray-50">
                          {category.questions.map((faq, faqIndex) => (
                            <div key={faqIndex} className="space-y-2">
                              <h5 className="font-medium text-sm text-gray-900 flex items-start">
                                <span className="text-blue-600 mr-2 mt-1">Q:</span>
                                {faq.question}
                              </h5>
                              <p className="text-sm text-gray-600 ml-4 leading-relaxed">
                                <span className="text-green-600 mr-2">A:</span>
                                {faq.answer}
                              </p>
                              {faqIndex < category.questions.length - 1 && (
                                <hr className="my-3 border-gray-200" />
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Support Hours */}
            <Card className="border-2 border-gray-200 shadow-xl bg-white/90 backdrop-blur-sm">
              <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500"></div>
              <CardHeader>
                <CardTitle className="flex items-center text-xl font-bold">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-green-100 to-emerald-100 mr-2">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  Support Hours
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Monday - Friday</span>
                  <span className="font-medium">9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email Support</span>
                  <span className="font-medium text-green-600">24/7</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>


      </div>
    </div>
  );
}