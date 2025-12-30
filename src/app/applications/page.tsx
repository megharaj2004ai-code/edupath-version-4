'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Building2, Trophy, Calendar, ExternalLink, Clock, CheckCircle2, Trash2, Sparkles, ChevronRight } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Application {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'course' | 'college' | 'scholarship';
  itemData: any;
  status: 'applied' | 'accepted' | 'rejected' | 'pending';
  appliedAt: Date;
}

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      fetchApplications();
    }
  }, [user]);

  const fetchApplications = async () => {
    if (!user) return;

    try {
      // Use simple query to avoid complex index requirements
      const applicationsQuery = query(
        collection(db, 'applications'),
        where('userId', '==', user.uid)
      );

      const snapshot = await getDocs(applicationsQuery);
      const userApplications = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        appliedAt: doc.data().appliedAt?.toDate() || new Date()
      })) as Application[];

      // Sort in application code instead of Firestore
      userApplications.sort((a, b) => b.appliedAt.getTime() - a.appliedAt.getTime());

      setApplications(userApplications);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeApplication = async (applicationId: string) => {
    if (!window.confirm('Are you sure you want to remove this application? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingIds(prev => new Set(prev).add(applicationId));

      // Delete from Firestore
      await deleteDoc(doc(db, 'applications', applicationId));

      // Update local state
      setApplications(prev => prev.filter(app => app.id !== applicationId));

      alert('Application removed successfully!');
    } catch (error) {
      console.error('Error removing application:', error);
      alert('Failed to remove application. Please try again.');
    } finally {
      setDeletingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(applicationId);
        return newSet;
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-100 text-green-800">Accepted</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-800">Applied</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'course':
        return <BookOpen className="h-5 w-5" />;
      case 'college':
        return <Building2 className="h-5 w-5" />;
      case 'scholarship':
        return <Trophy className="h-5 w-5" />;
      default:
        return <BookOpen className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">Loading applications...</div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
        <Navbar />

        {/* Hero Section with Gradient */}
        <div className="bg-gradient-to-br from-emerald-600 via-green-600 to-teal-500 text-white py-12 sm:py-16 mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <CheckCircle2 className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 opacity-90" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
                My Applications
              </h1>
              <p className="text-lg sm:text-xl text-emerald-100 max-w-2xl mx-auto">
                Track all your course, college, and scholarship applications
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
            className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8 -mt-16 relative z-10"
          >
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{applications.filter(a => a.itemType === 'course').length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Courses</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{applications.filter(a => a.itemType === 'college').length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Colleges</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 hover:border-yellow-400 hover:shadow-xl transition-all">
                <CardContent className="p-4 sm:p-6 text-center">
                  <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600 mx-auto mb-2" />
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{applications.filter(a => a.itemType === 'scholarship').length}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">Scholarships</p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          {applications.length === 0 ? (
            <Card className="text-center p-8">
              <CardContent>
                <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">No Applications Yet</h2>
                <p className="text-gray-600 mb-6">
                  Start applying for courses, colleges, or scholarships to track them here.
                </p>
                <div className="flex justify-center space-x-4">
                  <Link href="/courses">
                    <Button>Browse Courses</Button>
                  </Link>
                  <Link href="/colleges">
                    <Button variant="outline">Find Colleges</Button>
                  </Link>
                  <Link href="/scholarships">
                    <Button variant="outline">Apply for Scholarships</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {applications.map((application, index) => (
                <motion.div
                  key={application.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                  <Card className="h-full bg-white border-2 border-gray-200 hover:border-emerald-400 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">
                    <div className="h-2 bg-gradient-to-r from-emerald-500 to-green-500"></div>

                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3 flex-1">
                          <div className="p-2 rounded-lg bg-gray-100">
                            {getTypeIcon(application.itemType)}
                          </div>
                          <div className="flex-1">
                            <CardTitle className="text-lg font-semibold line-clamp-1 text-gray-900">
                              {application.itemData?.name || 'Unknown'}
                            </CardTitle>
                            <p className="text-xs text-gray-500 capitalize mt-1">
                              {application.itemType}
                            </p>
                          </div>
                        </div>
                        {getStatusBadge(application.status)}
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col space-y-4">
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {application.itemData?.description || 'No description available'}
                      </p>

                      <div className="space-y-1 flex-1">
                        <h4 className="text-xs font-semibold text-gray-700 mb-2">Application details:</h4>
                        <div className="flex items-start text-xs text-gray-600">
                          <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-emerald-500 flex-shrink-0" />
                          <span className="line-clamp-1">Applied: {application.appliedAt.toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-start text-xs text-gray-600">
                          <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-emerald-500 flex-shrink-0" />
                          <span className="line-clamp-1">Status: {application.status.charAt(0).toUpperCase() + application.status.slice(1)}</span>
                        </div>
                        {application.itemData?.fees && (
                          <div className="flex items-start text-xs text-gray-600">
                            <ChevronRight className="h-3 w-3 mr-1 mt-0.5 text-emerald-500 flex-shrink-0" />
                            <span className="line-clamp-1">Fees: ₹{application.itemData.fees.toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto">
                        <span className="text-xs text-gray-500 capitalize">
                          {application.itemType}
                        </span>
                        {application.status === 'accepted' && (
                          <span className="text-sm font-bold text-green-600">
                            Accepted
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Link href={`/${application.itemType}s/${application.itemId}`} className="flex-1">
                          <Button className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white border-0">
                            View Details
                            <ExternalLink className="h-4 w-4 ml-2" />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeApplication(application.id)}
                          disabled={deletingIds.has(application.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 px-3"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}