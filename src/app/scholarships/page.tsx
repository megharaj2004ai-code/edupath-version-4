'use client';

import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy, addDoc, deleteDoc } from 'firebase/firestore';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Trophy,
  Search,
  Filter,
  ExternalLink,
  Calendar,
  IndianRupee,
  FileText,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  BookOpen,
  GraduationCap,
  Loader2,
  Heart,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Star
} from 'lucide-react';
import { motion } from 'framer-motion';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import { Scholarship } from '@/types';
import Link from 'next/link';

const categories = ['General', 'SC', 'ST', 'OBC', 'EWS', 'Minority'];
const classes = ['10', '12', 'Graduation', 'Post-Graduation'];
const providers = ['Central Government', 'State Government', 'NGO', 'Private'];

export default function ScholarshipsPage() {
  const { user } = useAuth();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [filteredScholarships, setFilteredScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [showExpired, setShowExpired] = useState(false);
  const [bookmarkedItems, setBookmarkedItems] = useState<Set<string>>(new Set());

  const fetchBookmarks = async () => {
    if (!user) return;
    try {
      const bookmarksQuery = query(
        collection(db, 'bookmarks'),
        where('userId', '==', user.uid),
        where('itemType', '==', 'scholarship')
      );
      const bookmarksSnapshot = await getDocs(bookmarksQuery);
      const bookmarkedItemIds = new Set(bookmarksSnapshot.docs.map(doc => doc.data().itemId));
      setBookmarkedItems(bookmarkedItemIds);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    }
  };

  const toggleBookmark = async (scholarship: Scholarship, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) return;

    const isBookmarked = bookmarkedItems.has(scholarship.id);

    try {
      if (isBookmarked) {
        // Remove bookmark
        const bookmarksQuery = query(
          collection(db, 'bookmarks'),
          where('userId', '==', user.uid),
          where('itemId', '==', scholarship.id),
          where('itemType', '==', 'scholarship')
        );
        const bookmarksSnapshot = await getDocs(bookmarksQuery);

        if (!bookmarksSnapshot.empty) {
          await deleteDoc(bookmarksSnapshot.docs[0].ref);
          setBookmarkedItems(prev => {
            const newSet = new Set(prev);
            newSet.delete(scholarship.id);
            return newSet;
          });
        }
      } else {
        // Add bookmark
        await addDoc(collection(db, 'bookmarks'), {
          userId: user.uid,
          itemId: scholarship.id,
          itemType: 'scholarship',
          itemData: {
            title: scholarship.name,
            provider: scholarship.provider,
            deadline: scholarship.applicationDeadline,
            amount: scholarship.amount
          },
          createdAt: new Date()
        });

        setBookmarkedItems(prev => new Set([...prev, scholarship.id]));
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  useEffect(() => {
    fetchData();
    fetchBookmarks();
  }, [user]);

  useEffect(() => {
    filterScholarships();
  }, [scholarships, searchTerm, selectedCategory, selectedClass, selectedProvider, showExpired]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch scholarships
      const scholarshipsQuery = query(
        collection(db, 'scholarships'),
        orderBy('applicationDeadline', 'desc')
      );
      const scholarshipsSnapshot = await getDocs(scholarshipsQuery);
      const scholarshipsData: Scholarship[] = [];
      scholarshipsSnapshot.forEach((doc) => {
        const data = doc.data();
        scholarshipsData.push({
          id: doc.id,
          ...data,
          applicationDeadline: data.applicationDeadline?.toDate ? data.applicationDeadline.toDate() : new Date(data.applicationDeadline)
        } as Scholarship);
      });

      setScholarships(scholarshipsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterScholarships = () => {
    let filtered = [...scholarships];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(scholarship =>
        (scholarship.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (scholarship.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (scholarship.provider || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(scholarship =>
        scholarship.eligibility?.category &&
        Array.isArray(scholarship.eligibility.category) &&
        scholarship.eligibility.category.includes(selectedCategory)
      );
    }

    // Class filter
    if (selectedClass) {
      filtered = filtered.filter(scholarship =>
        scholarship.eligibility?.class &&
        Array.isArray(scholarship.eligibility.class) &&
        scholarship.eligibility.class.includes(selectedClass)
      );
    }

    // Provider filter
    if (selectedProvider) {
      filtered = filtered.filter(scholarship =>
        (scholarship.provider || '').toLowerCase().includes(selectedProvider.toLowerCase())
      );
    }

    // Active/Expired filter
    if (!showExpired) {
      filtered = filtered.filter(scholarship =>
        scholarship.applicationDeadline &&
        isAfter(scholarship.applicationDeadline, new Date())
      );
    }

    setFilteredScholarships(filtered);
  };

  const getDeadlineStatus = (deadline: Date) => {
    const now = new Date();
    const threeDaysFromNow = addDays(now, 3);

    if (isBefore(deadline, now)) return 'expired';
    if (isBefore(deadline, threeDaysFromNow)) return 'urgent';
    return 'active';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'expired': return 'bg-red-100 text-red-800 border-red-200';
      case 'urgent': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'expired': return <AlertTriangle className="h-4 w-4" />;
      case 'urgent': return <Clock className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedClass('');
    setSelectedProvider('');
    setShowExpired(false);
  };

  const activeFiltersCount = [searchTerm, selectedCategory, selectedClass, selectedProvider].filter(Boolean).length + (showExpired ? 1 : 0);

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Scholarships</h2>
              <p className="text-gray-600">Please wait while we fetch the latest scholarship information...</p>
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
              <Trophy className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 opacity-90" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
                Scholarships & Financial Aid
              </h1>
              <p className="text-lg sm:text-xl text-purple-100 max-w-2xl mx-auto">
                Discover government scholarships to support your academic journey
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
              <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 hover:border-yellow-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{scholarships.length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Total Scholarships</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                    {scholarships.filter(s => isAfter(s.applicationDeadline, new Date())).length}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600">Active Applications</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <IndianRupee className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                    ₹{(scholarships.reduce((acc, s) => acc + s.amount, 0) / scholarships.length / 1000).toFixed(0)}K
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600">Average Amount</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 hover:border-purple-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Users className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{scholarships.filter(s => s.provider === 'Central Government').length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Central Govt</p>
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
                Browse Scholarships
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
                    <option value="">All</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                {/* Class Filter */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm">
                  <Filter className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap">Class:</span>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm"
                  >
                    <option value="">All</option>
                    {classes.map(cls => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
                {/* Provider Filter */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm">
                  <TrendingUp className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap">Provider:</span>
                  <select
                    value={selectedProvider}
                    onChange={(e) => setSelectedProvider(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm"
                  >
                    <option value="">All</option>
                    {providers.map(provider => (
                      <option key={provider} value={provider}>{provider}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Scholarships Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-12"
          >
            {filteredScholarships.length === 0 ? (
              <Card className="p-12 text-center">
                <Trophy className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No scholarships found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search criteria or filters to find more scholarships.
                </p>
                {activeFiltersCount > 0 && (
                  <Button onClick={clearFilters}>
                    Clear all filters
                  </Button>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredScholarships.map((scholarship, index) => {
                  const status = getDeadlineStatus(scholarship.applicationDeadline);
                  const statusColor = getStatusColor(status);
                  const statusIcon = getStatusIcon(status);

                  return (
                    <motion.div
                      key={scholarship.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.5 }}
                      whileHover={{ y: -8, scale: 1.02 }}
                      className="cursor-pointer"
                      onClick={() => window.location.href = `/scholarships/${scholarship.id}`}
                    >
                      <Card className="h-full bg-white border-2 border-gray-200 hover:border-yellow-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                        <div className="h-2 bg-gradient-to-r from-yellow-500 to-orange-500"></div>

                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between mb-2">
                            <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1">
                              {scholarship.name}
                            </CardTitle>
                            <div className="text-2xl font-black bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent ml-2">
                              ₹{(scholarship.amount / 1000).toFixed(0)}K
                            </div>
                          </div>
                          <Badge className={`${statusColor} w-fit`}>
                            <span className="flex items-center space-x-1">
                              {statusIcon}
                              <span className="capitalize">{status}</span>
                            </span>
                          </Badge>
                        </CardHeader>

                        <CardContent className="flex-1 flex flex-col space-y-4">
                          <p className="text-sm text-gray-600 line-clamp-2">{scholarship.description}</p>

                          <div className="space-y-1 flex-1">
                            <h4 className="text-xs font-semibold text-gray-700 mb-2">Why apply:</h4>
                            <div className="flex items-start text-xs text-gray-600">
                              <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-yellow-500 flex-shrink-0" />
                              <span className="line-clamp-1">Provider: {scholarship.provider}</span>
                            </div>
                            <div className="flex items-start text-xs text-gray-600">
                              <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-yellow-500 flex-shrink-0" />
                              <span className="line-clamp-1">Deadline: {format(scholarship.applicationDeadline, 'MMM dd, yyyy')}</span>
                            </div>
                            <div className="flex items-start text-xs text-gray-600">
                              <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-yellow-500 flex-shrink-0" />
                              <span className="line-clamp-1">Eligibility: {scholarship.eligibility.category.slice(0, 2).join(', ')}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto">
                            <Badge className="bg-gray-100 text-gray-700 border-gray-300">
                              {scholarship.eligibility.class.slice(0, 2).join(', ')}
                            </Badge>
                            <span className="text-sm font-bold text-green-600">
                              ₹{(scholarship.amount / 1000).toFixed(0)}K
                            </span>
                          </div>

                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(scholarship.applicationLink, '_blank');
                            }}
                            className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white border-0 mt-auto"
                          >
                            Apply Now
                            <ExternalLink className="h-4 w-4 ml-2" />
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>


        </div>
      </div>
    </ProtectedRoute>
  );
}