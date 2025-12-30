'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import {
    BookOpen,
    Plus,
    Edit,
    Trash2,
    Save,
    X,
    Star,
    Users,
    Clock,
    Globe,
    Award,
    Briefcase
} from 'lucide-react';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Course } from '@/types';

const categories = ['Technology', 'Design', 'Business', 'Science', 'Arts', 'Engineering', 'Medical', 'Law', 'Commerce'];
const levels = ['Beginner', 'Intermediate', 'Advanced'];
const modes = ['Online', 'Offline', 'Hybrid'];
const streams = ['Science', 'Commerce', 'Arts', 'Engineering', 'Medical'];

export default function CourseManagement() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState<string | null>(null);
    const [newCourse, setNewCourse] = useState<Partial<Course>>({
        name: '',
        shortName: '',
        description: '',
        category: '',
        level: 'Beginner',
        provider: '',
        duration: '',
        eligibility: '',
        mode: 'Online',
        fees: 0,
        courseLink: '',
        certification: false,
        rating: 4.5,
        studentsEnrolled: 0,
        stream: [],
        subjects: [],
        skills: [],
        prerequisites: [],
        careerProspects: [],
        syllabus: [],
        isActive: true
    });
    const [editCourse, setEditCourse] = useState<Partial<Course>>({});

    // Temporary state for multi-input fields
    const [subjectsInput, setSubjectsInput] = useState('');
    const [skillsInput, setSkillsInput] = useState('');
    const [prerequisitesInput, setPrerequisitesInput] = useState('');
    const [careerProspectsInput, setCareerProspectsInput] = useState('');
    const [syllabusModules, setSyllabusModules] = useState<Array<{ module: string; topics: string; duration: string }>>([]);

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const querySnapshot = await getDocs(collection(db, 'courses'));
            const coursesData: Course[] = [];
            querySnapshot.forEach((doc) => {
                coursesData.push({ id: doc.id, ...doc.data() } as Course);
            });
            setCourses(coursesData);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const addCourse = async () => {
        try {
            const courseData = {
                ...newCourse,
                subjects: subjectsInput.split(',').map(s => s.trim()).filter(s => s),
                skills: skillsInput.split(',').map(s => s.trim()).filter(s => s),
                prerequisites: prerequisitesInput.split(',').map(s => s.trim()).filter(s => s),
                careerProspects: careerProspectsInput.split(',').map(s => s.trim()).filter(s => s),
                syllabus: syllabusModules.map(m => ({
                    module: m.module,
                    topics: m.topics.split(',').map(t => t.trim()).filter(t => t),
                    duration: m.duration
                })),
                createdAt: new Date(),
                updatedAt: new Date()
            };

            await addDoc(collection(db, 'courses'), courseData);
            await fetchCourses();
            resetNewCourse();
        } catch (error) {
            console.error('Error adding course:', error);
        }
    };

    const startEditingCourse = (course: Course) => {
        setEditing(course.id);
        setEditCourse({ ...course });
        setSubjectsInput(course.subjects?.join(', ') || '');
        setSkillsInput(course.skills?.join(', ') || '');
        setPrerequisitesInput(course.prerequisites?.join(', ') || '');
        setCareerProspectsInput(course.careerProspects?.join(', ') || '');
        setSyllabusModules(course.syllabus?.map(s => ({
            module: s.module,
            topics: Array.isArray(s.topics) ? s.topics.join(', ') : '',
            duration: s.duration
        })) || []);
    };

    const updateCourse = async () => {
        if (!editing) return;

        try {
            const courseData = {
                ...editCourse,
                subjects: subjectsInput.split(',').map(s => s.trim()).filter(s => s),
                skills: skillsInput.split(',').map(s => s.trim()).filter(s => s),
                prerequisites: prerequisitesInput.split(',').map(s => s.trim()).filter(s => s),
                careerProspects: careerProspectsInput.split(',').map(s => s.trim()).filter(s => s),
                syllabus: syllabusModules.map(m => ({
                    module: m.module,
                    topics: m.topics.split(',').map(t => t.trim()).filter(t => t),
                    duration: m.duration
                })),
                updatedAt: new Date()
            };

            await updateDoc(doc(db, 'courses', editing), courseData);
            await fetchCourses();
            cancelEditingCourse();
        } catch (error) {
            console.error('Error updating course:', error);
        }
    };

    const deleteCourse = async (id: string) => {
        if (confirm('Are you sure you want to delete this course?')) {
            try {
                await deleteDoc(doc(db, 'courses', id));
                await fetchCourses();
            } catch (error) {
                console.error('Error deleting course:', error);
            }
        }
    };

    const cancelEditingCourse = () => {
        setEditing(null);
        setEditCourse({});
        resetInputs();
    };

    const resetNewCourse = () => {
        setNewCourse({
            name: '',
            shortName: '',
            description: '',
            category: '',
            level: 'Beginner',
            provider: '',
            duration: '',
            eligibility: '',
            mode: 'Online',
            fees: 0,
            courseLink: '',
            certification: false,
            rating: 4.5,
            studentsEnrolled: 0,
            stream: [],
            subjects: [],
            skills: [],
            prerequisites: [],
            careerProspects: [],
            syllabus: [],
            isActive: true
        });
        resetInputs();
    };

    const resetInputs = () => {
        setSubjectsInput('');
        setSkillsInput('');
        setPrerequisitesInput('');
        setCareerProspectsInput('');
        setSyllabusModules([]);
    };

    const addSyllabusModule = () => {
        setSyllabusModules([...syllabusModules, { module: '', topics: '', duration: '' }]);
    };

    const removeSyllabusModule = (index: number) => {
        setSyllabusModules(syllabusModules.filter((_, i) => i !== index));
    };

    const updateSyllabusModule = (index: number, field: string, value: string) => {
        const updated = [...syllabusModules];
        updated[index] = { ...updated[index], [field]: value };
        setSyllabusModules(updated);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Course Management</h2>
                <Badge variant="secondary" className="bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 border-purple-300">
                    {courses.length} courses
                </Badge>
            </div>

            {/* Add New Course */}
            <Card className="border-2 border-purple-200 hover:border-purple-400 hover:shadow-xl transition-all">
                <div className="h-2 bg-gradient-to-r from-purple-500 to-blue-500"></div>
                <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50">
                    <CardTitle className="flex items-center text-purple-900">
                        <div className="p-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg mr-3">
                            <Plus className="h-5 w-5 text-white" />
                        </div>
                        Add New Course
                    </CardTitle>
                    <CardDescription>Create a new course with complete details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                    {/* Basic Information */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg text-purple-900 border-b-2 border-purple-200 pb-2">Basic Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="name">Course Name *</Label>
                                <Input
                                    id="name"
                                    value={newCourse.name}
                                    onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                                    placeholder="Full Stack Web Development"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                            <div>
                                <Label htmlFor="shortName">Short Name</Label>
                                <Input
                                    id="shortName"
                                    value={newCourse.shortName}
                                    onChange={(e) => setNewCourse({ ...newCourse, shortName: e.target.value })}
                                    placeholder="FSWD"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="description">Description *</Label>
                            <Textarea
                                id="description"
                                value={newCourse.description}
                                onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                placeholder="Comprehensive course description..."
                                rows={3}
                                className="border-purple-200 focus:border-purple-400"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="category">Category *</Label>
                                <Select value={newCourse.category} onValueChange={(value) => setNewCourse({ ...newCourse, category: value })}>
                                    <SelectTrigger className="border-purple-200 focus:border-purple-400">
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map(cat => (
                                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="level">Level *</Label>
                                <Select value={newCourse.level} onValueChange={(value) => setNewCourse({ ...newCourse, level: value })}>
                                    <SelectTrigger className="border-purple-200 focus:border-purple-400">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {levels.map(level => (
                                            <SelectItem key={level} value={level}>{level}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="provider">Provider *</Label>
                                <Input
                                    id="provider"
                                    value={newCourse.provider}
                                    onChange={(e) => setNewCourse({ ...newCourse, provider: e.target.value })}
                                    placeholder="TechEd Institute"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Course Details */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg text-purple-900 border-b-2 border-purple-200 pb-2">Course Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="duration">Duration *</Label>
                                <Input
                                    id="duration"
                                    value={newCourse.duration}
                                    onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                                    placeholder="6 months"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                            <div>
                                <Label htmlFor="mode">Mode *</Label>
                                <Select value={newCourse.mode} onValueChange={(value) => setNewCourse({ ...newCourse, mode: value })}>
                                    <SelectTrigger className="border-purple-200 focus:border-purple-400">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {modes.map(mode => (
                                            <SelectItem key={mode} value={mode}>{mode}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="fees">Fees (₹) *</Label>
                                <Input
                                    id="fees"
                                    type="number"
                                    value={newCourse.fees}
                                    onChange={(e) => setNewCourse({ ...newCourse, fees: parseInt(e.target.value) || 0 })}
                                    placeholder="25000"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="eligibility">Eligibility</Label>
                                <Input
                                    id="eligibility"
                                    value={newCourse.eligibility}
                                    onChange={(e) => setNewCourse({ ...newCourse, eligibility: e.target.value })}
                                    placeholder="12th pass or equivalent"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                            <div>
                                <Label htmlFor="courseLink">Course Link (URL)</Label>
                                <Input
                                    id="courseLink"
                                    value={newCourse.courseLink}
                                    onChange={(e) => setNewCourse({ ...newCourse, courseLink: e.target.value })}
                                    placeholder="https://example.com/course"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="rating">Rating (0-5)</Label>
                                <Input
                                    id="rating"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="5"
                                    value={newCourse.rating}
                                    onChange={(e) => setNewCourse({ ...newCourse, rating: parseFloat(e.target.value) || 0 })}
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                            <div>
                                <Label htmlFor="studentsEnrolled">Students Enrolled</Label>
                                <Input
                                    id="studentsEnrolled"
                                    type="number"
                                    value={newCourse.studentsEnrolled}
                                    onChange={(e) => setNewCourse({ ...newCourse, studentsEnrolled: parseInt(e.target.value) || 0 })}
                                    placeholder="1000"
                                    className="border-purple-200 focus:border-purple-400"
                                />
                            </div>
                            <div className="flex items-center space-x-2 pt-6">
                                <Checkbox
                                    id="certification"
                                    checked={newCourse.certification}
                                    onCheckedChange={(checked) => setNewCourse({ ...newCourse, certification: checked as boolean })}
                                />
                                <Label htmlFor="certification" className="cursor-pointer">Certification Included</Label>
                            </div>
                        </div>
                    </div>

                    {/* Academic Information */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg text-purple-900 border-b-2 border-purple-200 pb-2">Academic Information</h3>
                        <div>
                            <Label htmlFor="subjects">Subjects (comma-separated)</Label>
                            <Textarea
                                id="subjects"
                                value={subjectsInput}
                                onChange={(e) => setSubjectsInput(e.target.value)}
                                placeholder="HTML5 & CSS3, JavaScript ES6+, React.js, Node.js"
                                rows={2}
                                className="border-purple-200 focus:border-purple-400"
                            />
                        </div>

                        <div>
                            <Label htmlFor="skills">Skills (comma-separated)</Label>
                            <Textarea
                                id="skills"
                                value={skillsInput}
                                onChange={(e) => setSkillsInput(e.target.value)}
                                placeholder="Frontend Development, Backend Development, Database Management"
                                rows={2}
                                className="border-purple-200 focus:border-purple-400"
                            />
                        </div>

                        <div>
                            <Label htmlFor="prerequisites">Prerequisites (comma-separated)</Label>
                            <Textarea
                                id="prerequisites"
                                value={prerequisitesInput}
                                onChange={(e) => setPrerequisitesInput(e.target.value)}
                                placeholder="Basic computer knowledge, Logical thinking"
                                rows={2}
                                className="border-purple-200 focus:border-purple-400"
                            />
                        </div>

                        <div>
                            <Label htmlFor="careerProspects">Career Prospects (comma-separated)</Label>
                            <Textarea
                                id="careerProspects"
                                value={careerProspectsInput}
                                onChange={(e) => setCareerProspectsInput(e.target.value)}
                                placeholder="Full Stack Developer, Frontend Developer, Backend Developer"
                                rows={2}
                                className="border-purple-200 focus:border-purple-400"
                            />
                        </div>
                    </div>

                    {/* Syllabus */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-semibold text-lg text-purple-900 border-b-2 border-purple-200 pb-2">Syllabus Modules</h3>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addSyllabusModule}
                                className="border-purple-300 text-purple-600 hover:bg-purple-50"
                            >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Module
                            </Button>
                        </div>
                        {syllabusModules.map((module, index) => (
                            <Card key={index} className="border-purple-200">
                                <CardContent className="p-4 space-y-3">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-sm font-semibold">Module {index + 1}</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeSyllabusModule(index)}
                                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <Input
                                        value={module.module}
                                        onChange={(e) => updateSyllabusModule(index, 'module', e.target.value)}
                                        placeholder="Module name (e.g., Frontend Fundamentals)"
                                        className="border-purple-200"
                                    />
                                    <Textarea
                                        value={module.topics}
                                        onChange={(e) => updateSyllabusModule(index, 'topics', e.target.value)}
                                        placeholder="Topics (comma-separated)"
                                        rows={2}
                                        className="border-purple-200"
                                    />
                                    <Input
                                        value={module.duration}
                                        onChange={(e) => updateSyllabusModule(index, 'duration', e.target.value)}
                                        placeholder="Duration (e.g., 4 weeks)"
                                        className="border-purple-200"
                                    />
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="flex justify-end space-x-2 pt-4 border-t-2 border-purple-200">
                        <Button
                            variant="outline"
                            onClick={resetNewCourse}
                            className="border-purple-300 text-purple-600 hover:bg-purple-50"
                        >
                            <X className="h-4 w-4 mr-2" />
                            Clear
                        </Button>
                        <Button
                            onClick={addCourse}
                            disabled={!newCourse.name || !newCourse.description || !newCourse.category}
                            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                        >
                            <Save className="h-4 w-4 mr-2" />
                            Add Course
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Courses List */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold text-purple-900">Existing Courses</h3>
                {courses.map(course => (
                    <Card key={course.id} className="overflow-hidden border-2 border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all duration-300">
                        <div className="h-2 bg-gradient-to-r from-purple-500 to-blue-500"></div>
                        <CardContent className="p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 rounded-lg bg-purple-50 flex-shrink-0">
                                            <BookOpen className="h-5 w-5 text-purple-600" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{course.name}</h3>
                                            <p className="text-xs sm:text-sm text-gray-600 truncate">{course.provider}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center mt-3 gap-2 flex-wrap">
                                        <Badge className="bg-purple-100 text-purple-800 border-purple-300 text-xs">
                                            {course.category}
                                        </Badge>
                                        <Badge className="bg-blue-100 text-blue-800 border-blue-300 text-xs">
                                            {course.level}
                                        </Badge>
                                        <Badge className="bg-green-100 text-green-800 border-green-300 text-xs">
                                            ₹{course.fees?.toLocaleString()}
                                        </Badge>
                                        {course.certification && (
                                            <Badge className="bg-orange-100 text-orange-800 border-orange-300 text-xs">
                                                <Award className="h-3 w-3 mr-1" />
                                                Certified
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2 flex-shrink-0 self-start sm:self-auto">
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => startEditingCourse(course)}
                                                className="hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 transition-all text-xs sm:text-sm"
                                            >
                                                <Edit className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                                                <span className="hidden sm:inline">Edit</span>
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle className="text-xl font-bold">Edit Course</DialogTitle>
                                                <DialogDescription>Update course information and details</DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-4 py-4">
                                                {/* Same form fields as Add Course but using editCourse state */}
                                                {/* For brevity, showing key fields only */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label>Course Name</Label>
                                                        <Input
                                                            value={editCourse.name || ''}
                                                            onChange={(e) => setEditCourse({ ...editCourse, name: e.target.value })}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label>Short Name</Label>
                                                        <Input
                                                            value={editCourse.shortName || ''}
                                                            onChange={(e) => setEditCourse({ ...editCourse, shortName: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <Label>Description</Label>
                                                    <Textarea
                                                        value={editCourse.description || ''}
                                                        onChange={(e) => setEditCourse({ ...editCourse, description: e.target.value })}
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className="flex justify-end space-x-2 pt-4">
                                                    <Button variant="outline" onClick={cancelEditingCourse}>
                                                        <X className="h-4 w-4 mr-2" />
                                                        Cancel
                                                    </Button>
                                                    <Button onClick={updateCourse} className="bg-gradient-to-r from-purple-600 to-blue-600">
                                                        <Save className="h-4 w-4 mr-2" />
                                                        Update Course
                                                    </Button>
                                                </div>
                                            </div>
                                        </DialogContent>
                                    </Dialog>

                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => deleteCourse(course.id)}
                                        className="hover:bg-red-600 transition-all text-xs sm:text-sm"
                                    >
                                        <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                                        <span className="hidden sm:inline">Delete</span>
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
