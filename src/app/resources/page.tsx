'use client';

import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, addDoc, deleteDoc, doc, where } from 'firebase/firestore';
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
import {
  BookOpen,
  Search,
  Filter,
  ExternalLink,
  FileText,
  Video,
  Globe,
  GraduationCap,
  Loader2,
  Eye,
  CheckCircle,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Resource } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const resourceTypes = ['ebook', 'video', 'course', 'website'];
const categories = ['Academic', 'Skill Development', 'Career Guidance', 'Test Preparation', 'General Knowledge'];

const getResourceIcon = (type: string) => {
  switch (type) {
    case 'ebook':
      return <FileText className="h-5 w-5" />;
    case 'video':
      return <Video className="h-5 w-5" />;
    case 'course':
      return <GraduationCap className="h-5 w-5" />;
    case 'website':
      return <Globe className="h-5 w-5" />;
    default:
      return <BookOpen className="h-5 w-5" />;
  }
};

const getResourceTypeColor = (type: string) => {
  switch (type) {
    case 'ebook':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    case 'video':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    case 'course':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case 'website':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }
};

export default function ResourcesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [resources, setResources] = useState<Resource[]>([]);
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [bookmarkedResources, setBookmarkedResources] = useState<Set<string>>(new Set());
  const [bookmarkingIds, setBookmarkingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchResources();
    if (user) {
      fetchBookmarks();
    }
  }, [user]);

  useEffect(() => {
    filterResources();
  }, [resources, searchTerm, selectedType, selectedCategory]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const resourcesQuery = query(
        collection(db, 'resources'),
        orderBy('createdAt', 'desc')
      );
      const resourcesSnapshot = await getDocs(resourcesQuery);
      const resourcesData = resourcesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Resource));

      setResources(resourcesData);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookmarks = async () => {
    if (!user) return;

    try {
      const bookmarksQuery = query(
        collection(db, 'bookmarks'),
        where('userId', '==', user.uid),
        where('itemType', '==', 'resource')
      );
      const bookmarksSnapshot = await getDocs(bookmarksQuery);
      const bookmarkedIds = new Set(bookmarksSnapshot.docs.map(doc => doc.data().itemId));
      setBookmarkedResources(bookmarkedIds);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    }
  };

  const toggleBookmark = async (resource: Resource) => {
    if (!user) return;

    const isBookmarked = bookmarkedResources.has(resource.id);

    try {
      setBookmarkingIds(prev => new Set(prev).add(resource.id));

      if (isBookmarked) {
        // Remove bookmark
        const bookmarksQuery = query(
          collection(db, 'bookmarks'),
          where('userId', '==', user.uid),
          where('itemId', '==', resource.id),
          where('itemType', '==', 'resource')
        );
        const bookmarksSnapshot = await getDocs(bookmarksQuery);

        for (const bookmarkDoc of bookmarksSnapshot.docs) {
          await deleteDoc(doc(db, 'bookmarks', bookmarkDoc.id));
        }

        setBookmarkedResources(prev => {
          const newSet = new Set(prev);
          newSet.delete(resource.id);
          return newSet;
        });
      } else {
        // Add bookmark
        await addDoc(collection(db, 'bookmarks'), {
          userId: user.uid,
          itemId: resource.id,
          itemType: 'resource',
          itemData: {
            title: resource.title,
            description: resource.description,
            type: resource.type,
            category: resource.category,
            url: resource.url,
            isVerified: resource.isVerified
          },
          createdAt: new Date()
        });

        setBookmarkedResources(prev => new Set(prev).add(resource.id));
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      alert('Failed to update bookmark. Please try again.');
    } finally {
      setBookmarkingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(resource.id);
        return newSet;
      });
    }
  };

  const filterResources = () => {
    let filtered = resources;

    // Search by title or description
    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.subjects.some(subject =>
          subject.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Filter by type
    if (selectedType && selectedType !== 'all') {
      filtered = filtered.filter(resource => resource.type === selectedType);
    }

    // Filter by category
    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(resource => resource.category === selectedCategory);
    }

    setFilteredResources(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedType('all');
    setSelectedCategory('all');
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          <Navbar />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex items-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-2 text-lg">Loading resources...</span>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50">
        <Navbar />

        {/* Hero Section with Gradient */}
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white py-12 sm:py-16 mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <BookOpen className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 opacity-90" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
                Educational Resources
              </h1>
              <p className="text-lg sm:text-xl text-purple-100 max-w-2xl mx-auto">
                Discover curated educational materials and tools to enhance your learning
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
              <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 hover:border-indigo-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{resources.length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Total Resources</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{resources.filter(r => r.isVerified).length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Verified</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 hover:border-red-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Video className="h-6 w-6 sm:h-8 sm:w-8 text-red-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{resources.filter(r => r.type === 'video').length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Video Content</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 hover:border-purple-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{resources.filter(r => r.type === 'course').length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Courses</p>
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
                Browse Resources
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
                {/* Type Filter */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm">
                  <Filter className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap">Type:</span>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm"
                  >
                    <option value="all">All</option>
                    {resourceTypes.map(type => (
                      <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                    ))}
                  </select>
                </div>
                {/* Category Filter */}
                <div className="flex items-center space-x-2 bg-white rounded-lg px-3 md:px-4 py-2 border-2 border-gray-200 shadow-sm">
                  <TrendingUp className="h-4 w-4 text-gray-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap">Category:</span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-transparent text-gray-900 border-none focus:outline-none cursor-pointer font-semibold text-sm"
                  >
                    <option value="all">All</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Resources Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            {filteredResources.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No resources found</h3>
                  <p className="text-gray-600">Try adjusting your search criteria or check back later for new resources.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredResources.map((resource, index) => (
                  <motion.div
                    key={resource.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.5 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    className="cursor-pointer"
                    onClick={() => router.push(`/resources/${resource.id}`)}
                  >
                    <Card className="h-full bg-white border-2 border-gray-200 hover:border-indigo-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                      <div className="h-2 bg-gradient-to-r from-indigo-500 to-pink-500"></div>

                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between mb-2">
                          <CardTitle className="text-gray-900 text-lg line-clamp-2 flex-1">
                            {resource.title}
                          </CardTitle>
                          <div className={`p-2 rounded-lg ${getResourceTypeColor(resource.type)}`}>
                            {getResourceIcon(resource.type)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
                          </Badge>
                          {resource.isVerified && (
                            <Badge className="bg-green-100 text-green-800 border-green-300 text-xs w-fit">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="flex-1 flex flex-col space-y-4">
                        <p className="text-sm text-gray-600 line-clamp-2">{resource.description}</p>

                        <div className="space-y-1 flex-1">
                          <h4 className="text-xs font-semibold text-gray-700 mb-2">Why useful:</h4>
                          <div className="flex items-start text-xs text-gray-600">
                            <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-indigo-500 flex-shrink-0" />
                            <span className="line-clamp-1">Category: {resource.category}</span>
                          </div>
                          {resource.subjects && resource.subjects.length > 0 && (
                            <div className="flex items-start text-xs text-gray-600">
                              <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-indigo-500 flex-shrink-0" />
                              <span className="line-clamp-1">Subjects: {resource.subjects.slice(0, 2).join(', ')}</span>
                            </div>
                          )}
                          <div className="flex items-start text-xs text-gray-600">
                            <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-indigo-500 flex-shrink-0" />
                            <span className="line-clamp-1">Type: {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto">
                          <Badge className="bg-gray-100 text-gray-700 border-gray-300">
                            {resource.category}
                          </Badge>
                          {resource.isVerified && (
                            <span className="text-sm font-bold text-green-600">
                              Verified
                            </span>
                          )}
                        </div>

                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(resource.url, '_blank');
                          }}
                          className="w-full bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-700 hover:to-pink-700 text-white border-0 mt-auto"
                        >
                          Access Resource
                          <ExternalLink className="h-4 w-4 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  );
}