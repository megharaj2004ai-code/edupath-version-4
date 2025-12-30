'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    Tag,
    Save,
    RefreshCw,
    Filter,
    CheckCircle,
    AlertCircle,
    Building2,
    GraduationCap,
    Trophy,
    BookOpen,
    Briefcase
} from 'lucide-react';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { College, Course, Scholarship, Resource } from '@/types';
import { CareerField, SubCategory, CATEGORY_METADATA, getSubCategories } from '@/types/categories';

export default function CategoryManagement() {
    const [colleges, setColleges] = useState<College[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [careers, setCareers] = useState<any[]>([]);
    const [resources, setResources] = useState<Resource[]>([]);

    const [selectedField, setSelectedField] = useState<CareerField>('Engineering');
    const [filterStatus, setFilterStatus] = useState<'all' | 'categorized' | 'uncategorized'>('all');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [collegesSnap, coursesSnap, careersSnap, resourcesSnap] = await Promise.all([
                getDocs(collection(db, 'colleges')),
                getDocs(collection(db, 'courses')),
                getDocs(collection(db, 'careers')),
                getDocs(collection(db, 'resources'))
            ]);

            setColleges(collegesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as College)));
            setCourses(coursesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
            setCareers(careersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setResources(resourcesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource)));
        } catch (error) {
            console.error('Error fetching data:', error);
            setMessage({ type: 'error', text: 'Failed to fetch data' });
        }
    };

    const updateCollegeCategory = async (collegeId: string, category: CareerField, subCategories: SubCategory[], tags: string[]) => {
        try {
            await updateDoc(doc(db, 'colleges', collegeId), {
                primaryCategory: category,
                subCategories,
                tags,
                updatedAt: new Date()
            });
            await fetchData();
            setMessage({ type: 'success', text: 'College updated successfully' });
        } catch (error) {
            console.error('Error updating college:', error);
            setMessage({ type: 'error', text: 'Failed to update college' });
        }
    };

    const updateCourseCategory = async (courseId: string, category: CareerField, subCategory: SubCategory, tags: string[]) => {
        try {
            await updateDoc(doc(db, 'courses', courseId), {
                primaryCategory: category,
                subCategory,
                tags,
                updatedAt: new Date()
            });
            await fetchData();
            setMessage({ type: 'success', text: 'Course updated successfully' });
        } catch (error) {
            console.error('Error updating course:', error);
            setMessage({ type: 'error', text: 'Failed to update course' });
        }
    };

    const updateCareerCategory = async (careerId: string, category: CareerField, subCategory: SubCategory, tags: string[]) => {
        try {
            await updateDoc(doc(db, 'careers', careerId), {
                primaryCategory: category,
                subCategory,
                tags,
                updatedAt: new Date()
            });
            await fetchData();
            setMessage({ type: 'success', text: 'Career updated successfully' });
        } catch (error) {
            console.error('Error updating career:', error);
            setMessage({ type: 'error', text: 'Failed to update career' });
        }
    };

    const updateResourceCategory = async (resourceId: string, category: CareerField, tags: string[]) => {
        try {
            await updateDoc(doc(db, 'resources', resourceId), {
                primaryCategory: category,
                careerFields: [category],
                tags,
                updatedAt: new Date()
            });
            await fetchData();
            setMessage({ type: 'success', text: 'Resource updated successfully' });
        } catch (error) {
            console.error('Error updating resource:', error);
            setMessage({ type: 'error', text: 'Failed to update resource' });
        }
    };

    const bulkCategorize = async (type: 'colleges' | 'courses' | 'careers' | 'resources', category: CareerField) => {
        setSaving(true);
        try {
            let items: any[];
            let collectionName: string;

            if (type === 'colleges') {
                items = colleges.filter(item => !item.primaryCategory);
                collectionName = 'colleges';
            } else if (type === 'courses') {
                items = courses.filter(item => !item.primaryCategory);
                collectionName = 'courses';
            } else if (type === 'careers') {
                items = careers.filter((item: any) => !item.primaryCategory);
                collectionName = 'careers';
            } else {
                items = resources.filter(item => !(item as any).primaryCategory && (!item.careerFields || item.careerFields.length === 0));
                collectionName = 'resources';
            }

            for (const item of items) {
                if (type === 'colleges') {
                    await updateDoc(doc(db, collectionName, item.id), {
                        primaryCategory: category,
                        subCategories: [],
                        tags: CATEGORY_METADATA[category].commonTags,
                        updatedAt: new Date()
                    });
                } else if (type === 'resources') {
                    await updateDoc(doc(db, collectionName, item.id), {
                        primaryCategory: category,
                        careerFields: [category],
                        tags: CATEGORY_METADATA[category].commonTags,
                        updatedAt: new Date()
                    });
                } else {
                    await updateDoc(doc(db, collectionName, item.id), {
                        primaryCategory: category,
                        tags: CATEGORY_METADATA[category].commonTags,
                        updatedAt: new Date()
                    });
                }
            }

            await fetchData();
            setMessage({ type: 'success', text: `Bulk categorized ${items.length} ${type}` });
        } catch (error) {
            console.error('Error bulk categorizing:', error);
            setMessage({ type: 'error', text: 'Failed to bulk categorize' });
        } finally {
            setSaving(false);
        }
    };

    const getFilteredColleges = () => {
        let filtered = colleges;
        if (filterStatus === 'categorized') {
            filtered = colleges.filter(c => c.primaryCategory);
        } else if (filterStatus === 'uncategorized') {
            filtered = colleges.filter(c => !c.primaryCategory);
        }
        return filtered;
    };

    const getFilteredCourses = () => {
        let filtered = courses;
        if (filterStatus === 'categorized') {
            filtered = courses.filter(c => c.primaryCategory);
        } else if (filterStatus === 'uncategorized') {
            filtered = courses.filter(c => !c.primaryCategory);
        }
        return filtered;
    };

    const getFilteredCareers = () => {
        let filtered = careers;
        if (filterStatus === 'categorized') {
            filtered = careers.filter((c: any) => c.primaryCategory);
        } else if (filterStatus === 'uncategorized') {
            filtered = careers.filter((c: any) => !c.primaryCategory);
        }
        return filtered;
    };

    const getFilteredResources = () => {
        let filtered = resources;
        if (filterStatus === 'categorized') {
            filtered = resources.filter(r => (r as any).primaryCategory || (r.careerFields && r.careerFields.length > 0));
        } else if (filterStatus === 'uncategorized') {
            filtered = resources.filter(r => !(r as any).primaryCategory && (!r.careerFields || r.careerFields.length === 0));
        }
        return filtered;
    };

    const stats = {
        colleges: {
            total: colleges.length,
            categorized: colleges.filter(c => c.primaryCategory).length,
            uncategorized: colleges.filter(c => !c.primaryCategory).length
        },
        courses: {
            total: courses.length,
            categorized: courses.filter(c => c.primaryCategory).length,
            uncategorized: courses.filter(c => !c.primaryCategory).length
        },
        careers: {
            total: careers.length,
            categorized: careers.filter((c: any) => c.primaryCategory).length,
            uncategorized: careers.filter((c: any) => !c.primaryCategory).length
        },
        resources: {
            total: resources.length,
            categorized: resources.filter(r => (r as any).primaryCategory || (r.careerFields && r.careerFields.length > 0)).length,
            uncategorized: resources.filter(r => !(r as any).primaryCategory && (!r.careerFields || r.careerFields.length === 0)).length
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Category Management</h2>
                    <p className="text-gray-600">Organize colleges, courses, scholarships, and resources by career fields</p>
                </div>
                <Button onClick={fetchData} variant="outline">
                    <RefreshCw className={`h-4 w-4 mr-2 animate-spin`} onAnimationIteration={() => setTimeout(() => document.querySelector('.animate-spin')?.classList.remove('animate-spin'), 2000)} />
                    Refresh
                </Button>
            </div>

            {message && (
                <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                    <AlertDescription>{message.text}</AlertDescription>
                </Alert>
            )}

            {/* Premium Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="overflow-hidden border-2 border-gray-200 hover:border-green-300 hover:shadow-lg transition-all duration-300">
                    <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-500"></div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center text-green-700">
                            <Building2 className="h-4 w-4 mr-2" />
                            Colleges
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{stats.colleges.total}</div>
                        <div className="text-xs text-gray-500 mt-1">
                            <CheckCircle className="h-3 w-3 inline mr-1 text-green-500" />
                            {stats.colleges.categorized} categorized
                            <AlertCircle className="h-3 w-3 inline ml-2 mr-1 text-orange-500" />
                            {stats.colleges.uncategorized} pending
                        </div>
                    </CardContent>
                </Card>

                <Card className="overflow-hidden border-2 border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all duration-300">
                    <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center text-indigo-700">
                            <GraduationCap className="h-4 w-4 mr-2" />
                            Courses
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{stats.courses.total}</div>
                        <div className="text-xs text-gray-500 mt-1">
                            <CheckCircle className="h-3 w-3 inline mr-1 text-green-500" />
                            {stats.courses.categorized} categorized
                            <AlertCircle className="h-3 w-3 inline ml-2 mr-1 text-orange-500" />
                            {stats.courses.uncategorized} pending
                        </div>
                    </CardContent>
                </Card>

                <Card className="overflow-hidden border-2 border-gray-200 hover:border-orange-300 hover:shadow-lg transition-all duration-300">
                    <div className="h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center text-orange-700">
                            <Briefcase className="h-4 w-4 mr-2" />
                            Careers
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{stats.careers.total}</div>
                        <div className="text-xs text-gray-500 mt-1">
                            <CheckCircle className="h-3 w-3 inline mr-1 text-green-500" />
                            {stats.careers.categorized} categorized
                            <AlertCircle className="h-3 w-3 inline ml-2 mr-1 text-orange-500" />
                            {stats.careers.uncategorized} pending
                        </div>
                    </CardContent>
                </Card>

                <Card className="overflow-hidden border-2 border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300">
                    <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center text-purple-700">
                            <BookOpen className="h-4 w-4 mr-2" />
                            Resources
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{stats.resources.total}</div>
                        <div className="text-xs text-gray-500 mt-1">
                            <CheckCircle className="h-3 w-3 inline mr-1 text-green-500" />
                            {stats.resources.categorized} categorized
                            <AlertCircle className="h-3 w-3 inline ml-2 mr-1 text-orange-500" />
                            {stats.resources.uncategorized} pending
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Premium Filters */}
            <Card className="border-2 border-gray-200 shadow-md">
                <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 border-b">
                    <CardTitle className="flex items-center text-gray-800">
                        <Filter className="h-5 w-5 mr-2" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex gap-4 pt-4">
                    <div className="flex-1">
                        <Label className="text-sm font-medium">Status</Label>
                        <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                            <SelectTrigger className="mt-1">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Items</SelectItem>
                                <SelectItem value="categorized">Categorized Only</SelectItem>
                                <SelectItem value="uncategorized">Uncategorized Only</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Premium Tabs for different types */}
            <Tabs defaultValue="colleges" className="space-y-4">
                <TabsList className="grid w-full grid-cols-4 h-12 p-1 bg-gradient-to-r from-slate-200 via-gray-100 to-slate-200 rounded-lg shadow-md">
                    <TabsTrigger value="colleges" className="data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:scale-105 transition-all duration-200 rounded-md">Colleges ({stats.colleges.total})</TabsTrigger>
                    <TabsTrigger value="courses" className="data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:scale-105 transition-all duration-200 rounded-md">Courses ({stats.courses.total})</TabsTrigger>
                    <TabsTrigger value="careers" className="data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:scale-105 transition-all duration-200 rounded-md">Careers ({stats.careers.total})</TabsTrigger>
                    <TabsTrigger value="resources" className="data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:scale-105 transition-all duration-200 rounded-md">Resources ({stats.resources.total})</TabsTrigger>
                </TabsList>

                {/* Colleges Tab */}
                <TabsContent value="colleges" className="space-y-4">
                    <Card className="border-2 border-green-200 bg-gradient-to-br from-white to-green-50">
                        <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50">
                            <CardTitle className="text-green-800">Bulk Actions</CardTitle>
                            <CardDescription>Quickly categorize multiple colleges at once</CardDescription>
                        </CardHeader>
                        <CardContent className="flex gap-4 pt-4">
                            <Select value={selectedField} onValueChange={(value: CareerField) => setSelectedField(value)}>
                                <SelectTrigger className="w-64">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                onClick={() => bulkCategorize('colleges', selectedField)}
                                disabled={saving || stats.colleges.uncategorized === 0}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                <Tag className="h-4 w-4 mr-2" />
                                Categorize {stats.colleges.uncategorized} Uncategorized Colleges
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 gap-4">
                        {getFilteredColleges().map(college => (
                            <CollegeCard
                                key={college.id}
                                college={college}
                                onUpdate={updateCollegeCategory}
                            />
                        ))}
                    </div>
                </TabsContent>

                {/* Courses Tab */}
                <TabsContent value="courses" className="space-y-4">
                    <Card className="border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50">
                        <CardHeader className="border-b bg-gradient-to-r from-indigo-50 to-purple-50">
                            <CardTitle className="text-indigo-800">Bulk Actions</CardTitle>
                            <CardDescription>Quickly categorize multiple courses at once</CardDescription>
                        </CardHeader>
                        <CardContent className="flex gap-4 pt-4">
                            <Select value={selectedField} onValueChange={(value: CareerField) => setSelectedField(value)}>
                                <SelectTrigger className="w-64">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                onClick={() => bulkCategorize('courses', selectedField)}
                                disabled={saving || stats.courses.uncategorized === 0}
                                className="bg-indigo-600 hover:bg-indigo-700"
                            >
                                <Tag className="h-4 w-4 mr-2" />
                                Categorize {stats.courses.uncategorized} Uncategorized Courses
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 gap-4">
                        {getFilteredCourses().map(course => (
                            <CourseCard
                                key={course.id}
                                course={course}
                                onUpdate={updateCourseCategory}
                            />
                        ))}
                    </div>
                </TabsContent>

                {/* Careers Tab */}
                <TabsContent value="careers" className="space-y-4">
                    <Card className="border-2 border-orange-200 bg-gradient-to-br from-white to-orange-50">
                        <CardHeader className="border-b bg-gradient-to-r from-orange-50 to-amber-50">
                            <CardTitle className="text-orange-800">Bulk Actions</CardTitle>
                            <CardDescription>Quickly categorize multiple careers at once</CardDescription>
                        </CardHeader>
                        <CardContent className="flex gap-4 pt-4">
                            <Select value={selectedField} onValueChange={(value: CareerField) => setSelectedField(value)}>
                                <SelectTrigger className="w-64">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                onClick={() => bulkCategorize('careers', selectedField)}
                                disabled={saving || stats.careers.uncategorized === 0}
                                className="bg-orange-600 hover:bg-orange-700"
                            >
                                <Tag className="h-4 w-4 mr-2" />
                                Categorize {stats.careers.uncategorized} Uncategorized Careers
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 gap-4">
                        {getFilteredCareers().map((career: any) => (
                            <CareerCard
                                key={career.id}
                                career={career}
                                onUpdate={updateCareerCategory}
                            />
                        ))}
                    </div>
                </TabsContent>

                {/* Resources Tab */}
                <TabsContent value="resources" className="space-y-4">
                    <Card className="border-2 border-purple-200 bg-gradient-to-br from-white to-purple-50">
                        <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50">
                            <CardTitle className="text-purple-800">Bulk Actions</CardTitle>
                            <CardDescription>Quickly categorize multiple resources at once</CardDescription>
                        </CardHeader>
                        <CardContent className="flex gap-4 pt-4">
                            <Select value={selectedField} onValueChange={(value: CareerField) => setSelectedField(value)}>
                                <SelectTrigger className="w-64">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                onClick={() => bulkCategorize('resources', selectedField)}
                                disabled={saving || stats.resources.uncategorized === 0}
                                className="bg-purple-600 hover:bg-purple-700"
                            >
                                <Tag className="h-4 w-4 mr-2" />
                                Categorize {stats.resources.uncategorized} Uncategorized Resources
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 gap-4">
                        {getFilteredResources().map(resource => (
                            <ResourceCard
                                key={resource.id}
                                resource={resource}
                                onUpdate={updateResourceCategory}
                            />
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}

// Premium College Card Component
function CollegeCard({
    college,
    onUpdate
}: {
    college: College;
    onUpdate: (id: string, category: CareerField, subCategories: SubCategory[], tags: string[]) => void;
}) {
    const [category, setCategory] = useState<CareerField>(college.primaryCategory || 'Engineering');
    const [tags, setTags] = useState<string>(college.tags?.join(', ') || '');

    const handleSave = () => {
        const tagArray = tags.split(',').map(t => t.trim()).filter(t => t);
        onUpdate(college.id, category, [], tagArray);
    };

    return (
        <Card className="overflow-hidden border-2 border-gray-200 hover:border-green-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500"></div>
            <CardContent className="p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{college.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">{college.location?.district}, {college.location?.state}</p>
                        {college.primaryCategory && (
                            <Badge variant="secondary" className="mt-2 text-xs">
                                {CATEGORY_METADATA[college.primaryCategory].icon} {CATEGORY_METADATA[college.primaryCategory].name}
                            </Badge>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2 items-end">
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Category</Label>
                            <Select value={category} onValueChange={(value: CareerField) => setCategory(value)}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Tags</Label>
                            <Input
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="technical, government, etc."
                                className="w-full sm:w-64"
                            />
                        </div>
                        <Button onClick={handleSave} size="sm" className="w-full sm:w-auto">
                            <Save className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Save</span>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// Premium Course Card Component
function CourseCard({
    course,
    onUpdate
}: {
    course: Course;
    onUpdate: (id: string, category: CareerField, subCategory: SubCategory, tags: string[]) => void;
}) {
    const [category, setCategory] = useState<CareerField>(course.primaryCategory || 'Engineering');
    const [subCategory, setSubCategory] = useState<SubCategory | ''>((course.subCategory as SubCategory) || '');
    const [tags, setTags] = useState<string>(course.tags?.join(', ') || '');

    const handleSave = () => {
        if (!subCategory) return;
        const tagArray = tags.split(',').map(t => t.trim()).filter(t => t);
        onUpdate(course.id, category, subCategory as SubCategory, tagArray);
    };

    return (
        <Card className="overflow-hidden border-2 border-gray-200 hover:border-teal-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-teal-500 to-cyan-500"></div>
            <CardContent className="p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{course.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">{course.duration} • {course.eligibility}</p>
                        {course.primaryCategory && (
                            <Badge variant="secondary" className="mt-2 text-xs">
                                {CATEGORY_METADATA[course.primaryCategory].icon} {CATEGORY_METADATA[course.primaryCategory].name}
                            </Badge>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2 items-end">
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Category</Label>
                            <Select value={category} onValueChange={(value: CareerField) => {
                                setCategory(value);
                                setSubCategory(''); // Reset sub-category when category changes
                            }}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Sub-Category</Label>
                            <Select value={subCategory} onValueChange={(value: string) => setSubCategory(value as SubCategory)}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="Select sub-category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {getSubCategories(category).map(sub => (
                                        <SelectItem key={sub} value={sub}>
                                            {sub}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Tags</Label>
                            <Input
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="programming, etc."
                                className="w-full sm:w-48"
                            />
                        </div>
                        <Button onClick={handleSave} size="sm" disabled={!subCategory} className="w-full sm:w-auto">
                            <Save className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Save</span>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// Premium Career Card Component
function CareerCard({
    career,
    onUpdate
}: {
    career: any;
    onUpdate: (id: string, category: CareerField, subCategory: SubCategory, tags: string[]) => void;
}) {
    const [category, setCategory] = useState<CareerField>(career.primaryCategory || 'Engineering');
    const [subCategory, setSubCategory] = useState<SubCategory | ''>((career.subCategory as SubCategory) || '');
    const [tags, setTags] = useState<string>(career.tags?.join(', ') || '');

    const handleSave = () => {
        if (!subCategory) return;
        const tagArray = tags.split(',').map(t => t.trim()).filter(t => t);
        onUpdate(career.id, category, subCategory as SubCategory, tagArray);
    };

    return (
        <Card className="overflow-hidden border-2 border-gray-200 hover:border-orange-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-500"></div>
            <CardContent className="p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{career.title || career.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">{career.description?.substring(0, 100)}...</p>
                        {career.primaryCategory && (
                            <Badge variant="secondary" className="mt-2 text-xs">
                                {CATEGORY_METADATA[career.primaryCategory as CareerField].icon} {CATEGORY_METADATA[career.primaryCategory as CareerField].name}
                            </Badge>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2 items-end">
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Category</Label>
                            <Select value={category} onValueChange={(value: CareerField) => {
                                setCategory(value);
                                setSubCategory('');
                            }}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Sub-Category</Label>
                            <Select value={subCategory} onValueChange={(value: string) => setSubCategory(value as SubCategory)}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="Select sub-category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {getSubCategories(category).map(sub => (
                                        <SelectItem key={sub} value={sub}>
                                            {sub}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Tags</Label>
                            <Input
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="technical, etc."
                                className="w-full sm:w-48"
                            />
                        </div>
                        <Button onClick={handleSave} size="sm" disabled={!subCategory} className="w-full sm:w-auto">
                            <Save className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Save</span>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// Premium Resource Card Component
function ResourceCard({
    resource,
    onUpdate
}: {
    resource: any;
    onUpdate: (id: string, category: CareerField, tags: string[]) => void;
}) {
    const [category, setCategory] = useState<CareerField>(resource.primaryCategory || 'Engineering');
    const [tags, setTags] = useState<string>(resource.tags?.join(', ') || '');

    const handleSave = () => {
        const tagArray = tags.split(',').map(t => t.trim()).filter(t => t);
        onUpdate(resource.id, category, tagArray);
    };

    return (
        <Card className="overflow-hidden border-2 border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
            <CardContent className="p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{resource.title}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">{resource.type || 'Resource'}</p>
                        {resource.primaryCategory && (
                            <Badge variant="secondary" className="mt-2 text-xs">
                                {CATEGORY_METADATA[resource.primaryCategory as CareerField].icon} {CATEGORY_METADATA[resource.primaryCategory as CareerField].name}
                            </Badge>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2 items-end">
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Category</Label>
                            <Select value={category} onValueChange={(value: CareerField) => setCategory(value)}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_METADATA).map(field => (
                                        <SelectItem key={field} value={field}>
                                            {CATEGORY_METADATA[field as CareerField].icon} {CATEGORY_METADATA[field as CareerField].name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 w-full sm:w-auto">
                            <Label className="text-xs">Tags (comma-separated)</Label>
                            <Input
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="technical, etc."
                                className="w-full sm:w-64"
                            />
                        </div>
                        <Button onClick={handleSave} size="sm" className="w-full sm:w-auto">
                            <Save className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Save</span>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
