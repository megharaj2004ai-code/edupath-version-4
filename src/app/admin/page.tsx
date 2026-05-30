'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import AdminRoute from '@/components/AdminRoute';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Settings,
  Building2,
  GraduationCap,
  Trophy,
  Users,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Shield,
  Database,
  BarChart3,
  BookOpen,
  Briefcase,
  Tag,
  IndianRupee,
  List,
  BarChart2,
  Globe
} from 'lucide-react';
import { motion } from 'framer-motion';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { College, Scholarship, Course, CareerPath, User, Resource, Stream } from '@/types';
import CategoryManagement from '@/components/CategoryManagement';

// Indian States with PIN code ranges
const INDIAN_STATES = [
  { name: 'Andhra Pradesh', pinRanges: ['515***', '516***', '517***', '518***', '520***', '521***', '522***', '523***', '524***', '533***', '534***'] },
  { name: 'Arunachal Pradesh', pinRanges: ['790***', '791***', '792***'] },
  { name: 'Assam', pinRanges: ['781***', '782***', '783***', '784***', '785***', '786***', '787***', '788***'] },
  { name: 'Bihar', pinRanges: ['800***', '801***', '802***', '803***', '804***', '805***', '811***', '812***', '813***', '814***', '815***', '816***', '821***', '822***', '823***', '824***', '825***', '831***', '832***', '833***', '834***', '835***'] },
  { name: 'Chhattisgarh', pinRanges: ['490***', '491***', '492***', '493***', '494***', '495***', '496***', '497***'] },
  { name: 'Goa', pinRanges: ['403***'] },
  { name: 'Gujarat', pinRanges: ['360***', '361***', '362***', '363***', '364***', '370***', '380***', '381***', '382***', '383***', '384***', '385***', '387***', '388***', '389***', '390***', '391***', '392***', '393***', '394***', '395***', '396***'] },
  { name: 'Haryana', pinRanges: ['121***', '122***', '123***', '124***', '125***', '126***', '127***', '128***', '129***', '130***', '131***', '132***', '133***', '134***', '135***'] },
  { name: 'Himachal Pradesh', pinRanges: ['171***', '172***', '173***', '174***', '175***', '176***', '177***'] },
  { name: 'Jharkhand', pinRanges: ['814***', '815***', '825***', '826***', '827***', '828***', '829***', '831***', '832***', '833***', '834***', '835***'] },
  { name: 'Karnataka', pinRanges: ['560***', '561***', '562***', '563***', '564***', '565***', '570***', '571***', '572***', '573***', '574***', '575***', '576***', '577***', '581***', '582***', '583***', '584***', '585***', '586***', '587***', '590***', '591***', '592***'] },
  { name: 'Kerala', pinRanges: ['670***', '671***', '672***', '673***', '674***', '675***', '676***', '678***', '679***', '680***', '681***', '682***', '683***', '684***', '685***', '686***', '687***', '688***', '689***', '690***', '691***', '692***', '693***', '695***'] },
  { name: 'Madhya Pradesh', pinRanges: ['450***', '451***', '452***', '453***', '454***', '455***', '456***', '457***', '458***', '459***', '460***', '461***', '462***', '463***', '464***', '465***', '466***', '467***', '468***', '469***', '470***', '471***', '472***', '473***', '474***', '480***', '481***', '482***', '483***', '484***', '485***', '486***', '487***', '488***'] },
  { name: 'Maharashtra', pinRanges: ['400***', '401***', '402***', '403***', '410***', '411***', '412***', '413***', '414***', '415***', '416***', '417***', '421***', '422***', '423***', '424***', '425***', '431***', '440***', '441***', '442***', '443***', '444***', '445***'] },
  { name: 'Manipur', pinRanges: ['795***'] },
  { name: 'Meghalaya', pinRanges: ['793***', '794***'] },
  { name: 'Mizoram', pinRanges: ['796***'] },
  { name: 'Nagaland', pinRanges: ['797***', '798***'] },
  { name: 'Odisha', pinRanges: ['751***', '752***', '753***', '754***', '755***', '756***', '757***', '758***', '759***', '760***', '761***', '762***', '763***', '764***', '765***', '766***', '767***', '768***', '769***', '770***'] },
  { name: 'Punjab', pinRanges: ['140***', '141***', '142***', '143***', '144***', '145***', '146***', '147***', '148***', '151***', '152***', '153***', '155***', '160***', '161***'] },
  { name: 'Rajasthan', pinRanges: ['301***', '302***', '303***', '304***', '305***', '306***', '307***', '311***', '312***', '313***', '314***', '321***', '322***', '323***', '324***', '325***', '326***', '327***', '331***', '332***', '333***', '334***', '335***', '341***', '342***', '343***', '344***', '345***'] },
  { name: 'Sikkim', pinRanges: ['737***'] },
  { name: 'Tamil Nadu', pinRanges: ['600***', '601***', '602***', '603***', '604***', '605***', '606***', '607***', '608***', '609***', '610***', '611***', '612***', '613***', '614***', '621***', '622***', '623***', '624***', '625***', '626***', '627***', '628***', '629***', '630***', '631***', '632***', '633***', '634***', '635***', '636***', '637***', '638***', '639***', '641***', '642***', '643***'] },
  { name: 'Telangana', pinRanges: ['500***', '501***', '502***', '503***', '504***', '505***', '506***', '507***', '508***', '509***'] },
  { name: 'Tripura', pinRanges: ['799***'] },
  { name: 'Uttar Pradesh', pinRanges: ['201***', '202***', '203***', '204***', '205***', '206***', '207***', '208***', '209***', '210***', '211***', '212***', '221***', '222***', '223***', '224***', '225***', '226***', '227***', '228***', '229***', '230***', '231***', '232***', '233***', '241***', '242***', '243***', '244***', '245***', '246***', '247***', '248***', '249***', '250***', '251***', '261***', '262***', '263***', '271***', '272***', '273***', '274***', '275***', '276***', '277***', '281***', '282***', '283***'] },
  { name: 'Uttarakhand', pinRanges: ['244***', '245***', '246***', '247***', '248***', '249***', '263***'] },
  { name: 'West Bengal', pinRanges: ['700***', '701***', '711***', '712***', '713***', '721***', '722***', '731***', '732***', '733***', '734***', '735***', '736***', '741***', '742***', '743***'] },
  { name: 'Delhi', pinRanges: ['110***'] },
  { name: 'Jammu and Kashmir', pinRanges: ['180***', '181***', '182***', '183***', '184***', '185***', '190***', '191***', '192***', '193***', '194***', '195***'] },
  { name: 'Ladakh', pinRanges: ['194***'] },
  { name: 'Andaman and Nicobar Islands', pinRanges: ['744***'] },
  { name: 'Chandigarh', pinRanges: ['160***'] },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', pinRanges: ['396***'] },
  { name: 'Lakshadweep', pinRanges: ['682***'] },
  { name: 'Puducherry', pinRanges: ['605***', '609***'] }
];

// Function to validate PIN code against selected state
const validatePinCode = (state: string, pincode: string): boolean => {
  if (!state || !pincode || pincode.length !== 6) return false;

  const stateData = INDIAN_STATES.find(s => s.name === state);
  if (!stateData) return false;

  const pinPrefix = pincode.substring(0, 3);
  return stateData.pinRanges.some(range => range.startsWith(pinPrefix));
};

// Admin login component
function AdminLogin() {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signIn } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (credentials.username !== 'megharaj@admin.com' || credentials.password !== 'megharaj@123') {
      setError('Invalid credentials');
      return;
    }

    setLoading(true);
    try {
      // Try to sign in with Firebase Auth
      await signIn('megharaj@admin.com', 'megharaj@123');

      // Set a timeout to reset loading state if auth state doesn't change quickly
      setTimeout(() => {
        setLoading(false);
      }, 5000);

    } catch (error: any) {
      console.error('Admin login error:', error);
      setLoading(false);

      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        setError('Admin account not found. Please run the setup first to create the admin user.');
        setTimeout(() => {
          router.push('/setup');
        }, 3000);
      } else if (error.code === 'auth/invalid-credential') {
        setError('Admin account not found. Please run the setup first to create the admin user.');
        setTimeout(() => {
          router.push('/setup');
        }, 3000);
      } else {
        setError(`Login failed: ${error.message}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
            <CardDescription>Access the EduPath Pro admin panel</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant={error === 'Admin access granted' ? 'default' : 'destructive'} className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={credentials.username}
                  onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="Enter admin username"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter admin password"
                  disabled={loading}
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm text-gray-500">
              <p>Demo Credentials:</p>
              <p>Username: <code>megharaj@admin.com</code></p>
              <p>Password: <code>megharaj@123</code></p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

// College management component
function CollegeManagement() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [newCollege, setNewCollege] = useState<Partial<College> & {
    coursesText?: string;
    facilitiesText?: string;
    mediumText?: string;
  }>({
    name: '',
    location: { district: '', state: '', pincode: '' },
    coursesOffered: [],
    cutoffs: {},
    medium: [],
    facilities: [],
    fees: {},
    website: '',
    contact: { phone: '', email: '' },
    isGovernment: true,
    coursesText: '',
    facilitiesText: '',
    mediumText: 'English'
  });

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'colleges'));
      const collegesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as College));
      setColleges(collegesData);
    } catch (error) {
      console.error('Error fetching colleges:', error);
    }
  };

  const addCollege = async () => {
    try {
      // Parse courses from text with detailed information
      const coursesOffered: Course[] = [];
      const cutoffs: { [key: string]: { general: number; obc: number; sc: number; st: number } } = {};
      const fees: { [key: string]: number } = {};

      if (newCollege.coursesText) {
        newCollege.coursesText.split('\n').filter(line => line.trim()).forEach((line, index) => {
          const parts = line.split(',').map(part => part.trim());
          const courseId = `course-${index + 1}`;

          // Course basic info
          const course: Course = {
            id: courseId,
            name: parts[0] || `Course ${index + 1}`,
            shortName: parts[0]?.substring(0, 10) || `C${index + 1}`,
            duration: parts[1] || '4 years',
            eligibility: parts[2] || '12th pass',
            stream: [],
            description: parts[3] || 'No description',
            subjects: [],
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          coursesOffered.push(course);

          // Parse fees (4th part)
          const courseFees = parts[3] ? parseInt(parts[3]) : (newCollege.isGovernment ? 50000 : 200000);
          fees[courseId] = courseFees;

          // Parse cutoffs (5th part: General-OBC-SC-ST)
          if (parts[4]) {
            const cutoffParts = parts[4].split('-').map(c => parseInt(c.trim()));
            cutoffs[courseId] = {
              general: cutoffParts[0] || 85,
              obc: cutoffParts[1] || 82,
              sc: cutoffParts[2] || 75,
              st: cutoffParts[3] || 70
            };
          } else {
            // Default cutoffs
            cutoffs[courseId] = {
              general: 85,
              obc: 82,
              sc: 75,
              st: 70
            };
          }
        });
      }

      // Parse facilities from text
      const facilities = newCollege.facilitiesText
        ? newCollege.facilitiesText.split(',').map(f => f.trim()).filter(f => f)
        : [];

      // Parse medium from text
      const medium = newCollege.mediumText
        ? newCollege.mediumText.split(',').map(m => m.trim()).filter(m => m)
        : ['English'];

      const collegeData = {
        name: newCollege.name,
        location: newCollege.location,
        coursesOffered,
        cutoffs,
        medium,
        facilities,
        fees,
        website: newCollege.website,
        contact: newCollege.contact,
        isGovernment: newCollege.isGovernment,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await addDoc(collection(db, 'colleges'), collegeData);
      await fetchColleges();

      // Reset form
      setNewCollege({
        name: '',
        location: { district: '', state: '', pincode: '' },
        coursesOffered: [],
        cutoffs: {},
        medium: [],
        facilities: [],
        fees: {},
        website: '',
        contact: { phone: '', email: '' },
        isGovernment: true,
        coursesText: '',
        facilitiesText: '',
        mediumText: 'English'
      });
    } catch (error) {
      console.error('Error adding college:', error);
    }
  };

  const deleteCollege = async (id: string) => {
    if (confirm('Are you sure you want to delete this college?')) {
      try {
        await deleteDoc(doc(db, 'colleges', id));
        await fetchColleges();
      } catch (error) {
        console.error('Error deleting college:', error);
      }
    }
  };

  const startEditing = (college: College) => {
    setEditing(college.id);
    setNewCollege({
      ...college,
      coursesText: college.coursesOffered?.map(course =>
        `${course.name}, ${course.duration}, ${course.eligibility || 'Not specified'}, ${course.description || 'No description'}`
      ).join('\n') || '',
      facilitiesText: college.facilities?.join(', ') || '',
      mediumText: college.medium?.join(', ') || 'English'
    });
  };

  const updateCollege = async () => {
    if (!editing) return;

    try {
      // Parse the updated data similar to addCollege
      const coursesOffered: Course[] = [];
      const cutoffs: { [key: string]: { general: number; obc: number; sc: number; st: number } } = {};
      const fees: { [key: string]: number } = {};

      if (newCollege.coursesText) {
        newCollege.coursesText.split('\n').filter(line => line.trim()).forEach((line, index) => {
          const parts = line.split(',').map(part => part.trim());
          const courseId = `course-${index + 1}`;

          coursesOffered.push({
            id: courseId,
            name: parts[0] || '',
            shortName: parts[0]?.substring(0, 10) || `C${index + 1}`,
            duration: parts[1] || '',
            eligibility: parts[2] || 'Not specified',
            stream: [],
            description: parts[3] || 'No description available',
            subjects: [],
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date()
          });

          // Set default cutoffs and fees
          cutoffs[courseId] = { general: 80, obc: 75, sc: 70, st: 65 };
          fees[courseId] = 50000;
        });
      }

      const collegeData = {
        name: newCollege.name || '',
        location: newCollege.location || { district: '', state: '', pincode: '' },
        coursesOffered,
        cutoffs,
        medium: newCollege.mediumText?.split(',').map(m => m.trim()).filter(m => m) || ['English'],
        facilities: newCollege.facilitiesText?.split(',').map(f => f.trim()).filter(f => f) || [],
        fees,
        website: newCollege.website || '',
        contact: newCollege.contact || { phone: '', email: '' },
        isGovernment: newCollege.isGovernment || false,
        updatedAt: new Date()
      };

      await updateDoc(doc(db, 'colleges', editing), collegeData);
      await fetchColleges();
      setEditing(null);
      setNewCollege({
        name: '',
        location: { district: '', state: '', pincode: '' },
        coursesOffered: [],
        cutoffs: {},
        medium: [],
        facilities: [],
        fees: {},
        website: '',
        contact: { phone: '', email: '' },
        isGovernment: true,
        coursesText: '',
        facilitiesText: '',
        mediumText: 'English'
      });
    } catch (error) {
      console.error('Error updating college:', error);
    }
  };

  const cancelEditing = () => {
    setEditing(null);
    setNewCollege({
      name: '',
      location: { district: '', state: '', pincode: '' },
      coursesOffered: [],
      cutoffs: {},
      medium: [],
      facilities: [],
      fees: {},
      website: '',
      contact: { phone: '', email: '' },
      isGovernment: true,
      coursesText: '',
      facilitiesText: '',
      mediumText: 'English'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">College Management</h2>
        <Badge variant="secondary">{colleges.length} colleges</Badge>
      </div>

      {/* Premium Add New College Form */}
      <Card className="border-2 border-transparent bg-gradient-to-br from-white to-gray-50 hover:border-green-200 transition-all duration-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b-2 border-green-100">
          <CardTitle className="flex items-center text-green-800">
            <div className="p-2 rounded-lg bg-green-100 mr-3">
              <Plus className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <span className="text-xl">Add New College</span>
              <p className="text-sm font-normal text-gray-600 mt-1">Fill in the details to add a new college to the platform</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>College Name</Label>
              <Input
                value={newCollege.name || ''}
                onChange={(e) => setNewCollege(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter college name"
              />
            </div>
            <div>
              <Label>District</Label>
              <Input
                value={newCollege.location?.district || ''}
                onChange={(e) => setNewCollege(prev => ({
                  ...prev,
                  location: { ...prev.location!, district: e.target.value }
                }))}
                placeholder="Enter district"
              />
            </div>
            <div>
              <Label>State</Label>
              <Select
                value={newCollege.location?.state || ''}
                onValueChange={(value) => setNewCollege(prev => ({
                  ...prev,
                  location: { ...prev.location!, state: value, pincode: '' } // Reset pincode when state changes
                }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_STATES.map(state => (
                    <SelectItem key={state.name} value={state.name}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Pincode</Label>
              <div className="relative">
                <Input
                  value={newCollege.location?.pincode || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').substring(0, 6); // Only digits, max 6
                    setNewCollege(prev => ({
                      ...prev,
                      location: { ...prev.location!, pincode: value }
                    }));
                  }}
                  placeholder="Enter 6-digit pincode"
                  maxLength={6}
                  className={`${newCollege.location?.pincode && newCollege.location?.state &&
                    !validatePinCode(newCollege.location.state, newCollege.location.pincode)
                    ? 'border-red-500 focus:ring-red-500'
                    : newCollege.location?.pincode && newCollege.location?.state &&
                      validatePinCode(newCollege.location.state, newCollege.location.pincode)
                      ? 'border-green-500 focus:ring-green-500'
                      : ''
                    }`}
                />
                {newCollege.location?.pincode && newCollege.location?.state && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {validatePinCode(newCollege.location.state, newCollege.location.pincode) ? (
                      <span className="text-green-500 text-sm">✓</span>
                    ) : (
                      <span className="text-red-500 text-sm">✗</span>
                    )}
                  </div>
                )}
              </div>
              {newCollege.location?.pincode && newCollege.location?.state &&
                !validatePinCode(newCollege.location.state, newCollege.location.pincode) && (
                  <p className="text-sm text-red-500 mt-1">
                    Invalid PIN code for {newCollege.location.state}. Please enter a valid PIN code.
                  </p>
                )}
            </div>
            <div>
              <Label>Website</Label>
              <Input
                value={newCollege.website || ''}
                onChange={(e) => setNewCollege(prev => ({ ...prev, website: e.target.value }))}
                placeholder="Enter website URL"
              />
            </div>
            <div>
              <Label>Contact Phone</Label>
              <Input
                value={newCollege.contact?.phone || ''}
                onChange={(e) => setNewCollege(prev => ({
                  ...prev,
                  contact: { ...prev.contact, phone: e.target.value, email: prev.contact?.email || '' }
                }))}
                placeholder="Enter contact phone"
              />
            </div>
            <div>
              <Label>Contact Email</Label>
              <Input
                value={newCollege.contact?.email || ''}
                onChange={(e) => setNewCollege(prev => ({
                  ...prev,
                  contact: { ...prev.contact, email: e.target.value, phone: prev.contact?.phone || '' }
                }))}
                placeholder="Enter contact email"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isGovernment"
                checked={newCollege.isGovernment}
                onChange={(e) => setNewCollege(prev => ({ ...prev, isGovernment: e.target.checked }))}
              />
              <Label htmlFor="isGovernment">Government College</Label>
            </div>
          </div>

          {/* Courses Section */}
          <div className="space-y-2">
            <Label>Courses Offered (one per line)</Label>
            <textarea
              className="w-full p-2 border rounded"
              rows={4}
              placeholder="Enter courses like:&#10;Computer Science Engineering, 4 years, B.Tech, 200000, 100-90-120-110&#10;Electrical Engineering, 4 years, B.Tech, 200000, 150-130-160-120"
              value={newCollege.coursesText || ''}
              onChange={(e) => setNewCollege(prev => ({ ...prev, coursesText: e.target.value }))}
            />
            <p className="text-sm text-gray-500">Format: Course Name, Duration, Degree, Annual Fees, Cutoffs(General-OBC-SC-ST)</p>
          </div>

          {/* Facilities Section */}
          <div className="space-y-2">
            <Label>Facilities (comma separated)</Label>
            <Input
              value={newCollege.facilitiesText || ''}
              onChange={(e) => setNewCollege(prev => ({ ...prev, facilitiesText: e.target.value }))}
              placeholder="Library, Hostel, Labs, Sports Complex, Cafeteria"
            />
          </div>

          {/* Medium Section */}
          <div className="space-y-2">
            <Label>Medium of Instruction (comma separated)</Label>
            <Input
              value={newCollege.mediumText || ''}
              onChange={(e) => setNewCollege(prev => ({ ...prev, mediumText: e.target.value }))}
              placeholder="English, Hindi"
            />
          </div>

          <Button
            onClick={addCollege}
            disabled={!newCollege.name || !newCollege.location?.district || !newCollege.coursesText?.trim()}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add College
          </Button>
        </CardContent>
      </Card>

      {/* Premium Colleges List */}
      <div className="grid grid-cols-1 gap-4">
        {colleges.map(college => (
          <Card key={college.id} className="overflow-hidden border-2 border-gray-200 hover:border-green-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500"></div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-green-50">
                      <Building2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{college.name}</h3>
                      <p className="text-sm text-gray-600">
                        {college.location?.district && college.location?.state
                          ? `${college.location.district}, ${college.location.state}`
                          : 'Location not specified'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center mt-3 gap-2 flex-wrap">
                    {college.isGovernment && (
                      <Badge className="bg-green-100 text-green-800 border-green-300">
                        <Building2 className="h-3 w-3 mr-1" />
                        Government
                      </Badge>
                    )}
                    <Badge variant="outline" className="border-gray-300">
                      <GraduationCap className="h-3 w-3 mr-1" />
                      {college.coursesOffered?.length || 0} courses
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => startEditing(college)} className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit College</DialogTitle>
                        <DialogDescription>
                          Update the college information below.
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-name">College Name</Label>
                            <Input
                              id="edit-name"
                              value={newCollege.name || ''}
                              onChange={(e) => setNewCollege(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Enter college name"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-website">Website</Label>
                            <Input
                              id="edit-website"
                              value={newCollege.website || ''}
                              onChange={(e) => setNewCollege(prev => ({ ...prev, website: e.target.value }))}
                              placeholder="https://college-website.com"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="edit-district">District</Label>
                            <Input
                              id="edit-district"
                              value={newCollege.location?.district || ''}
                              onChange={(e) => setNewCollege(prev => ({
                                ...prev,
                                location: {
                                  district: e.target.value,
                                  state: prev.location?.state || '',
                                  pincode: prev.location?.pincode || '',
                                  coordinates: prev.location?.coordinates
                                }
                              }))}
                              placeholder="Enter district"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-state">State</Label>
                            <Select
                              value={newCollege.location?.state || ''}
                              onValueChange={(value) => setNewCollege(prev => ({
                                ...prev,
                                location: {
                                  district: prev.location?.district || '',
                                  state: value,
                                  pincode: '', // Reset pincode when state changes
                                  coordinates: prev.location?.coordinates
                                }
                              }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select state" />
                              </SelectTrigger>
                              <SelectContent>
                                {INDIAN_STATES.map(state => (
                                  <SelectItem key={state.name} value={state.name}>
                                    {state.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="edit-pincode">Pincode</Label>
                            <div className="relative">
                              <Input
                                id="edit-pincode"
                                value={newCollege.location?.pincode || ''}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/\D/g, '').substring(0, 6);
                                  setNewCollege(prev => ({
                                    ...prev,
                                    location: {
                                      district: prev.location?.district || '',
                                      state: prev.location?.state || '',
                                      pincode: value,
                                      coordinates: prev.location?.coordinates
                                    }
                                  }));
                                }}
                                placeholder="Enter 6-digit pincode"
                                maxLength={6}
                                className={`${newCollege.location?.pincode && newCollege.location?.state &&
                                  !validatePinCode(newCollege.location.state, newCollege.location.pincode)
                                  ? 'border-red-500 focus:ring-red-500'
                                  : newCollege.location?.pincode && newCollege.location?.state &&
                                    validatePinCode(newCollege.location.state, newCollege.location.pincode)
                                    ? 'border-green-500 focus:ring-green-500'
                                    : ''
                                  }`}
                              />
                              {newCollege.location?.pincode && newCollege.location?.state && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                  {validatePinCode(newCollege.location.state, newCollege.location.pincode) ? (
                                    <span className="text-green-500 text-sm">✓</span>
                                  ) : (
                                    <span className="text-red-500 text-sm">✗</span>
                                  )}
                                </div>
                              )}
                            </div>
                            {newCollege.location?.pincode && newCollege.location?.state &&
                              !validatePinCode(newCollege.location.state, newCollege.location.pincode) && (
                                <p className="text-sm text-red-500 mt-1">
                                  Invalid PIN code for {newCollege.location.state}. Please enter a valid PIN code.
                                </p>
                              )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-phone">Phone</Label>
                            <Input
                              id="edit-phone"
                              value={newCollege.contact?.phone || ''}
                              onChange={(e) => setNewCollege(prev => ({
                                ...prev,
                                contact: {
                                  phone: e.target.value,
                                  email: prev.contact?.email || ''
                                }
                              }))}
                              placeholder="Enter phone number"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-email">Email</Label>
                            <Input
                              id="edit-email"
                              value={newCollege.contact?.email || ''}
                              onChange={(e) => setNewCollege(prev => ({
                                ...prev,
                                contact: {
                                  phone: prev.contact?.phone || '',
                                  email: e.target.value
                                }
                              }))}
                              placeholder="Enter email"
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="edit-courses">Courses Offered (one per line: Name, Duration, Eligibility, Description)</Label>
                          <Textarea
                            id="edit-courses"
                            value={newCollege.coursesText || ''}
                            onChange={(e) => setNewCollege(prev => ({ ...prev, coursesText: e.target.value }))}
                            placeholder="B.Tech Computer Science, 4 years, JEE Main, Bachelor's degree in Computer Science"
                            rows={6}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-facilities">Facilities (comma-separated)</Label>
                            <Textarea
                              id="edit-facilities"
                              value={newCollege.facilitiesText || ''}
                              onChange={(e) => setNewCollege(prev => ({ ...prev, facilitiesText: e.target.value }))}
                              placeholder="Library, Hostel, Sports Complex, Labs"
                              rows={3}
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-medium">Medium of Instruction (comma-separated)</Label>
                            <Input
                              id="edit-medium"
                              value={newCollege.mediumText || ''}
                              onChange={(e) => setNewCollege(prev => ({ ...prev, mediumText: e.target.value }))}
                              placeholder="English, Hindi"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>College Type</Label>
                          <Select
                            value={newCollege.isGovernment ? 'government' : 'private'}
                            onValueChange={(value) => setNewCollege(prev => ({ ...prev, isGovernment: value === 'government' }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="government">Government</SelectItem>
                              <SelectItem value="private">Private</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="edit-cutoffs">Cutoffs (Simple format: Category-Rank-Percentile, one per line)</Label>
                          <Textarea
                            id="edit-cutoffs"
                            value={newCollege.cutoffs ?
                              (typeof newCollege.cutoffs === 'object' ?
                                Object.entries(newCollege.cutoffs).map(([category, data]: [string, any]) =>
                                  `${category}-${data.rank || 0}-${data.percentile || 0}`
                                ).join('\n') :
                                ''
                              ) : ''
                            }
                            onChange={(e) => {
                              const lines = e.target.value.split('\n').filter(line => line.trim());
                              const cutoffsObj: any = {};
                              lines.forEach(line => {
                                const parts = line.split('-');
                                if (parts.length >= 3) {
                                  const category = parts[0].trim();
                                  const rank = parseInt(parts[1]) || 0;
                                  const percentile = parseFloat(parts[2]) || 0;
                                  cutoffsObj[category] = { rank, percentile };
                                }
                              });
                              setNewCollege(prev => ({ ...prev, cutoffs: Object.keys(cutoffsObj).length > 0 ? cutoffsObj : '' }));
                            }}
                            placeholder="general-1000-95&#10;obc-1500-90&#10;sc-2000-85&#10;st-2500-80"
                            rows={4}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Enter cutoffs as: Category-Rank-Percentile (e.g., general-1000-95), one per line
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-latitude">Latitude (Optional)</Label>
                            <Input
                              id="edit-latitude"
                              type="number"
                              step="any"
                              value={newCollege.location?.coordinates?.lat || ''}
                              onChange={(e) => setNewCollege(prev => ({
                                ...prev,
                                location: {
                                  district: prev.location?.district || '',
                                  state: prev.location?.state || '',
                                  pincode: prev.location?.pincode || '',
                                  coordinates: {
                                    lat: parseFloat(e.target.value) || 0,
                                    lng: prev.location?.coordinates?.lng || 0
                                  }
                                }
                              }))}
                              placeholder="Enter latitude"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-longitude">Longitude (Optional)</Label>
                            <Input
                              id="edit-longitude"
                              type="number"
                              step="any"
                              value={newCollege.location?.coordinates?.lng || ''}
                              onChange={(e) => setNewCollege(prev => ({
                                ...prev,
                                location: {
                                  district: prev.location?.district || '',
                                  state: prev.location?.state || '',
                                  pincode: prev.location?.pincode || '',
                                  coordinates: {
                                    lat: prev.location?.coordinates?.lat || 0,
                                    lng: parseFloat(e.target.value) || 0
                                  }
                                }
                              }))}
                              placeholder="Enter longitude"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4">
                          <Button variant="outline" onClick={cancelEditing}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={updateCollege}>
                            <Save className="h-4 w-4 mr-2" />
                            Update College
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="destructive" size="sm" onClick={() => deleteCollege(college.id)} className="hover:bg-red-600 transition-all">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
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

// Scholarship management component
function ScholarshipManagement() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [newScholarship, setNewScholarship] = useState<Partial<Scholarship>>({
    name: '',
    description: '',
    eligibility: { class: [], income: 0, category: [] },
    amount: 0,
    applicationDeadline: new Date(),
    applicationLink: '',
    documents: [],
    provider: '',
    isActive: true
  });

  useEffect(() => {
    fetchScholarships();
  }, []);

  const fetchScholarships = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'scholarships'));
      const scholarshipsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Scholarship));
      setScholarships(scholarshipsData);
    } catch (error) {
      console.error('Error fetching scholarships:', error);
    }
  };

  const addScholarship = async () => {
    try {
      await addDoc(collection(db, 'scholarships'), {
        ...newScholarship,
        createdAt: new Date()
      });
      await fetchScholarships();
      setNewScholarship({
        name: '',
        description: '',
        eligibility: { class: [], income: 0, category: [] },
        amount: 0,
        applicationDeadline: new Date(),
        applicationLink: '',
        documents: [],
        provider: '',
        isActive: true
      });
    } catch (error) {
      console.error('Error adding scholarship:', error);
    }
  };

  const deleteScholarship = async (id: string) => {
    if (confirm('Are you sure you want to delete this scholarship?')) {
      try {
        await deleteDoc(doc(db, 'scholarships', id));
        await fetchScholarships();
      } catch (error) {
        console.error('Error deleting scholarship:', error);
      }
    }
  };

  const startEditingScholarship = (scholarship: Scholarship) => {
    setEditing(scholarship.id);

    // Handle applicationDeadline safely
    let applicationDeadline: Date | undefined = undefined;
    if (scholarship.applicationDeadline) {
      try {
        const date = scholarship.applicationDeadline instanceof Date
          ? scholarship.applicationDeadline
          : new Date(scholarship.applicationDeadline);
        applicationDeadline = isNaN(date.getTime()) ? undefined : date;
      } catch {
        applicationDeadline = undefined;
      }
    }

    setNewScholarship({
      ...scholarship,
      applicationDeadline
    });
  };

  const updateScholarship = async () => {
    if (!editing) return;

    try {
      const scholarshipData = {
        ...newScholarship,
        updatedAt: new Date()
      };

      await updateDoc(doc(db, 'scholarships', editing), scholarshipData);
      await fetchScholarships();
      setEditing(null);
      setNewScholarship({
        name: '',
        description: '',
        eligibility: { class: [], income: 0, category: [] },
        amount: 0,
        applicationDeadline: new Date(),
        applicationLink: '',
        documents: [],
        provider: '',
        isActive: true
      });
    } catch (error) {
      console.error('Error updating scholarship:', error);
    }
  };

  const cancelEditingScholarship = () => {
    setEditing(null);
    setNewScholarship({
      name: '',
      description: '',
      eligibility: { class: [], income: 0, category: [] },
      amount: 0,
      applicationDeadline: new Date(),
      applicationLink: '',
      documents: [],
      provider: '',
      isActive: true
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Scholarship Management</h2>
        <Badge variant="secondary">{scholarships.length} scholarships</Badge>
      </div>

      {/* Premium Add New Scholarship Form */}
      <Card className="border-2 border-transparent bg-gradient-to-br from-white to-gray-50 hover:border-yellow-200 transition-all duration-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-50 to-orange-50 border-b-2 border-yellow-100">
          <CardTitle className="flex items-center text-yellow-800">
            <div className="p-2 rounded-lg bg-yellow-100 mr-3">
              <Plus className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <span className="text-xl">Add New Scholarship</span>
              <p className="text-sm font-normal text-gray-600 mt-1">Fill in the details to add a new scholarship opportunity</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Scholarship Name</Label>
              <Input
                value={newScholarship.name}
                onChange={(e) => setNewScholarship(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter scholarship name"
              />
            </div>
            <div>
              <Label>Provider</Label>
              <Input
                value={newScholarship.provider}
                onChange={(e) => setNewScholarship(prev => ({ ...prev, provider: e.target.value }))}
                placeholder="Enter provider name"
              />
            </div>
            <div>
              <Label>Amount (₹)</Label>
              <Input
                type="number"
                value={newScholarship.amount}
                onChange={(e) => setNewScholarship(prev => ({ ...prev, amount: parseInt(e.target.value) }))}
                placeholder="Enter amount"
              />
            </div>
            <div>
              <Label>Application Deadline</Label>
              <Input
                type="date"
                value={
                  newScholarship.applicationDeadline
                    ? (() => {
                      try {
                        const date = new Date(newScholarship.applicationDeadline);
                        return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
                      } catch {
                        return '';
                      }
                    })()
                    : ''
                }
                onChange={(e) => {
                  const dateValue = e.target.value ? new Date(e.target.value) : undefined;
                  setNewScholarship(prev => ({ ...prev, applicationDeadline: dateValue }));
                }}
              />
            </div>
            <div>
              <Label>Application Link</Label>
              <Input
                value={newScholarship.applicationLink}
                onChange={(e) => setNewScholarship(prev => ({ ...prev, applicationLink: e.target.value }))}
                placeholder="Enter application URL"
              />
            </div>
            <div>
              <Label>Maximum Income Limit (₹)</Label>
              <Input
                type="number"
                value={newScholarship.eligibility?.income || ''}
                onChange={(e) => setNewScholarship(prev => ({
                  ...prev,
                  eligibility: {
                    ...prev.eligibility,
                    income: parseInt(e.target.value) || 0,
                    class: prev.eligibility?.class || [],
                    category: prev.eligibility?.category || [],
                    gender: prev.eligibility?.gender || []
                  }
                }))}
                placeholder="Enter maximum income limit"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Eligible Classes</Label>
              <Input
                value={newScholarship.eligibility?.class?.join(', ') || ''}
                onChange={(e) => setNewScholarship(prev => ({
                  ...prev,
                  eligibility: {
                    ...prev.eligibility,
                    class: e.target.value.split(',').map(s => s.trim()).filter(s => s),
                    income: prev.eligibility?.income || 0,
                    category: prev.eligibility?.category || [],
                    gender: prev.eligibility?.gender || []
                  }
                }))}
                placeholder="e.g., 10, 12, Graduation, Post-Graduation"
              />
            </div>
            <div>
              <Label>Eligible Categories</Label>
              <Input
                value={newScholarship.eligibility?.category?.join(', ') || ''}
                onChange={(e) => setNewScholarship(prev => ({
                  ...prev,
                  eligibility: {
                    ...prev.eligibility,
                    category: e.target.value.split(',').map(s => s.trim()).filter(s => s),
                    income: prev.eligibility?.income || 0,
                    class: prev.eligibility?.class || [],
                    gender: prev.eligibility?.gender || []
                  }
                }))}
                placeholder="e.g., General, SC, ST, OBC, EWS"
              />
            </div>
          </div>

          <div>
            <Label>Required Documents</Label>
            <Input
              value={newScholarship.documents?.join(', ') || ''}
              onChange={(e) => setNewScholarship(prev => ({
                ...prev,
                documents: e.target.value.split(',').map(s => s.trim()).filter(s => s)
              }))}
              placeholder="e.g., Aadhaar Card, Income Certificate, Academic Records"
            />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              value={newScholarship.description}
              onChange={(e) => setNewScholarship(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter scholarship description"
              rows={4}
            />
          </div>
          <Button onClick={addScholarship} disabled={!newScholarship.name || !newScholarship.description}>
            <Plus className="h-4 w-4 mr-2" />
            Add Scholarship
          </Button>
        </CardContent>
      </Card>

      {/* Premium Scholarships List */}
      <div className="grid grid-cols-1 gap-4">
        {scholarships.map(scholarship => (
          <Card key={scholarship.id} className="overflow-hidden border-2 border-gray-200 hover:border-yellow-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-yellow-500 to-orange-500"></div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-yellow-50">
                      <Trophy className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{scholarship.name || 'Unnamed Scholarship'}</h3>
                      <p className="text-sm text-gray-600">{scholarship.provider || 'Unknown Provider'}</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-3 gap-2 flex-wrap">
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                      <Trophy className="h-3 w-3 mr-1" />
                      ₹{(scholarship.amount || 0).toLocaleString()}
                    </Badge>
                    <Badge variant={scholarship.isActive ? 'default' : 'outline'} className={scholarship.isActive ? 'bg-green-100 text-green-800 border-green-300' : 'border-gray-300'}>
                      {scholarship.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => startEditingScholarship(scholarship)} className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Scholarship</DialogTitle>
                        <DialogDescription>
                          Update the scholarship information below.
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-scholarship-name">Scholarship Name</Label>
                            <Input
                              id="edit-scholarship-name"
                              value={newScholarship.name || ''}
                              onChange={(e) => setNewScholarship(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Enter scholarship name"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-provider">Provider</Label>
                            <Input
                              id="edit-provider"
                              value={newScholarship.provider || ''}
                              onChange={(e) => setNewScholarship(prev => ({ ...prev, provider: e.target.value }))}
                              placeholder="Enter provider name"
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="edit-description">Description</Label>
                          <Textarea
                            id="edit-description"
                            value={newScholarship.description || ''}
                            onChange={(e) => setNewScholarship(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Enter scholarship description"
                            rows={3}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-amount">Amount (₹)</Label>
                            <Input
                              id="edit-amount"
                              type="number"
                              value={newScholarship.amount || 0}
                              onChange={(e) => setNewScholarship(prev => ({ ...prev, amount: parseInt(e.target.value) || 0 }))}
                              placeholder="Enter amount"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-deadline">Application Deadline</Label>
                            <Input
                              id="edit-deadline"
                              type="date"
                              value={
                                newScholarship.applicationDeadline
                                  ? (() => {
                                    try {
                                      const date = newScholarship.applicationDeadline instanceof Date
                                        ? newScholarship.applicationDeadline
                                        : new Date(newScholarship.applicationDeadline);
                                      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
                                    } catch {
                                      return '';
                                    }
                                  })()
                                  : ''
                              }
                              onChange={(e) => {
                                const dateValue = e.target.value ? new Date(e.target.value) : undefined;
                                setNewScholarship(prev => ({ ...prev, applicationDeadline: dateValue }));
                              }}
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="edit-application-link">Application Link</Label>
                          <Input
                            id="edit-application-link"
                            value={newScholarship.applicationLink || ''}
                            onChange={(e) => setNewScholarship(prev => ({ ...prev, applicationLink: e.target.value }))}
                            placeholder="https://application-link.com"
                          />
                        </div>

                        <div>
                          <Label htmlFor="edit-documents">Required Documents (comma-separated)</Label>
                          <Textarea
                            id="edit-documents"
                            value={(newScholarship.documents && Array.isArray(newScholarship.documents)) ? newScholarship.documents.join(', ') : ''}
                            onChange={(e) => setNewScholarship(prev => ({
                              ...prev,
                              documents: e.target.value.split(',').map(d => d.trim()).filter(d => d)
                            }))}
                            placeholder="10th Marksheet, 12th Marksheet, Income Certificate"
                            rows={2}
                          />
                        </div>

                        <div className="space-y-4 border rounded-lg p-4">
                          <h3 className="font-medium text-sm">Eligibility Criteria</h3>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="edit-eligible-classes">Eligible Classes (comma-separated)</Label>
                              <Input
                                id="edit-eligible-classes"
                                value={(newScholarship.eligibility?.class && Array.isArray(newScholarship.eligibility.class)) ? newScholarship.eligibility.class.join(', ') : ''}
                                onChange={(e) => setNewScholarship(prev => ({
                                  ...prev,
                                  eligibility: {
                                    class: e.target.value.split(',').map(s => s.trim()).filter(s => s),
                                    income: prev.eligibility?.income || 0,
                                    category: prev.eligibility?.category || [],
                                    gender: prev.eligibility?.gender
                                  }
                                }))}
                                placeholder="10th, 12th, Graduation"
                              />
                            </div>

                            <div>
                              <Label htmlFor="edit-income-limit">Family Income Limit (₹)</Label>
                              <Input
                                id="edit-income-limit"
                                type="number"
                                value={newScholarship.eligibility?.income || 0}
                                onChange={(e) => setNewScholarship(prev => ({
                                  ...prev,
                                  eligibility: {
                                    class: prev.eligibility?.class || [],
                                    income: parseInt(e.target.value) || 0,
                                    category: prev.eligibility?.category || [],
                                    gender: prev.eligibility?.gender
                                  }
                                }))}
                                placeholder="200000"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="edit-categories">Eligible Categories (comma-separated)</Label>
                              <Input
                                id="edit-categories"
                                value={(newScholarship.eligibility?.category && Array.isArray(newScholarship.eligibility.category)) ? newScholarship.eligibility.category.join(', ') : ''}
                                onChange={(e) => setNewScholarship(prev => ({
                                  ...prev,
                                  eligibility: {
                                    class: prev.eligibility?.class || [],
                                    income: prev.eligibility?.income || 0,
                                    category: e.target.value.split(',').map(s => s.trim()).filter(s => s),
                                    gender: prev.eligibility?.gender
                                  }
                                }))}
                                placeholder="General, OBC, SC, ST"
                              />
                            </div>

                            <div>
                              <Label htmlFor="edit-gender">Gender Restriction (comma-separated, optional)</Label>
                              <Input
                                id="edit-gender"
                                value={(newScholarship.eligibility?.gender && Array.isArray(newScholarship.eligibility.gender)) ? newScholarship.eligibility.gender.join(', ') : ''}
                                onChange={(e) => setNewScholarship(prev => ({
                                  ...prev,
                                  eligibility: {
                                    class: prev.eligibility?.class || [],
                                    income: prev.eligibility?.income || 0,
                                    category: prev.eligibility?.category || [],
                                    gender: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s) : undefined
                                  }
                                }))}
                                placeholder="Male, Female (leave empty for all)"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label>Status</Label>
                          <Select
                            value={newScholarship.isActive ? 'active' : 'inactive'}
                            onValueChange={(value) => setNewScholarship(prev => ({ ...prev, isActive: value === 'active' }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4">
                          <Button variant="outline" onClick={cancelEditingScholarship}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={updateScholarship}>
                            <Save className="h-4 w-4 mr-2" />
                            Update Scholarship
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="destructive" size="sm" onClick={() => deleteScholarship(scholarship.id)} className="hover:bg-red-600 transition-all">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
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

// Course management component with form helper type
type CourseFormData = Omit<Partial<Course>, 'subjects' | 'skills' | 'careerProspects' | 'prerequisites'> & {
  subjects?: string[] | string;
  skills?: string[] | string;
  careerProspects?: string[] | string;
  prerequisites?: string[] | string;
  image?: string;
};

function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [newCourse, setNewCourse] = useState<CourseFormData>({
    name: '',
    shortName: '',
    duration: '',
    eligibility: '',
    stream: [],
    description: '',
    careerPaths: [],
    subjects: [],
    skills: [],
    careerProspects: [],
    prerequisites: [],
    syllabus: [],
    fees: 0,
    rating: 0,
    studentsEnrolled: 0,
    provider: '',
    level: '',
    category: '',
    mode: '',
    courseLink: '',
    certification: false,
    isActive: true,
    image: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'courses'));
      const coursesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const addCourse = async () => {
    try {
      // Parse subjects and skills from strings if they're not arrays
      const subjects = typeof newCourse.subjects === 'string'
        ? newCourse.subjects.split(',').map(s => s.trim()).filter(s => s)
        : newCourse.subjects || [];

      const skills = typeof newCourse.skills === 'string'
        ? newCourse.skills.split(',').map(s => s.trim()).filter(s => s)
        : newCourse.skills || [];

      const careerProspects = typeof newCourse.careerProspects === 'string'
        ? newCourse.careerProspects.split(',').map(s => s.trim()).filter(s => s)
        : newCourse.careerProspects || [];

      const prerequisites = typeof newCourse.prerequisites === 'string'
        ? newCourse.prerequisites.split(',').map(s => s.trim()).filter(s => s)
        : newCourse.prerequisites || [];

      const stream = Array.isArray(newCourse.stream) ? newCourse.stream : [];

      // Parse syllabus if it's a string (JSON)
      let syllabus = newCourse.syllabus;
      if (typeof syllabus === 'string') {
        try {
          syllabus = JSON.parse(syllabus);
        } catch {
          syllabus = [];
        }
      }

      await addDoc(collection(db, 'courses'), {
        ...newCourse,
        subjects,
        skills,
        careerProspects,
        prerequisites,
        syllabus,
        stream,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      await fetchCourses();
      setNewCourse({
        name: '',
        shortName: '',
        duration: '',
        eligibility: '',
        stream: [],
        description: '',
        careerPaths: [],
        subjects: [],
        skills: [],
        careerProspects: [],
        prerequisites: [],
        syllabus: [],
        fees: 0,
        rating: 0,
        studentsEnrolled: 0,
        provider: '',
        level: '',
        category: '',
        mode: '',
        courseLink: '',
        certification: false,
        isActive: true
      });
    } catch (error) {
      console.error('Error adding course:', error);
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

  const startEditingCourse = (course: Course) => {
    setEditing(course.id);
    setNewCourse({
      ...course
    });
  };

  const updateCourse = async () => {
    if (!editing) return;

    try {
      const courseData = {
        ...newCourse,
        updateAt: new Date()
      };

      await updateDoc(doc(db, 'courses', editing), courseData);
      await fetchCourses();
      setEditing(null);
      setNewCourse({
        name: '',
        shortName: '',
        duration: '',
        eligibility: '',
        stream: [],
        description: '',
        careerPaths: [],
        subjects: [],
        skills: [],
        careerProspects: [],
        prerequisites: [],
        syllabus: [],
        fees: 0,
        rating: 0,
        studentsEnrolled: 0,
        provider: '',
        level: 'Beginner',
        category: 'Technology',
        courseLink: ''
      });
    } catch (error) {
      console.error('Error updating course:', error);
    }
  };

  const cancelEditingCourse = () => {
    setEditing(null);
    setNewCourse({
      name: '',
      shortName: '',
      duration: '',
      eligibility: '',
      stream: [],
      description: '',
      careerPaths: [],
      subjects: [],
      skills: [],
      careerProspects: [],
      prerequisites: [],
      syllabus: [],
      fees: 0,
      rating: 0,
      studentsEnrolled: 0,
      provider: '',
      level: 'Beginner',
      category: 'Technology',
      courseLink: ''
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Course Management</h2>
        <Badge variant="secondary">{courses.length} courses</Badge>
      </div>

      {/* Premium Add New Course Form */}
      <Card className="border-2 border-transparent bg-gradient-to-br from-white to-gray-50 hover:border-indigo-200 transition-all duration-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b-2 border-indigo-100">
          <CardTitle className="flex items-center text-indigo-800">
            <div className="p-2 rounded-lg bg-indigo-100 mr-3">
              <Plus className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <span className="text-xl">Add New Course</span>
              <p className="text-sm font-normal text-gray-600 mt-1">Fill in the details to add a new course to the platform</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">

          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Course Name *</Label>
                <Input
                  value={newCourse.name}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Full Stack Web Development"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Short Name</Label>
                <Input
                  value={newCourse.shortName}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, shortName: e.target.value }))}
                  placeholder="FSWD"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Provider/University *</Label>
                <Input
                  value={newCourse.provider}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, provider: e.target.value }))}
                  placeholder="TechEd Institute"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Duration *</Label>
                <Input
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, duration: e.target.value }))}
                  placeholder="6 months"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Eligibility *</Label>
                <Input
                  value={newCourse.eligibility}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, eligibility: e.target.value }))}
                  placeholder="12th pass or equivalent"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Fees (Annual) *</Label>
                <Input
                  type="number"
                  value={newCourse.fees}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, fees: parseInt(e.target.value) || 0 }))}
                  placeholder="25000"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Categorization & Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Categorization & Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Level *</Label>
                <Select value={newCourse.level} onValueChange={(value) => setNewCourse(prev => ({ ...prev, level: value }))}>
                  <SelectTrigger className="border-indigo-200 focus:border-indigo-400">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Category *</Label>
                <Select value={newCourse.category} onValueChange={(value) => setNewCourse(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger className="border-indigo-200 focus:border-indigo-400">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Technology">Technology</SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="Arts">Arts</SelectItem>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                    <SelectItem value="Law">Law</SelectItem>
                    <SelectItem value="Commerce">Commerce</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mode *</Label>
                <Select value={newCourse.mode} onValueChange={(value) => setNewCourse(prev => ({ ...prev, mode: value }))}>
                  <SelectTrigger className="border-indigo-200 focus:border-indigo-400">
                    <SelectValue placeholder="Select mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Online">Online</SelectItem>
                    <SelectItem value="Offline">Offline</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Section 3: Ratings & Enrollment */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Ratings & Enrollment</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Rating (0-5)</Label>
                <Input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={newCourse.rating}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, rating: parseFloat(e.target.value) || 0 }))}
                  placeholder="4.5"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Students Enrolled</Label>
                <Input
                  type="number"
                  value={newCourse.studentsEnrolled}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, studentsEnrolled: parseInt(e.target.value) || 0 }))}
                  placeholder="1000"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Image URL (Optional)</Label>
                <Input
                  type="url"
                  value={newCourse.image || ''}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://example.com/course-image.jpg"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Course Links & Stream */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Course Links & Stream</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Course Link (External URL)</Label>
                <Input
                  type="url"
                  value={newCourse.courseLink}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, courseLink: e.target.value }))}
                  placeholder="https://example.com/course-page"
                  className="border-indigo-200 focus:border-indigo-400"
                />
                <p className="text-xs text-gray-500 mt-1">
                  External course provider's enrollment page
                </p>
              </div>
              <div>
                <Label>Suitable for Streams</Label>
                <div className="flex flex-wrap gap-3 mt-2 p-3 border rounded-md border-indigo-200">
                  {(['Science', 'Commerce', 'Arts', 'Vocational'] as const).map((streamOption) => {
                    const streamValue = streamOption.toLowerCase() as Stream;
                    return (
                      <div key={streamOption} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`stream-${streamOption}`}
                          checked={Array.isArray(newCourse.stream) && newCourse.stream.includes(streamValue)}
                          onChange={(e) => {
                            const currentStream = Array.isArray(newCourse.stream) ? newCourse.stream : [];
                            if (e.target.checked) {
                              setNewCourse(prev => ({ ...prev, stream: [...currentStream, streamValue] }));
                            } else {
                              setNewCourse(prev => ({ ...prev, stream: currentStream.filter(s => s !== streamValue) }));
                            }
                          }}
                          className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <Label htmlFor={`stream-${streamOption}`} className="cursor-pointer text-sm font-normal">
                          {streamOption}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Description */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Description</h3>
            <div>
              <Label>Course Description *</Label>
              <Textarea
                value={newCourse.description}
                onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Master modern web development with this comprehensive course covering frontend and backend technologies..."
                rows={4}
                className="border-indigo-200 focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Section 6: Academic Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Academic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Subjects (comma separated)</Label>
                <Textarea
                  value={Array.isArray(newCourse.subjects) ? newCourse.subjects.join(', ') : (newCourse.subjects || '')}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, subjects: e.target.value }))}
                  placeholder="HTML5 & CSS3, JavaScript ES6+, React.js, Node.js"
                  rows={2}
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Skills Gained (comma separated)</Label>
                <Textarea
                  value={Array.isArray(newCourse.skills) ? newCourse.skills.join(', ') : (newCourse.skills || '')}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, skills: e.target.value }))}
                  placeholder="Frontend Development, Backend Development, Database Management"
                  rows={2}
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Prerequisites (comma separated)</Label>
                <Textarea
                  value={Array.isArray(newCourse.prerequisites) ? newCourse.prerequisites.join(', ') : (newCourse.prerequisites || '')}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, prerequisites: e.target.value }))}
                  placeholder="Basic computer knowledge, Logical thinking"
                  rows={2}
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
              <div>
                <Label>Career Prospects (comma separated)</Label>
                <Textarea
                  value={Array.isArray(newCourse.careerProspects) ? newCourse.careerProspects.join(', ') : (newCourse.careerProspects || '')}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, careerProspects: e.target.value }))}
                  placeholder="Full Stack Developer, Frontend Developer, Backend Developer"
                  rows={2}
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
            </div>

            <div>
              <Label>What's Included in Course (comma separated)</Label>
              <Textarea
                value={Array.isArray(newCourse.courseIncludes) ? newCourse.courseIncludes.join(', ') : (newCourse.courseIncludes || '')}
                onChange={(e) => setNewCourse(prev => ({
                  ...prev,
                  courseIncludes: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                }))}
                placeholder="Video lectures, Downloadable resources, Certificate of completion, Mobile & desktop access, Lifetime access"
                rows={2}
                className="border-indigo-200 focus:border-indigo-400"
              />
              <p className="text-xs text-gray-500 mt-1">
                List what students will get with this course (e.g., Video lectures, Certificate, etc.)
              </p>
            </div>
          </div>

          {/* Section 7: Syllabus Modules */}
          <div className="space-y-4 border-2 border-indigo-100 rounded-lg p-4 bg-indigo-50/30">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Syllabus Modules</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label>Module Names (comma-separated)</Label>
                <Textarea
                  value={Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map(module => module.module).join(', ') : ''}
                  onChange={(e) => {
                    const moduleNames = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                    const existingModules = Array.isArray(newCourse.syllabus) ? newCourse.syllabus : [];
                    const updatedModules = moduleNames.map((moduleName, index) => ({
                      module: moduleName,
                      topics: existingModules[index]?.topics || [],
                      duration: existingModules[index]?.duration || ''
                    }));
                    setNewCourse(prev => ({ ...prev, syllabus: updatedModules }));
                  }}
                  placeholder="Frontend Fundamentals, Advanced Frontend, Backend Development, Database & Deployment"
                  rows={2}
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>

              <div>
                <Label>Module Topics (semicolon-separated for each module)</Label>
                <Textarea
                  value={Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map(module => module.topics?.join(', ') || '').join('; ') : ''}
                  onChange={(e) => {
                    const topicsByModule = e.target.value.split(';').map(s => s.trim());
                    const updatedModules = Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map((module, index) => ({
                      ...module,
                      topics: topicsByModule[index] ? topicsByModule[index].split(',').map(t => t.trim()).filter(t => t) : module.topics
                    })) : [];
                    setNewCourse(prev => ({ ...prev, syllabus: updatedModules }));
                  }}
                  placeholder="HTML5, CSS3, JavaScript; React Components, Hooks; Node.js, Express; MongoDB, Deployment"
                  rows={3}
                  className="border-indigo-200 focus:border-indigo-400"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Separate topics for each module with semicolons (;), and topics within a module with commas (,)
                </p>
              </div>

              <div>
                <Label>Module Durations (comma-separated, matching order above)</Label>
                <Input
                  value={Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map(module => module.duration || '').join(', ') : ''}
                  onChange={(e) => {
                    const durations = e.target.value.split(',').map(s => s.trim());
                    const updatedModules = Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map((module, index) => ({
                      ...module,
                      duration: durations[index] || module.duration
                    })) : [];
                    setNewCourse(prev => ({ ...prev, syllabus: updatedModules }));
                  }}
                  placeholder="4 weeks, 6 weeks, 6 weeks, 4 weeks"
                  className="border-indigo-200 focus:border-indigo-400"
                />
              </div>
            </div>
          </div>

          {/* Section 8: Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="certification"
                  checked={newCourse.certification || false}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, certification: e.target.checked }))}
                  className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                />
                <Label htmlFor="certification" className="cursor-pointer">Certification Available</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={newCourse.isActive || false}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                />
                <Label htmlFor="isActive" className="cursor-pointer">Active Course</Label>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t-2 border-indigo-200">
            <Button
              onClick={addCourse}
              disabled={!newCourse.name || !newCourse.description}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Course
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Premium Courses List */}
      <div className="space-y-4">
        {courses.map(course => (
          <Card key={course.id} className="overflow-hidden border-2 border-gray-200 hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-indigo-50">
                      <BookOpen className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{course.name || 'Unnamed Course'}</h3>
                      <p className="text-sm text-gray-600">{course.shortName || 'No short name'}</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-3 gap-2 flex-wrap">
                    <Badge className="bg-indigo-100 text-indigo-800 border-indigo-300">
                      <BookOpen className="h-3 w-3 mr-1" />
                      {course.duration || 'Duration not specified'}
                    </Badge>
                    <Badge variant={course.isActive ? 'default' : 'outline'} className={course.isActive ? 'bg-green-100 text-green-800 border-green-300' : 'border-gray-300'}>
                      {course.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    {course.fees && (
                      <Badge className="bg-indigo-100 text-indigo-800 border-indigo-300">
                        <IndianRupee className="h-3 w-3 mr-1" />
                        ₹{course.fees.toLocaleString()}/year
                      </Badge>
                    )}
                    {course.subjects && course.subjects.length > 0 && (
                      <Badge className="bg-indigo-100 text-indigo-800 border-indigo-300">
                        <List className="h-3 w-3 mr-1" />
                        {course.subjects.length} subjects
                      </Badge>
                    )}
                    {course.level && (
                      <Badge className="bg-indigo-100 text-indigo-800 border-indigo-300">
                        <BarChart2 className="h-3 w-3 mr-1" />
                        {course.level}
                      </Badge>
                    )}
                    {course.category && (
                      <Badge className="bg-indigo-100 text-indigo-800 border-indigo-300">
                        <Tag className="h-3 w-3 mr-1" />
                        {course.category}
                      </Badge>
                    )}
                    {course.mode && (
                      <Badge className="bg-indigo-100 text-indigo-800 border-indigo-300">
                        <Globe className="h-3 w-3 mr-1" />
                        {course.mode}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-3 line-clamp-2">{course.description || 'No description available.'}</p>
                </div>
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => startEditingCourse(course)} className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Course</DialogTitle>
                        <DialogDescription>
                          Update the course information below.
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-6 pt-4">

                        {/* Section 1: Basic Information */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Basic Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>Course Name *</Label>
                              <Input
                                value={newCourse.name || ''}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, name: e.target.value }))}
                                placeholder="Full Stack Web Development"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Short Name</Label>
                              <Input
                                value={newCourse.shortName || ''}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, shortName: e.target.value }))}
                                placeholder="FSWD"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Provider/University *</Label>
                              <Input
                                value={newCourse.provider || ''}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, provider: e.target.value }))}
                                placeholder="TechEd Institute"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Duration *</Label>
                              <Input
                                value={newCourse.duration || ''}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, duration: e.target.value }))}
                                placeholder="6 months"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Eligibility *</Label>
                              <Input
                                value={newCourse.eligibility || ''}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, eligibility: e.target.value }))}
                                placeholder="12th pass or equivalent"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Fees (Annual) *</Label>
                              <Input
                                type="number"
                                value={newCourse.fees || 0}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, fees: parseInt(e.target.value) || 0 }))}
                                placeholder="25000"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Section 2: Categorization & Details */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Categorization & Details</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label>Level *</Label>
                              <Select value={newCourse.level || 'Beginner'} onValueChange={(value) => setNewCourse(prev => ({ ...prev, level: value }))}>
                                <SelectTrigger className="border-indigo-200 focus:border-indigo-400">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Beginner">Beginner</SelectItem>
                                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                                  <SelectItem value="Advanced">Advanced</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Category *</Label>
                              <Select value={newCourse.category || 'Technology'} onValueChange={(value) => setNewCourse(prev => ({ ...prev, category: value }))}>
                                <SelectTrigger className="border-indigo-200 focus:border-indigo-400">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Technology">Technology</SelectItem>
                                  <SelectItem value="Design">Design</SelectItem>
                                  <SelectItem value="Business">Business</SelectItem>
                                  <SelectItem value="Science">Science</SelectItem>
                                  <SelectItem value="Arts">Arts</SelectItem>
                                  <SelectItem value="Engineering">Engineering</SelectItem>
                                  <SelectItem value="Medical">Medical</SelectItem>
                                  <SelectItem value="Law">Law</SelectItem>
                                  <SelectItem value="Commerce">Commerce</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Mode *</Label>
                              <Select value={newCourse.mode || 'Online'} onValueChange={(value) => setNewCourse(prev => ({ ...prev, mode: value }))}>
                                <SelectTrigger className="border-indigo-200 focus:border-indigo-400">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Online">Online</SelectItem>
                                  <SelectItem value="Offline">Offline</SelectItem>
                                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>

                        {/* Section 3: Ratings & Enrollment */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Ratings & Enrollment</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label>Rating (0-5)</Label>
                              <Input
                                type="number"
                                min="0"
                                max="5"
                                step="0.1"
                                value={newCourse.rating || 0}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, rating: parseFloat(e.target.value) || 0 }))}
                                placeholder="4.5"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Students Enrolled</Label>
                              <Input
                                type="number"
                                value={newCourse.studentsEnrolled || 0}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, studentsEnrolled: parseInt(e.target.value) || 0 }))}
                                placeholder="1000"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Image URL (Optional)</Label>
                              <Input
                                type="url"
                                value={newCourse.image || ''}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, image: e.target.value }))}
                                placeholder="https://example.com/course-image.jpg"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Section 4: Course Links & Stream */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Course Links & Stream</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>Course Link (External URL)</Label>
                              <Input
                                type="url"
                                value={newCourse.courseLink || ''}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, courseLink: e.target.value }))}
                                placeholder="https://example.com/course-page"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                External course provider's enrollment page
                              </p>
                            </div>
                            <div>
                              <Label>Suitable for Streams</Label>
                              <div className="flex flex-wrap gap-3 mt-2 p-3 border rounded-md border-indigo-200">
                                {(['Science', 'Commerce', 'Arts', 'Vocational'] as const).map((streamOption) => {
                                  const streamValue = streamOption.toLowerCase() as Stream;
                                  return (
                                    <div key={streamOption} className="flex items-center space-x-2">
                                      <input
                                        type="checkbox"
                                        id={`edit-stream-${streamOption}`}
                                        checked={Array.isArray(newCourse.stream) && newCourse.stream.includes(streamValue)}
                                        onChange={(e) => {
                                          const currentStream = Array.isArray(newCourse.stream) ? newCourse.stream : [];
                                          if (e.target.checked) {
                                            setNewCourse(prev => ({ ...prev, stream: [...currentStream, streamValue] }));
                                          } else {
                                            setNewCourse(prev => ({ ...prev, stream: currentStream.filter(s => s !== streamValue) }));
                                          }
                                        }}
                                        className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                                      />
                                      <Label htmlFor={`edit-stream-${streamOption}`} className="cursor-pointer text-sm font-normal">
                                        {streamOption}
                                      </Label>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Section 5: Description */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Description</h3>
                          <div>
                            <Label>Course Description *</Label>
                            <Textarea
                              value={newCourse.description || ''}
                              onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Master modern web development with this comprehensive course covering frontend and backend technologies..."
                              rows={4}
                              className="border-indigo-200 focus:border-indigo-400"
                            />
                          </div>
                        </div>

                        {/* Section 6: Academic Details */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Academic Details</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>Subjects (comma separated)</Label>
                              <Textarea
                                value={(newCourse.subjects && Array.isArray(newCourse.subjects)) ? newCourse.subjects.join(', ') : ''}
                                onChange={(e) => setNewCourse(prev => ({
                                  ...prev,
                                  subjects: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                                }))}
                                placeholder="HTML5 & CSS3, JavaScript ES6+, React.js, Node.js"
                                rows={2}
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Skills Gained (comma separated)</Label>
                              <Textarea
                                value={(newCourse.skills && Array.isArray(newCourse.skills)) ? newCourse.skills.join(', ') : ''}
                                onChange={(e) => setNewCourse(prev => ({
                                  ...prev,
                                  skills: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                                }))}
                                placeholder="Frontend Development, Backend Development, Database Management"
                                rows={2}
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Prerequisites (comma separated)</Label>
                              <Textarea
                                value={(newCourse.prerequisites && Array.isArray(newCourse.prerequisites)) ? newCourse.prerequisites.join(', ') : ''}
                                onChange={(e) => setNewCourse(prev => ({
                                  ...prev,
                                  prerequisites: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                                }))}
                                placeholder="Basic computer knowledge, Logical thinking"
                                rows={2}
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>Career Prospects (comma separated)</Label>
                              <Textarea
                                value={(newCourse.careerProspects && Array.isArray(newCourse.careerProspects)) ? newCourse.careerProspects.join(', ') : ''}
                                onChange={(e) => setNewCourse(prev => ({
                                  ...prev,
                                  careerProspects: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                                }))}
                                placeholder="Full Stack Developer, Frontend Developer, Backend Developer"
                                rows={2}
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                            <div>
                              <Label>What's Included in Course (comma separated)</Label>
                              <Textarea
                                value={(newCourse.courseIncludes && Array.isArray(newCourse.courseIncludes)) ? newCourse.courseIncludes.join(', ') : ''}
                                onChange={(e) => setNewCourse(prev => ({
                                  ...prev,
                                  courseIncludes: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                                }))}
                                placeholder="Video lectures, Downloadable resources, Certificate of completion, Mobile & desktop access, Lifetime access"
                                rows={2}
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                List what students will get with this course (e.g., Video lectures, Certificate, etc.)
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Section 7: Syllabus Modules */}
                        <div className="space-y-4 border-2 border-indigo-100 rounded-lg p-4 bg-indigo-50/30">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Syllabus Modules</h3>
                          <div className="grid grid-cols-1 gap-4">
                            <div>
                              <Label>Module Names (comma-separated)</Label>
                              <Textarea
                                value={Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map(module => module.module).join(', ') : ''}
                                onChange={(e) => {
                                  const moduleNames = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                                  const existingModules = Array.isArray(newCourse.syllabus) ? newCourse.syllabus : [];
                                  const updatedModules = moduleNames.map((moduleName, index) => ({
                                    module: moduleName,
                                    topics: existingModules[index]?.topics || [],
                                    duration: existingModules[index]?.duration || ''
                                  }));
                                  setNewCourse(prev => ({ ...prev, syllabus: updatedModules }));
                                }}
                                placeholder="Frontend Fundamentals, Advanced Frontend, Backend Development, Database & Deployment"
                                rows={2}
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>

                            <div>
                              <Label>Module Topics (semicolon-separated for each module)</Label>
                              <Textarea
                                value={Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map(module => module.topics?.join(', ') || '').join('; ') : ''}
                                onChange={(e) => {
                                  const topicsByModule = e.target.value.split(';').map(s => s.trim());
                                  const updatedModules = Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map((module, index) => ({
                                    ...module,
                                    topics: topicsByModule[index] ? topicsByModule[index].split(',').map(t => t.trim()).filter(t => t) : module.topics
                                  })) : [];
                                  setNewCourse(prev => ({ ...prev, syllabus: updatedModules }));
                                }}
                                placeholder="HTML5, CSS3, JavaScript; React Components, Hooks; Node.js, Express; MongoDB, Deployment"
                                rows={3}
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                Separate topics for each module with semicolons (;), and topics within a module with commas (,)
                              </p>
                            </div>

                            <div>
                              <Label>Module Durations (comma-separated, matching order above)</Label>
                              <Input
                                value={Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map(module => module.duration || '').join(', ') : ''}
                                onChange={(e) => {
                                  const durations = e.target.value.split(',').map(s => s.trim());
                                  const updatedModules = Array.isArray(newCourse.syllabus) ? newCourse.syllabus.map((module, index) => ({
                                    ...module,
                                    duration: durations[index] || module.duration
                                  })) : [];
                                  setNewCourse(prev => ({ ...prev, syllabus: updatedModules }));
                                }}
                                placeholder="4 weeks, 6 weeks, 6 weeks, 4 weeks"
                                className="border-indigo-200 focus:border-indigo-400"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Section 8: Options */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-indigo-900 border-b-2 border-indigo-200 pb-2">Options</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id="edit-certification"
                                checked={newCourse.certification || false}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, certification: e.target.checked }))}
                                className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                              />
                              <Label htmlFor="edit-certification" className="cursor-pointer">Certification Available</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id="edit-active"
                                checked={newCourse.isActive || false}
                                onChange={(e) => setNewCourse(prev => ({ ...prev, isActive: e.target.checked }))}
                                className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                              />
                              <Label htmlFor="edit-active" className="cursor-pointer">Active Course</Label>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4 border-t-2 border-indigo-200">
                          <Button variant="outline" onClick={cancelEditingCourse}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={updateCourse} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                            <Save className="h-4 w-4 mr-2" />
                            Update Course
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="destructive" size="sm" onClick={() => deleteCourse(course.id)} className="hover:bg-red-600 transition-all">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {courses.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Courses Found</h3>
              <p className="text-gray-500">Add courses to help students explore their options.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// Career management component
// Career management component with form helper type
type CareerFormData = Omit<Partial<CareerPath>, 'requiredSkills' | 'higherEducation' | 'governmentExams' | 'industryTrends'> & {
  requiredSkills?: string[] | string;
  higherEducation?: string[] | string;
  governmentExams?: string[] | string;
  industryTrends?: string[] | string;
};

function CareerManagement() {
  const [careers, setCareers] = useState<CareerPath[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [newCareer, setNewCareer] = useState<CareerFormData>({
    title: '',
    description: '',
    courseId: '',
    jobRoles: [],
    higherEducation: [],
    governmentExams: [],
    industryTrends: [],
    workLife: '',
    workLocation: '',
    workCulture: '',
    averageSalary: { min: 0, max: 0 },
    growthProspects: '',
    requiredSkills: []
  });

  useEffect(() => {
    fetchCareers();
  }, []);

  const fetchCareers = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'careers'));
      const careersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CareerPath));
      setCareers(careersData);
    } catch (error) {
      console.error('Error fetching careers:', error);
    }
  };

  const addCareer = async () => {
    try {
      // Parse arrays from strings if needed
      const requiredSkills = typeof newCareer.requiredSkills === 'string'
        ? newCareer.requiredSkills.split(',').map(s => s.trim()).filter(s => s)
        : newCareer.requiredSkills || [];

      const higherEducation = typeof newCareer.higherEducation === 'string'
        ? newCareer.higherEducation.split(',').map(s => s.trim()).filter(s => s)
        : newCareer.higherEducation || [];

      const governmentExams = typeof newCareer.governmentExams === 'string'
        ? newCareer.governmentExams.split(',').map(s => s.trim()).filter(s => s)
        : newCareer.governmentExams || [];

      const industryTrends = typeof newCareer.industryTrends === 'string'
        ? newCareer.industryTrends.split(',').map(s => s.trim()).filter(s => s)
        : newCareer.industryTrends || [];

      // Parse job roles if it's a string (JSON)
      let jobRoles = newCareer.jobRoles;
      if (typeof jobRoles === 'string') {
        try {
          jobRoles = JSON.parse(jobRoles);
        } catch {
          jobRoles = [];
        }
      }

      await addDoc(collection(db, 'careers'), {
        ...newCareer,
        requiredSkills,
        higherEducation,
        governmentExams,
        industryTrends,
        jobRoles,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      await fetchCareers();
      setNewCareer({
        title: '',
        description: '',
        courseId: '',
        jobRoles: [],
        higherEducation: [],
        governmentExams: [],
        industryTrends: [],
        workLife: '',
        workLocation: '',
        workCulture: '',
        averageSalary: { min: 0, max: 0 },
        growthProspects: '',
        requiredSkills: []
      });
    } catch (error) {
      console.error('Error adding career:', error);
    }
  };

  const deleteCareer = async (id: string) => {
    if (confirm('Are you sure you want to delete this career path?')) {
      try {
        await deleteDoc(doc(db, 'careers', id));
        await fetchCareers();
      } catch (error) {
        console.error('Error deleting career:', error);
      }
    }
  };

  const startEditingCareer = (career: CareerPath) => {
    setEditing(career.id);
    setNewCareer({ ...career });
  };

  const updateCareer = async () => {
    if (!editing) return;

    try {
      const careerData = {
        ...newCareer,
        updatedAt: new Date()
      };

      await updateDoc(doc(db, 'careers', editing), careerData);
      await fetchCareers();
      setEditing(null);
      setNewCareer({
        title: '',
        description: '',
        courseId: '',
        jobRoles: [],
        higherEducation: [],
        governmentExams: [],
        industryTrends: [],
        workLife: '',
        workLocation: '',
        workCulture: '',
        averageSalary: { min: 0, max: 0 },
        growthProspects: '',
        requiredSkills: []
      });
    } catch (error) {
      console.error('Error updating career:', error);
    }
  };

  const cancelEditingCareer = () => {
    setEditing(null);
    setNewCareer({
      title: '',
      description: '',
      courseId: '',
      jobRoles: [],
      higherEducation: [],
      governmentExams: [],
      industryTrends: [],
      workLife: '',
      workLocation: '',
      workCulture: '',
      averageSalary: { min: 0, max: 0 },
      growthProspects: '',
      requiredSkills: []
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Career Path Management</h2>
        <Badge variant="secondary">{careers.length} career paths</Badge>
      </div>

      {/* Premium Add New Career Form */}
      <Card className="border-2 border-transparent bg-gradient-to-br from-white to-gray-50 hover:border-orange-200 transition-all duration-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b-2 border-orange-100">
          <CardTitle className="flex items-center text-orange-800">
            <div className="p-2 rounded-lg bg-orange-100 mr-3">
              <Plus className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <span className="text-xl">Add New Career Path</span>
              <p className="text-sm font-normal text-gray-600 mt-1">Fill in the details to add a new career path option</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Career Title</Label>
              <Input
                value={newCareer.title || ''}
                onChange={(e) => setNewCareer(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter career title"
              />
            </div>
            <div>
              <Label>Related Course ID</Label>
              <Input
                value={newCareer.courseId || ''}
                onChange={(e) => setNewCareer(prev => ({ ...prev, courseId: e.target.value }))}
                placeholder="Enter related course ID"
              />
            </div>
            <div>
              <Label>Min Salary (₹/annum)</Label>
              <Input
                type="number"
                value={newCareer.averageSalary?.min || 0}
                onChange={(e) => setNewCareer(prev => ({
                  ...prev,
                  averageSalary: { ...prev.averageSalary!, min: parseInt(e.target.value) || 0 }
                }))}
                placeholder="Minimum salary"
              />
            </div>
            <div>
              <Label>Max Salary (₹/annum)</Label>
              <Input
                type="number"
                value={newCareer.averageSalary?.max || 0}
                onChange={(e) => setNewCareer(prev => ({
                  ...prev,
                  averageSalary: { ...prev.averageSalary!, max: parseInt(e.target.value) || 0 }
                }))}
                placeholder="Maximum salary"
              />
            </div>
          </div>

          <div>
            <Label>Career Description</Label>
            <Textarea
              value={newCareer.description || ''}
              onChange={(e) => setNewCareer(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter career description"
              rows={3}
            />
          </div>

          <div>
            <Label>Growth Prospects</Label>
            <Textarea
              value={newCareer.growthProspects || ''}
              onChange={(e) => setNewCareer(prev => ({ ...prev, growthProspects: e.target.value }))}
              placeholder="Describe career growth prospects"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Required Skills (comma separated)</Label>
              <Textarea
                value={Array.isArray(newCareer.requiredSkills) ? newCareer.requiredSkills.join(', ') : (newCareer.requiredSkills || '')}
                onChange={(e) => setNewCareer(prev => ({ ...prev, requiredSkills: e.target.value }))}
                placeholder="Programming, Communication, Leadership"
                rows={2}
              />
            </div>
            <div>
              <Label>Higher Education Options (comma separated)</Label>
              <Textarea
                value={Array.isArray(newCareer.higherEducation) ? newCareer.higherEducation.join(', ') : (newCareer.higherEducation || '')}
                onChange={(e) => setNewCareer(prev => ({ ...prev, higherEducation: e.target.value }))}
                placeholder="M.Tech, MBA, MS"
                rows={2}
              />
            </div>
          </div>

          <div>
            <Label>Government Exams (comma separated)</Label>
            <Textarea
              value={Array.isArray(newCareer.governmentExams) ? newCareer.governmentExams.join(', ') : (newCareer.governmentExams || '')}
              onChange={(e) => setNewCareer(prev => ({ ...prev, governmentExams: e.target.value }))}
              placeholder="UPSC, SSC, Banking Exams"
              rows={2}
            />
          </div>

          <div>
            <Label>Industry Trends (comma separated)</Label>
            <Textarea
              value={Array.isArray(newCareer.industryTrends) ? newCareer.industryTrends.join(', ') : (newCareer.industryTrends || '')}
              onChange={(e) => setNewCareer(prev => ({ ...prev, industryTrends: e.target.value }))}
              placeholder="AI/ML Integration, Cloud Computing, Remote Work"
              rows={2}
            />
          </div>

          <div className="space-y-4 border rounded-lg p-4">
            <h3 className="font-medium text-sm">Job Roles</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label>Job Titles (comma-separated)</Label>
                <Textarea
                  value={newCareer.jobRoles?.map(role => role.title).join(', ') || ''}
                  onChange={(e) => {
                    const titles = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                    const existingRoles = newCareer.jobRoles || [];
                    const updatedRoles = titles.map((title, index) => ({
                      title,
                      description: existingRoles[index]?.description || '',
                      salaryRange: existingRoles[index]?.salaryRange || { min: 0, max: 0 },
                      companies: existingRoles[index]?.companies || [],
                      requirements: existingRoles[index]?.requirements || []
                    }));
                    setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                  }}
                  placeholder="Software Engineer, Data Analyst, Product Manager"
                  rows={2}
                />
              </div>

              <div>
                <Label>Job Descriptions (one per line, matching order above)</Label>
                <Textarea
                  value={newCareer.jobRoles?.map(role => role.description).join('\n') || ''}
                  onChange={(e) => {
                    const descriptions = e.target.value.split('\n');
                    const updatedRoles = (newCareer.jobRoles || []).map((role, index) => ({
                      ...role,
                      description: descriptions[index] || role.description
                    }));
                    setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                  }}
                  placeholder="Develop and maintain software applications&#10;Analyze data to derive business insights&#10;Manage product development lifecycle"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Companies (semicolon-separated for each role)</Label>
                  <Textarea
                    value={newCareer.jobRoles?.map(role => role.companies.join(', ')).join('; ') || ''}
                    onChange={(e) => {
                      const companiesByRole = e.target.value.split(';').map(s => s.trim());
                      const updatedRoles = (newCareer.jobRoles || []).map((role, index) => ({
                        ...role,
                        companies: companiesByRole[index] ? companiesByRole[index].split(',').map(c => c.trim()).filter(c => c) : role.companies
                      }));
                      setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                    }}
                    placeholder="Google, Microsoft; Amazon, Netflix; Apple, Meta"
                    rows={2}
                  />
                </div>

                <div>
                  <Label>Requirements (semicolon-separated for each role)</Label>
                  <Textarea
                    value={newCareer.jobRoles?.map(role => role.requirements.join(', ')).join('; ') || ''}
                    onChange={(e) => {
                      const requirementsByRole = e.target.value.split(';').map(s => s.trim());
                      const updatedRoles = (newCareer.jobRoles || []).map((role, index) => ({
                        ...role,
                        requirements: requirementsByRole[index] ? requirementsByRole[index].split(',').map(r => r.trim()).filter(r => r) : role.requirements
                      }));
                      setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                    }}
                    placeholder="Programming, Problem Solving; SQL, Statistics; Leadership, Strategy"
                    rows={2}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Work-Life Balance</Label>
              <Input
                value={newCareer.workLife || ''}
                onChange={(e) => setNewCareer(prev => ({ ...prev, workLife: e.target.value }))}
                placeholder="Good work-life balance"
              />
            </div>
            <div>
              <Label>Work Location</Label>
              <Input
                value={newCareer.workLocation || ''}
                onChange={(e) => setNewCareer(prev => ({ ...prev, workLocation: e.target.value }))}
                placeholder="Major tech hubs"
              />
            </div>
            <div>
              <Label>Work Culture</Label>
              <Input
                value={newCareer.workCulture || ''}
                onChange={(e) => setNewCareer(prev => ({ ...prev, workCulture: e.target.value }))}
                placeholder="Collaborative environment"
              />
            </div>
          </div>

          <Button
            onClick={addCareer}
            disabled={!newCareer.title || !newCareer.description}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Career Path
          </Button>
        </CardContent>
      </Card>

      {/* Premium Careers List */}
      <div className="space-y-4">
        {careers.map(career => (
          <Card key={career.id} className="overflow-hidden border-2 border-gray-200 hover:border-orange-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-500"></div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-orange-50">
                      <Briefcase className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{career.title || 'Unnamed Career'}</h3>
                      <p className="text-sm text-gray-600">Career Path</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-3 gap-2 flex-wrap">
                    {career.averageSalary && (
                      <Badge className="bg-orange-100 text-orange-800 border-orange-300">
                        <IndianRupee className="h-3 w-3 mr-1" />
                        ₹{career.averageSalary.min?.toLocaleString()} - ₹{career.averageSalary.max?.toLocaleString()}
                      </Badge>
                    )}
                    {career.requiredSkills && career.requiredSkills.length > 0 && (
                      <Badge className="bg-orange-100 text-orange-800 border-orange-300">
                        <List className="h-3 w-3 mr-1" />
                        {career.requiredSkills.length} skills
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-3 line-clamp-2">{career.description || 'No description available.'}</p>
                </div>
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => startEditingCareer(career)} className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Career Path</DialogTitle>
                        <DialogDescription>
                          Update the career path information below.
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-career-title">Career Title</Label>
                            <Input
                              id="edit-career-title"
                              value={newCareer.title || ''}
                              onChange={(e) => setNewCareer(prev => ({ ...prev, title: e.target.value }))}
                              placeholder="Enter career title"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-course-id">Course ID</Label>
                            <Input
                              id="edit-course-id"
                              value={newCareer.courseId || ''}
                              onChange={(e) => setNewCareer(prev => ({ ...prev, courseId: e.target.value }))}
                              placeholder="Related course ID"
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="edit-career-description">Description</Label>
                          <Textarea
                            id="edit-career-description"
                            value={newCareer.description || ''}
                            onChange={(e) => setNewCareer(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Enter career description"
                            rows={3}
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="edit-work-life">Work-Life Balance</Label>
                            <Input
                              id="edit-work-life"
                              value={newCareer.workLife || ''}
                              onChange={(e) => setNewCareer(prev => ({ ...prev, workLife: e.target.value }))}
                              placeholder="Good work-life balance"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-work-location">Work Location</Label>
                            <Input
                              id="edit-work-location"
                              value={newCareer.workLocation || ''}
                              onChange={(e) => setNewCareer(prev => ({ ...prev, workLocation: e.target.value }))}
                              placeholder="Office/Remote/Hybrid"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-work-culture">Work Culture</Label>
                            <Input
                              id="edit-work-culture"
                              value={newCareer.workCulture || ''}
                              onChange={(e) => setNewCareer(prev => ({ ...prev, workCulture: e.target.value }))}
                              placeholder="Collaborative, Fast-paced"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-min-salary">Min Salary (₹)</Label>
                            <Input
                              id="edit-min-salary"
                              type="number"
                              value={newCareer.averageSalary?.min || 0}
                              onChange={(e) => setNewCareer(prev => ({
                                ...prev,
                                averageSalary: {
                                  min: parseInt(e.target.value) || 0,
                                  max: prev.averageSalary?.max || 0
                                }
                              }))}
                              placeholder="300000"
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-max-salary">Max Salary (₹)</Label>
                            <Input
                              id="edit-max-salary"
                              type="number"
                              value={newCareer.averageSalary?.max || 0}
                              onChange={(e) => setNewCareer(prev => ({
                                ...prev,
                                averageSalary: {
                                  min: prev.averageSalary?.min || 0,
                                  max: parseInt(e.target.value) || 0
                                }
                              }))}
                              placeholder="1000000"
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="edit-required-skills">Required Skills (comma-separated)</Label>
                          <Textarea
                            id="edit-required-skills"
                            value={(newCareer.requiredSkills && Array.isArray(newCareer.requiredSkills)) ? newCareer.requiredSkills.join(', ') : ''}
                            onChange={(e) => setNewCareer(prev => ({
                              ...prev,
                              requiredSkills: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                            }))}
                            placeholder="Programming, Problem Solving, Communication"
                            rows={2}
                          />
                        </div>

                        <div>
                          <Label htmlFor="edit-growth-prospects">Growth Prospects</Label>
                          <Textarea
                            id="edit-growth-prospects"
                            value={newCareer.growthProspects || ''}
                            onChange={(e) => setNewCareer(prev => ({ ...prev, growthProspects: e.target.value }))}
                            placeholder="Describe career growth opportunities"
                            rows={2}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-higher-education">Higher Education Options (comma-separated)</Label>
                            <Textarea
                              id="edit-higher-education"
                              value={(newCareer.higherEducation && Array.isArray(newCareer.higherEducation)) ? newCareer.higherEducation.join(', ') : ''}
                              onChange={(e) => setNewCareer(prev => ({
                                ...prev,
                                higherEducation: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                              }))}
                              placeholder="M.Tech, MBA, PhD"
                              rows={2}
                            />
                          </div>

                          <div>
                            <Label htmlFor="edit-government-exams">Government Exams (comma-separated)</Label>
                            <Textarea
                              id="edit-government-exams"
                              value={(newCareer.governmentExams && Array.isArray(newCareer.governmentExams)) ? newCareer.governmentExams.join(', ') : ''}
                              onChange={(e) => setNewCareer(prev => ({
                                ...prev,
                                governmentExams: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                              }))}
                              placeholder="GATE, UPSC, SSC"
                              rows={2}
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="edit-industry-trends">Industry Trends (comma-separated)</Label>
                          <Textarea
                            id="edit-industry-trends"
                            value={(newCareer.industryTrends && Array.isArray(newCareer.industryTrends)) ? newCareer.industryTrends.join(', ') : ''}
                            onChange={(e) => setNewCareer(prev => ({
                              ...prev,
                              industryTrends: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                            }))}
                            placeholder="AI/ML, Cloud Computing, Remote Work"
                            rows={2}
                          />
                        </div>

                        <div className="space-y-4 border rounded-lg p-4">
                          <h3 className="font-medium text-sm">Job Roles</h3>
                          <div className="grid grid-cols-1 gap-4">
                            <div>
                              <Label htmlFor="edit-job-titles">Job Titles (comma-separated)</Label>
                              <Textarea
                                id="edit-job-titles"
                                value={newCareer.jobRoles?.map(role => role.title).join(', ') || ''}
                                onChange={(e) => {
                                  const titles = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                                  const existingRoles = newCareer.jobRoles || [];
                                  const updatedRoles = titles.map((title, index) => ({
                                    title,
                                    description: existingRoles[index]?.description || '',
                                    salaryRange: existingRoles[index]?.salaryRange || { min: 0, max: 0 },
                                    companies: existingRoles[index]?.companies || [],
                                    requirements: existingRoles[index]?.requirements || []
                                  }));
                                  setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                                }}
                                placeholder="Software Engineer, Data Analyst, Product Manager"
                                rows={2}
                              />
                            </div>

                            <div>
                              <Label htmlFor="edit-job-descriptions">Job Descriptions (one per line, matching order above)</Label>
                              <Textarea
                                id="edit-job-descriptions"
                                value={newCareer.jobRoles?.map(role => role.description).join('\n') || ''}
                                onChange={(e) => {
                                  const descriptions = e.target.value.split('\n');
                                  const updatedRoles = (newCareer.jobRoles || []).map((role, index) => ({
                                    ...role,
                                    description: descriptions[index] || role.description
                                  }));
                                  setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                                }}
                                placeholder="Develop and maintain software applications&#10;Analyze data to derive business insights&#10;Manage product development lifecycle"
                                rows={3}
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="edit-job-companies">Companies (semicolon-separated for each role)</Label>
                                <Textarea
                                  id="edit-job-companies"
                                  value={newCareer.jobRoles?.map(role => role.companies.join(', ')).join('; ') || ''}
                                  onChange={(e) => {
                                    const companiesByRole = e.target.value.split(';').map(s => s.trim());
                                    const updatedRoles = (newCareer.jobRoles || []).map((role, index) => ({
                                      ...role,
                                      companies: companiesByRole[index] ? companiesByRole[index].split(',').map(c => c.trim()).filter(c => c) : role.companies
                                    }));
                                    setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                                  }}
                                  placeholder="Google, Microsoft; Amazon, Netflix; Apple, Meta"
                                  rows={2}
                                />
                              </div>

                              <div>
                                <Label htmlFor="edit-job-requirements">Requirements (semicolon-separated for each role)</Label>
                                <Textarea
                                  id="edit-job-requirements"
                                  value={newCareer.jobRoles?.map(role => role.requirements.join(', ')).join('; ') || ''}
                                  onChange={(e) => {
                                    const requirementsByRole = e.target.value.split(';').map(s => s.trim());
                                    const updatedRoles = (newCareer.jobRoles || []).map((role, index) => ({
                                      ...role,
                                      requirements: requirementsByRole[index] ? requirementsByRole[index].split(',').map(r => r.trim()).filter(r => r) : role.requirements
                                    }));
                                    setNewCareer(prev => ({ ...prev, jobRoles: updatedRoles }));
                                  }}
                                  placeholder="Programming, Problem Solving; SQL, Statistics; Leadership, Strategy"
                                  rows={2}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4">
                          <Button variant="outline" onClick={cancelEditingCareer}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={updateCareer}>
                            <Save className="h-4 w-4 mr-2" />
                            Update Career
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="destructive" size="sm" onClick={() => deleteCareer(career.id)} className="hover:bg-red-600 transition-all">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {careers.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Career Paths Found</h3>
              <p className="text-gray-500">Add career paths to help students understand their options.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// User management component
function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editUser, setEditUser] = useState<Partial<User>>({});

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'users'));
      const usersData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          uid: doc.id,
          email: data.email || '',
          displayName: data.displayName || '',
          photoURL: data.photoURL || '',
          age: data.age,
          gender: data.gender,
          academicInterests: data.academicInterests || [],
          location: data.location || '',
          class: data.class,
          quizResults: data.quizResults,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          ...data
        } as User;
      });
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const startEditingUser = (user: User) => {
    setEditing(user.uid);
    setEditUser({ ...user });
  };

  const updateUser = async () => {
    if (!editing) return;

    try {
      const userData = {
        ...editUser,
        updatedAt: new Date()
      };

      await updateDoc(doc(db, 'users', editing), userData);
      await fetchUsers();
      setEditing(null);
      setEditUser({});
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const cancelEditingUser = () => {
    setEditing(null);
    setEditUser({});
  };

  const deleteUser = async (uid: string) => {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'users', uid));
        await fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">User Management</h2>
        <Badge variant="secondary">{users.length} users</Badge>
      </div>

      {/* Premium Users List */}
      <div className="space-y-4">
        {users.map(user => (
          <Card key={user.uid} className="overflow-hidden border-2 border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-blue-50 flex-shrink-0">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{user.displayName || 'Unnamed User'}</h3>
                      <p className="text-xs sm:text-sm text-gray-600 truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center mt-3 gap-2 flex-wrap">
                    {user.class && (
                      <Badge className="bg-blue-100 text-blue-800 border-blue-300 text-xs">
                        <GraduationCap className="h-3 w-3 mr-1" />
                        Class {user.class}
                      </Badge>
                    )}
                    {user.location && (
                      <Badge className="bg-blue-100 text-blue-800 border-blue-300 text-xs">
                        {user.location}
                      </Badge>
                    )}
                    {user.academicInterests && user.academicInterests.length > 0 && (
                      <Badge className="bg-blue-100 text-blue-800 border-blue-300 text-xs">
                        <List className="h-3 w-3 mr-1" />
                        {user.academicInterests.length} interests
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0 self-start sm:self-auto">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => startEditingUser(user)} className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all text-xs sm:text-sm">
                        <Edit className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                        <span className="hidden sm:inline">Edit</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Edit User</DialogTitle>
                        <DialogDescription>
                          Update user information and profile details
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Label htmlFor="edit-name">Display Name</Label>
                          <Input
                            id="edit-name"
                            value={editUser.displayName || ''}
                            onChange={(e) => setEditUser(prev => ({ ...prev, displayName: e.target.value }))}
                            placeholder="Enter display name"
                          />
                        </div>

                        <div>
                          <Label htmlFor="edit-email">Email (Read Only)</Label>
                          <Input
                            id="edit-email"
                            value={editUser.email || ''}
                            readOnly
                            className="bg-gray-50"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Email cannot be changed from admin panel
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="edit-class">Class</Label>
                            <Select
                              value={editUser.class || ''}
                              onValueChange={(value) => setEditUser(prev => ({ ...prev, class: value as any }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select class" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="10">10th</SelectItem>
                                <SelectItem value="12">12th</SelectItem>
                                <SelectItem value="Graduation">Graduation</SelectItem>
                                <SelectItem value="Post-Graduation">Post-Graduation</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="edit-gender">Gender</Label>
                            <Select
                              value={editUser.gender || ''}
                              onValueChange={(value) => setEditUser(prev => ({ ...prev, gender: value as 'male' | 'female' | 'other' }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select gender" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="male">Male</SelectItem>
                                <SelectItem value="female">Female</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                                <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="edit-age">Age</Label>
                          <Input
                            id="edit-age"
                            type="number"
                            value={editUser.age || ''}
                            onChange={(e) => setEditUser(prev => ({ ...prev, age: parseInt(e.target.value) || undefined }))}
                            placeholder="Enter age"
                          />
                        </div>

                        <div>
                          <Label htmlFor="edit-location">Location</Label>
                          <Input
                            id="edit-location"
                            value={editUser.location || ''}
                            onChange={(e) => setEditUser(prev => ({ ...prev, location: e.target.value }))}
                            placeholder="Enter location"
                          />
                        </div>

                        <div>
                          <Label htmlFor="edit-interests">Academic Interests (comma-separated)</Label>
                          <Textarea
                            id="edit-interests"
                            value={(editUser.academicInterests && Array.isArray(editUser.academicInterests)) ? editUser.academicInterests.join(', ') : ''}
                            onChange={(e) => setEditUser(prev => ({
                              ...prev,
                              academicInterests: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                            }))}
                            placeholder="Science, Technology, Arts"
                            rows={2}
                          />
                        </div>

                        <div>
                          <Label htmlFor="edit-photo-url">Photo URL (Optional)</Label>
                          <Input
                            id="edit-photo-url"
                            value={editUser.photoURL || ''}
                            onChange={(e) => setEditUser(prev => ({ ...prev, photoURL: e.target.value }))}
                            placeholder="https://example.com/photo.jpg"
                          />
                        </div>

                        <div>
                          <Label htmlFor="edit-quiz-results">Quiz Results (JSON format - Read Only)</Label>
                          <Textarea
                            id="edit-quiz-results"
                            value={editUser.quizResults ? JSON.stringify(editUser.quizResults, null, 2) : 'No quiz results'}
                            readOnly
                            rows={3}
                            className="bg-gray-50"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Quiz results are read-only and managed by the quiz system
                          </p>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4">
                          <Button variant="outline" onClick={cancelEditingUser}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={updateUser}>
                            <Save className="h-4 w-4 mr-2" />
                            Update User
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="destructive" size="sm" onClick={() => deleteUser(user.uid)} className="hover:bg-red-600 transition-all text-xs sm:text-sm">
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1" />
                    <span className="hidden sm:inline">Delete</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {
          users.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Users Found</h3>
                <p className="text-gray-500">Users will appear here once they register.</p>
              </CardContent>
            </Card>
          )
        }
      </div >
    </div >
  );
}

// Resource management component
// Resource management component with form helper type
type ResourceFormData = Omit<Partial<Resource>, 'subjects'> & {
  subjects?: string[] | string;
};

function ResourceManagement() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [newResource, setNewResource] = useState<ResourceFormData>({
    title: '',
    description: '',
    type: 'website',
    url: '',
    category: '',
    subjects: [],
    isVerified: false
  });

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const resourcesSnapshot = await getDocs(collection(db, 'resources'));
      const resourcesData = resourcesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Resource));
      setResources(resourcesData);
    } catch (error) {
      console.error('Error fetching resources:', error);
    }
  };

  const addResource = async () => {
    try {
      if (!newResource.title || !newResource.url) {
        alert('Please fill in required fields (title and URL)');
        return;
      }

      const resourceData = {
        ...newResource,
        subjects: Array.isArray(newResource.subjects) ? newResource.subjects :
          typeof newResource.subjects === 'string' ?
            newResource.subjects.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0) : [],
        createdAt: new Date(),
        isVerified: newResource.isVerified || false
      };

      await addDoc(collection(db, 'resources'), resourceData);

      setNewResource({
        title: '',
        description: '',
        type: 'website',
        url: '',
        category: '',
        subjects: [],
        isVerified: false
      });

      fetchResources();
      alert('Resource added successfully!');
    } catch (error) {
      console.error('Error adding resource:', error);
      alert('Error adding resource. Please try again.');
    }
  };

  const updateResource = async (id: string) => {
    try {
      const resource = resources.find(r => r.id === id);
      if (!resource) return;

      const updatedData = {
        ...resource,
        subjects: Array.isArray(resource.subjects) ? resource.subjects : []
      };

      await updateDoc(doc(db, 'resources', id), updatedData);
      setEditing(null);
      fetchResources();
      alert('Resource updated successfully!');
    } catch (error) {
      console.error('Error updating resource:', error);
      alert('Error updating resource. Please try again.');
    }
  };

  const deleteResource = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await deleteDoc(doc(db, 'resources', id));
        fetchResources();
        alert('Resource deleted successfully!');
      } catch (error) {
        console.error('Error deleting resource:', error);
        alert('Error deleting resource. Please try again.');
      }
    }
  };

  const handleResourceChange = (id: string, field: keyof Resource, value: any) => {
    setResources(prev => prev.map(resource =>
      resource.id === id ? { ...resource, [field]: value } : resource
    ));
  };

  const resourceTypes = ['ebook', 'video', 'course', 'website'];
  const categories = ['Academic', 'Skill Development', 'Career Guidance', 'Test Preparation', 'General Knowledge'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Resource Management</h3>
        <p className="text-sm text-gray-600">{resources.length} resources</p>
      </div>

      {/* Premium Add New Resource Form */}
      <Card className="border-2 border-transparent bg-gradient-to-br from-white to-gray-50 hover:border-purple-200 transition-all duration-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b-2 border-purple-100">
          <CardTitle className="flex items-center text-purple-800">
            <div className="p-2 rounded-lg bg-purple-100 mr-3">
              <Plus className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <span className="text-xl">Add New Resource</span>
              <p className="text-sm font-normal text-gray-600 mt-1">Fill in the details to add a new educational resource</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="resource-title">Title *</Label>
              <Input
                id="resource-title"
                value={newResource.title || ''}
                onChange={(e) => setNewResource(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter resource title"
              />
            </div>

            <div>
              <Label htmlFor="resource-url">URL *</Label>
              <Input
                id="resource-url"
                value={newResource.url || ''}
                onChange={(e) => setNewResource(prev => ({ ...prev, url: e.target.value }))}
                placeholder="https://example.com"
              />
            </div>

            <div>
              <Label htmlFor="resource-type">Type</Label>
              <Select
                value={newResource.type || 'website'}
                onValueChange={(value) => setNewResource(prev => ({ ...prev, type: value as Resource['type'] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {resourceTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="resource-category">Category</Label>
              <Select
                value={newResource.category || undefined}
                onValueChange={(value) => setNewResource(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="resource-description">Description</Label>
            <Textarea
              id="resource-description"
              value={newResource.description || ''}
              onChange={(e) => setNewResource(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter resource description"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="resource-subjects">Subjects (comma-separated)</Label>
            <Input
              id="resource-subjects"
              value={Array.isArray(newResource.subjects) ? newResource.subjects.join(', ') : ''}
              onChange={(e) => setNewResource(prev => ({
                ...prev,
                subjects: e.target.value.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
              }))}
              placeholder="Mathematics, Physics, Chemistry"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="resource-verified"
              checked={newResource.isVerified || false}
              onChange={(e) => setNewResource(prev => ({ ...prev, isVerified: e.target.checked }))}
              className="rounded"
            />
            <Label htmlFor="resource-verified">Mark as verified</Label>
          </div>

          <Button onClick={addResource} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Resource
          </Button>
        </CardContent>
      </Card>

      {/* Premium Resources List */}
      <div className="space-y-4">
        {resources.map((resource) => (
          <Card key={resource.id} className="overflow-hidden border-2 border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all duration-300">
            <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
            <CardContent className="p-6">
              {editing === resource.id ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Title</Label>
                      <Input
                        value={resource.title}
                        onChange={(e) => handleResourceChange(resource.id, 'title', e.target.value)}
                      />
                    </div>

                    <div>
                      <Label>URL</Label>
                      <Input
                        value={resource.url}
                        onChange={(e) => handleResourceChange(resource.id, 'url', e.target.value)}
                      />
                    </div>

                    <div>
                      <Label>Type</Label>
                      <Select
                        value={resource.type}
                        onValueChange={(value) => handleResourceChange(resource.id, 'type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {resourceTypes.map(type => (
                            <SelectItem key={type} value={type}>
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Category</Label>
                      <Select
                        value={resource.category || undefined}
                        onValueChange={(value) => handleResourceChange(resource.id, 'category', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(category => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={resource.description}
                      onChange={(e) => handleResourceChange(resource.id, 'description', e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Subjects</Label>
                    <Input
                      value={resource.subjects.join(', ')}
                      onChange={(e) => handleResourceChange(resource.id, 'subjects',
                        e.target.value.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
                      )}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={resource.isVerified}
                      onChange={(e) => handleResourceChange(resource.id, 'isVerified', e.target.checked)}
                      className="rounded"
                    />
                    <Label>Verified</Label>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={() => updateResource(resource.id)} size="sm">
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                    <Button onClick={() => setEditing(null)} variant="outline" size="sm">
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-lg font-semibold">{resource.title}</h4>
                      <Badge variant={resource.isVerified ? 'default' : 'secondary'}>
                        {resource.isVerified ? 'Verified' : 'Unverified'}
                      </Badge>
                      <Badge variant="outline">
                        {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
                      </Badge>
                    </div>

                    <p className="text-gray-600 text-sm mb-2">{resource.description}</p>

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Category: {resource.category}</span>
                      <span>URL: <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        {resource.url.substring(0, 50)}...
                      </a></span>
                    </div>

                    {resource.subjects.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {resource.subjects.map(subject => (
                          <Badge key={subject} variant="secondary" className="text-xs">
                            {subject}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button
                      onClick={() => setEditing(resource.id)}
                      variant="outline"
                      size="sm"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => deleteResource(resource.id)} className="hover:bg-red-600 transition-all">
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Statistics hook
function useAdminStats() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalColleges: 0,
    totalCourses: 0,
    totalCareers: 0,
    totalScholarships: 0,
    activeScholarships: 0,
    quizCompletions: 0,
    lastUpdated: new Date()
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log('Fetching admin stats...');

        // Fetch users count
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const totalUsers = usersSnapshot.size;

        // Fetch colleges count
        const collegesSnapshot = await getDocs(collection(db, 'colleges'));
        const totalColleges = collegesSnapshot.size;

        // Fetch courses count
        const coursesSnapshot = await getDocs(collection(db, 'courses'));
        const totalCourses = coursesSnapshot.size;

        // Fetch careers count
        const careersSnapshot = await getDocs(collection(db, 'careers'));
        const totalCareers = careersSnapshot.size;

        // Fetch total scholarships count (both active and inactive)
        const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
        const totalScholarships = scholarshipsSnapshot.size;

        // Count active scholarships (with future deadlines and isActive = true)
        const currentDate = new Date();
        const activeScholarships = scholarshipsSnapshot.docs.filter(doc => {
          const scholarship = doc.data();
          // Check if scholarship is marked as active
          if (!scholarship.isActive) return false;

          // Check if deadline is in the future
          if (scholarship.applicationDeadline) {
            try {
              const deadline = scholarship.applicationDeadline.toDate ?
                scholarship.applicationDeadline.toDate() :
                new Date(scholarship.applicationDeadline);
              return !isNaN(deadline.getTime()) && deadline > currentDate;
            } catch {
              return false;
            }
          }
          return true; // If no deadline, consider it active if isActive is true
        }).length;

        // Fetch quiz completions from multiple possible collections
        let quizCompletions = 0;
        try {
          // Try 'quizResults' collection first
          const quizResultsSnapshot = await getDocs(collection(db, 'quizResults'));
          quizCompletions = quizResultsSnapshot.size;

          // If no results in 'quizResults', try 'quiz_results'
          if (quizCompletions === 0) {
            const altQuizResultsSnapshot = await getDocs(collection(db, 'quiz_results'));
            quizCompletions = altQuizResultsSnapshot.size;
          }

          // If still no results, try counting from users' quiz data
          if (quizCompletions === 0) {
            const usersWithQuizResults = usersSnapshot.docs.filter(doc => {
              const userData = doc.data();
              return userData.quizResults && Object.keys(userData.quizResults).length > 0;
            });
            quizCompletions = usersWithQuizResults.reduce((total, userDoc) => {
              const userData = userDoc.data();
              return total + Object.keys(userData.quizResults || {}).length;
            }, 0);
          }
        } catch (error) {
          console.error('Error fetching quiz completions:', error);
          quizCompletions = 0;
        }

        setStats({
          totalUsers,
          totalColleges,
          totalCourses,
          totalCareers,
          totalScholarships,
          activeScholarships,
          quizCompletions,
          lastUpdated: new Date()
        });

        console.log('Stats updated:', {
          totalUsers,
          totalColleges,
          totalCourses,
          totalCareers,
          totalScholarships,
          activeScholarships,
          quizCompletions
        });
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      }
    };

    // Initial fetch
    fetchStats();

    // Set up interval to refresh stats every 30 seconds
    const interval = setInterval(fetchStats, 30000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);

  return stats;
}

// Main admin panel
export default function AdminPanel() {
  const { user, isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const stats = useAdminStats();

  // Show loading while auth is being determined
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If user exists but is not admin, show access denied
  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Shield className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">You don't have admin privileges.</p>
          <Button onClick={() => window.location.href = '/dashboard'}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // If no user or not admin, show login
  if (!user || !isAdmin) {
    return <AdminLogin />;
  }

  return (
    <AdminRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-50">
        <Navbar />

        {/* Hero Section with Gradient */}
        <div className="bg-gradient-to-br from-slate-700 via-gray-800 to-blue-900 text-white py-12 sm:py-16 mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <Shield className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 opacity-90" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
                Admin Dashboard
              </h1>
              <p className="text-lg sm:text-xl text-slate-200 max-w-2xl mx-auto">
                Manage colleges, courses, scholarships, and platform content
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">

          {/* Enhanced Tabs with Premium Styling */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="w-full overflow-x-auto -mt-16 relative z-10">
              <TabsList className="grid w-full grid-cols-3 md:grid-cols-7 gap-2 h-14 p-2 min-w-max bg-gradient-to-r from-slate-200 via-blue-100 to-indigo-100 rounded-xl shadow-lg w-full h-full">
                <TabsTrigger value="overview" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span className="hidden sm:inline">Overview</span>
                  <span className="sm:hidden">Stats</span>
                </TabsTrigger>
                <TabsTrigger value="colleges" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <Building2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span>Colleges</span>
                </TabsTrigger>
                <TabsTrigger value="courses" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span>Courses</span>
                </TabsTrigger>
                <TabsTrigger value="careers" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <Briefcase className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span>Careers</span>
                </TabsTrigger>
                <TabsTrigger value="scholarships" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <Trophy className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span className="hidden sm:inline">Scholarships</span>
                  <span className="sm:hidden">Awards</span>
                </TabsTrigger>
                <TabsTrigger value="resources" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <Database className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span>Resources</span>
                </TabsTrigger>
                <TabsTrigger value="categories" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <Tag className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span>Categories</span>
                </TabsTrigger>
                <TabsTrigger value="users" className="flex items-center justify-center text-xs sm:text-sm px-3 sm:px-4 py-3 h-auto whitespace-nowrap data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-slate-800 data-[state=active]:scale-105 font-semibold transition-all duration-200 rounded-lg">
                  <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span>Users</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="overview">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 space-y-2 sm:space-y-0">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Platform Statistics</h3>
                  <p className="text-xs text-gray-500">
                    Last updated: {stats.lastUpdated.toLocaleTimeString()} • Auto-refreshes every 30s
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.reload()}
                  className="flex items-center self-start sm:self-center"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Refresh Now
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all">
                    <CardContent className="p-4 sm:p-6 text-center">
                      <Users className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-2" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Total Users</p>
                    </CardContent>
                  </Card>
                </motion.div>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all">
                    <CardContent className="p-4 sm:p-6 text-center">
                      <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalColleges.toLocaleString()}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Total Colleges</p>
                    </CardContent>
                  </Card>
                </motion.div>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 hover:border-indigo-400 hover:shadow-xl transition-all">
                    <CardContent className="p-4 sm:p-6 text-center">
                      <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600 mx-auto mb-2" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalCourses.toLocaleString()}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Total Courses</p>
                    </CardContent>
                  </Card>
                </motion.div>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 hover:border-orange-400 hover:shadow-xl transition-all">
                    <CardContent className="p-4 sm:p-6 text-center">
                      <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600 mx-auto mb-2" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalCareers.toLocaleString()}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Career Paths</p>
                    </CardContent>
                  </Card>
                </motion.div>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 hover:border-yellow-400 hover:shadow-xl transition-all">
                    <CardContent className="p-4 sm:p-6 text-center">
                      <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600 mx-auto mb-2" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalScholarships.toLocaleString()}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Scholarships</p>
                    </CardContent>
                  </Card>
                </motion.div>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 hover:border-purple-400 hover:shadow-xl transition-all">
                    <CardContent className="p-4 sm:p-6 text-center">
                      <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-2" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{stats.quizCompletions.toLocaleString()}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Quiz Completions</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </TabsContent>

            <TabsContent value="colleges">
              <CollegeManagement />
            </TabsContent>

            <TabsContent value="courses">
              <CourseManagement />
            </TabsContent>

            <TabsContent value="careers">
              <CareerManagement />
            </TabsContent>

            <TabsContent value="scholarships">
              <ScholarshipManagement />
            </TabsContent>

            <TabsContent value="resources">
              <ResourceManagement />
            </TabsContent>

            <TabsContent value="categories">
              <CategoryManagement />
            </TabsContent>

            <TabsContent value="users">
              <UserManagement />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AdminRoute>
  );
}
