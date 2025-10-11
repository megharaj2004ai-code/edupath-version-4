# SYSTEM DESIGN DOCUMENT
## EduPath Pro - AI-Powered Educational Pathways Platform

---

### DOCUMENT INFORMATION

**Project Name:** EduPath Pro  
**Document Title:** System Design Document  
**Version:** 1.0  
**Date:** October 2025  
**Author:** [Your Name]  
**Status:** Final  

---

## TABLE OF CONTENTS

1. [Introduction](#1-introduction)
2. [System Architecture](#2-system-architecture)
3. [Database Design](#3-database-design)
4. [User Interface Design](#4-user-interface-design)
5. [AI/ML System Design](#5-aiml-system-design)
6. [Security Design](#6-security-design)
7. [Performance Design](#7-performance-design)
8. [Deployment Architecture](#8-deployment-architecture)

---

## 1. INTRODUCTION

### 1.1 Purpose
This System Design Document provides detailed technical specifications for the EduPath Pro platform architecture, including system components, data models, user interfaces, and technical implementation strategies.

### 1.2 Scope
The document covers the complete system design including:
- High-level system architecture
- Database schema and data models
- User interface design principles
- AI/ML algorithm implementation
- Security and performance considerations
- Deployment and infrastructure design

### 1.3 Design Principles
- **Modularity:** Component-based architecture for maintainability
- **Scalability:** Design for growing user base and data volume
- **Performance:** Optimized for speed and responsiveness
- **Security:** Security-first approach with multiple layers of protection
- **Usability:** User-centered design for optimal experience

---

## 2. SYSTEM ARCHITECTURE

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────┤
│  Web Browser (Chrome, Firefox, Safari, Edge)               │
│  - React Components                                         │
│  - TypeScript                                              │
│  - Tailwind CSS                                            │
│  - Client-side Routing                                     │
└─────────────────────────────────────────────────────────────┘
                               │
                         HTTPS/REST API
                               │
┌─────────────────────────────────────────────────────────────┐
│                 APPLICATION LAYER                           │
├─────────────────────────────────────────────────────────────┤
│  Next.js 15 Framework                                      │
│  - Server-Side Rendering (SSR)                            │
│  - API Routes                                              │
│  - Authentication Middleware                               │
│  - AI Recommendation Engine                                │
└─────────────────────────────────────────────────────────────┘
                               │
                         Firebase SDK
                               │
┌─────────────────────────────────────────────────────────────┐
│                   SERVICE LAYER                             │
├─────────────────────────────────────────────────────────────┤
│  Firebase Services                                          │
│  - Firestore Database                                      │
│  - Authentication Service                                  │
│  - Hosting Service                                         │
│  - Cloud Functions (Future)                               │
└─────────────────────────────────────────────────────────────┘
                               │
                         External APIs
                               │
┌─────────────────────────────────────────────────────────────┐
│                  EXTERNAL SERVICES                          │
├─────────────────────────────────────────────────────────────┤
│  - Gmail SMTP Server                                       │
│  - Educational Data APIs (Future)                         │
│  - Analytics Services                                      │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Component Architecture

#### 2.2.1 Frontend Components
```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Landing page
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # User dashboard
│   ├── colleges/          # College listings
│   ├── courses/           # Course catalog
│   ├── scholarships/      # Scholarship information
│   ├── profile/           # User profile management
│   ├── recommendations/   # AI recommendations
│   ├── quiz/              # Assessment quizzes
│   ├── bookmarks/         # Saved items
│   ├── applications/      # Application tracking
│   └── api/               # API routes
├── components/            # Reusable components
│   ├── ui/                # UI components (shadcn/ui)
│   ├── Navbar.tsx         # Navigation bar
│   ├── CollegeCard.tsx    # College display card
│   ├── AuthLink.tsx       # Authentication links
│   ├── ProtectedRoute.tsx # Route protection
│   └── AIRecommendations.tsx # Recommendation display
├── contexts/              # React contexts
│   └── AuthContext.tsx    # Authentication context
├── hooks/                 # Custom React hooks
│   └── useHydration.ts    # Client-side hydration
├── lib/                   # Utility libraries
│   ├── firebase.ts        # Firebase configuration
│   ├── utils.ts           # General utilities
│   └── database-init.ts   # Database initialization
└── types/                 # TypeScript type definitions
    └── index.ts           # Type definitions
```

#### 2.2.2 Backend Services
```
API Routes Structure:
├── /api/send-contact-email/   # Contact form email service
├── /api/recommendations/      # AI recommendation engine
├── /api/users/               # User management
├── /api/colleges/            # College data operations
├── /api/courses/             # Course data operations
├── /api/scholarships/        # Scholarship operations
├── /api/applications/        # Application tracking
└── /api/analytics/           # Usage analytics
```

### 2.3 Data Flow Architecture

```
User Action → Frontend Component → API Call → Firebase Service → Database
     ↓              ↓                ↓           ↓              ↓
UI Update ← Component State ← Response ← Service Result ← Data Retrieval
```

---

## 3. DATABASE DESIGN

### 3.1 Database Schema (Firebase Firestore)

#### 3.1.1 Collections Structure

```javascript
// Users Collection
users/{userId} {
  email: string,
  displayName: string,
  profileCompleted: boolean,
  createdAt: timestamp,
  lastLogin: timestamp,
  
  // Personal Information
  personalInfo: {
    firstName: string,
    lastName: string,
    dateOfBirth: date,
    phoneNumber: string,
    address: {
      street: string,
      city: string,
      state: string,
      zipCode: string,
      country: string
    }
  },
  
  // Academic Information
  academicInfo: {
    currentEducationLevel: string,
    institution: string,
    gpa: number,
    graduationYear: number,
    major: string,
    subjects: array,
    achievements: array
  },
  
  // Preferences and Interests
  preferences: {
    careerInterests: array,
    studyPreferences: array,
    locationPreferences: array,
    budgetRange: object,
    studyMode: string
  },
  
  // Activity Tracking
  activity: {
    loginCount: number,
    lastActive: timestamp,
    featuresUsed: array,
    timeSpent: number
  }
}

// Colleges Collection
colleges/{collegeId} {
  name: string,
  description: string,
  location: {
    city: string,
    state: string,
    country: string,
    coordinates: geopoint
  },
  
  // College Details
  details: {
    type: string, // public, private, etc.
    established: number,
    accreditation: array,
    ranking: {
      national: number,
      international: number,
      subject: object
    },
    campus: {
      size: string,
      facilities: array,
      hostel: boolean
    }
  },
  
  // Academic Information
  academics: {
    courses: array,
    departments: array,
    research: array,
    library: boolean,
    labs: array
  },
  
  // Admission Information
  admission: {
    requirements: {
      minimumGPA: number,
      testScores: object,
      documents: array
    },
    deadlines: {
      earlyDecision: date,
      regularDecision: date,
      scholarshipDeadline: date
    },
    fees: {
      tuition: number,
      hostel: number,
      other: number,
      currency: string
    }
  },
  
  // Additional Information
  contact: {
    website: string,
    email: string,
    phone: string,
    admissionOffice: object
  },
  
  // Metadata
  createdAt: timestamp,
  updatedAt: timestamp,
  verified: boolean,
  popularity: number
}

// Courses Collection
courses/{courseId} {
  title: string,
  description: string,
  category: string,
  subcategory: string,
  
  // Course Details
  details: {
    duration: string,
    level: string, // undergraduate, postgraduate, etc.
    mode: string, // full-time, part-time, online
    language: string,
    credits: number
  },
  
  // Academic Requirements
  requirements: {
    prerequisites: array,
    minimumGPA: number,
    testScores: object,
    workExperience: string
  },
  
  // Course Content
  curriculum: {
    subjects: array,
    syllabus: array,
    practicals: array,
    projects: array
  },
  
  // Career Information
  career: {
    prospects: array,
    averageSalary: number,
    employmentRate: number,
    topEmployers: array
  },
  
  // Metadata
  colleges: array, // Reference to colleges offering this course
  popularity: number,
  rating: number,
  reviews: array,
  createdAt: timestamp,
  updatedAt: timestamp
}

// Scholarships Collection
scholarships/{scholarshipId} {
  name: string,
  description: string,
  provider: string,
  type: string, // merit, need-based, etc.
  
  // Scholarship Details
  details: {
    amount: number,
    currency: string,
    duration: string,
    renewable: boolean,
    coverage: array // tuition, living, books, etc.
  },
  
  // Eligibility Criteria
  eligibility: {
    academicRequirements: {
      minimumGPA: number,
      testScores: object,
      educationLevel: array
    },
    demographicRequirements: {
      nationality: array,
      residency: array,
      age: object,
      gender: string
    },
    financialRequirements: {
      familyIncome: number,
      needBased: boolean
    }
  },
  
  // Application Information
  application: {
    deadline: date,
    requirements: array,
    process: array,
    contactInfo: object
  },
  
  // Metadata
  applicableCountries: array,
  applicableCourses: array,
  applicableColleges: array,
  createdAt: timestamp,
  updatedAt: timestamp,
  active: boolean
}

// User Bookmarks Subcollection
users/{userId}/bookmarks/{bookmarkId} {
  type: string, // college, course, scholarship, resource
  itemId: string,
  itemTitle: string,
  itemDescription: string,
  bookmarkedAt: timestamp,
  category: string,
  tags: array
}

// User Applications Subcollection
users/{userId}/applications/{applicationId} {
  type: string, // college, scholarship, course
  itemId: string,
  itemTitle: string,
  status: string, // pending, submitted, accepted, rejected
  
  // Application Details
  application: {
    submittedAt: timestamp,
    deadline: date,
    requirements: array,
    documentsSubmitted: array,
    interviewScheduled: date,
    decision: {
      status: string,
      decidedAt: timestamp,
      feedback: string
    }
  },
  
  // Tracking
  timeline: array,
  reminders: array,
  notes: string
}

// User Quiz Results Subcollection
users/{userId}/quizResults/{quizId} {
  quizType: string,
  title: string,
  completedAt: timestamp,
  
  // Results
  results: {
    score: number,
    maxScore: number,
    percentage: number,
    answers: array,
    analysis: object
  },
  
  // Recommendations based on quiz
  recommendations: {
    courses: array,
    careers: array,
    skills: array
  }
}
```

### 3.2 Data Relationships

```
Users (1) ←→ (Many) Bookmarks
Users (1) ←→ (Many) Applications  
Users (1) ←→ (Many) QuizResults
Colleges (Many) ←→ (Many) Courses
Scholarships (Many) ←→ (Many) Courses
Scholarships (Many) ←→ (Many) Colleges
```

### 3.3 Indexing Strategy

```javascript
// Composite Indexes for Firestore
Colleges:
- location.state + academics.courses (array-contains)
- admission.fees.tuition (ascending/descending)
- details.ranking.national (ascending)

Courses:
- category + details.level
- requirements.minimumGPA + details.duration
- career.averageSalary (descending)

Scholarships:
- eligibility.academicRequirements.minimumGPA + details.amount (descending)
- application.deadline + active (boolean)
- eligibility.demographicRequirements.nationality (array-contains)

Users/{userId}/bookmarks:
- type + bookmarkedAt (descending)
- category + bookmarkedAt (descending)
```

---

## 4. USER INTERFACE DESIGN

### 4.1 Design System

#### 4.1.1 Color Palette
```css
:root {
  /* Primary Colors */
  --primary-blue: #3B82F6;
  --primary-dark: #1E40AF;
  --primary-light: #93C5FD;
  
  /* Secondary Colors */
  --secondary-green: #10B981;
  --secondary-orange: #F59E0B;
  --secondary-purple: #8B5CF6;
  
  /* Neutral Colors */
  --gray-50: #F9FAFB;
  --gray-100: #F3F4F6;
  --gray-200: #E5E7EB;
  --gray-500: #6B7280;
  --gray-800: #1F2937;
  --gray-900: #111827;
  
  /* Status Colors */
  --success: #10B981;
  --warning: #F59E0B;
  --error: #EF4444;
  --info: #3B82F6;
}
```

#### 4.1.2 Typography
```css
/* Font Stack */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* Type Scale */
--text-xs: 0.75rem;     /* 12px */
--text-sm: 0.875rem;    /* 14px */
--text-base: 1rem;      /* 16px */
--text-lg: 1.125rem;    /* 18px */
--text-xl: 1.25rem;     /* 20px */
--text-2xl: 1.5rem;     /* 24px */
--text-3xl: 1.875rem;   /* 30px */
--text-4xl: 2.25rem;    /* 36px */
```

#### 4.1.3 Spacing System
```css
/* Spacing Scale (based on 4px grid) */
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
```

### 4.2 Component Design Specifications

#### 4.2.1 Navigation Component
```typescript
// Navbar Component Structure
interface NavbarProps {
  user?: User | null;
  onAuthAction: (action: 'login' | 'logout' | 'register') => void;
}

// Navigation Items
const navigationItems = [
  { label: 'Dashboard', href: '/dashboard', protected: true },
  { label: 'Colleges', href: '/colleges', protected: false },
  { label: 'Courses', href: '/courses', protected: false },
  { label: 'Scholarships', href: '/scholarships', protected: false },
  { label: 'Recommendations', href: '/recommendations', protected: true },
  { label: 'Resources', href: '/resources', protected: false }
];
```

#### 4.2.2 Card Components
```typescript
// College Card Component
interface CollegeCardProps {
  college: College;
  onBookmark: (collegeId: string) => void;
  onViewDetails: (collegeId: string) => void;
  isBookmarked: boolean;
}

// Course Card Component  
interface CourseCardProps {
  course: Course;
  onBookmark: (courseId: string) => void;
  onEnroll: (courseId: string) => void;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}
```

### 4.3 Responsive Design Strategy

#### 4.3.1 Breakpoints
```css
/* Mobile First Approach */
/* Small devices (phones) */
@media (min-width: 640px) { /* sm */ }

/* Medium devices (tablets) */
@media (min-width: 768px) { /* md */ }

/* Large devices (desktops) */
@media (min-width: 1024px) { /* lg */ }

/* Extra large devices */
@media (min-width: 1280px) { /* xl */ }

/* 2X large devices */
@media (min-width: 1536px) { /* 2xl */ }
```

#### 4.3.2 Layout Grid System
```css
/* Container Sizes */
.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 1rem;
}

@media (min-width: 640px) {
  .container { max-width: 640px; padding: 0 1.5rem; }
}

@media (min-width: 768px) {
  .container { max-width: 768px; padding: 0 2rem; }
}

@media (min-width: 1024px) {
  .container { max-width: 1024px; }
}

@media (min-width: 1280px) {
  .container { max-width: 1280px; }
}
```

### 4.4 User Experience Flow

#### 4.4.1 User Registration Flow
```
Landing Page → Register Button → Registration Form → Email Verification → Profile Setup → Dashboard
```

#### 4.4.2 Recommendation Flow
```
Dashboard → Profile Completion → Quiz (Optional) → AI Analysis → Personalized Recommendations → Detailed View → Bookmark/Apply
```

#### 4.4.3 College Search Flow
```
Colleges Page → Search/Filter → Results List → College Details → Compare (Optional) → Bookmark/Apply
```

---

## 5. AI/ML SYSTEM DESIGN

### 5.1 Recommendation Engine Architecture

```
User Profile Data → Feature Extraction → Algorithm Selection → Recommendation Generation → Result Ranking → User Presentation
```

### 5.2 Algorithm Implementation

#### 5.2.1 Content-Based Filtering
```typescript
interface ContentBasedRecommendation {
  // Course recommendation based on user preferences
  calculateCourseSimilarity(userProfile: UserProfile, courses: Course[]): RecommendationScore[];
  
  // College recommendation based on academic profile
  calculateCollegeFit(userProfile: UserProfile, colleges: College[]): RecommendationScore[];
  
  // Career path recommendation based on skills and interests
  calculateCareerAlignment(userProfile: UserProfile, careers: Career[]): RecommendationScore[];
}

// TF-IDF Implementation for Course Similarity
class TFIDFRecommendation {
  private calculateTFIDF(documents: string[]): number[][] {
    // Term Frequency - Inverse Document Frequency calculation
    // Returns vectorized representation of course descriptions
  }
  
  private cosineSimilarity(vectorA: number[], vectorB: number[]): number {
    // Calculate cosine similarity between two vectors
    // Returns similarity score between 0 and 1
  }
  
  public recommendCourses(userInterests: string[], courses: Course[]): RecommendationResult[] {
    // Main recommendation logic
    const courseDescriptions = courses.map(course => course.description);
    const userVector = this.vectorizeUserInterests(userInterests);
    const courseVectors = this.calculateTFIDF(courseDescriptions);
    
    return courses.map((course, index) => ({
      course,
      score: this.cosineSimilarity(userVector, courseVectors[index]),
      reasoning: this.generateReasoning(userInterests, course)
    })).sort((a, b) => b.score - a.score);
  }
}
```

#### 5.2.2 Collaborative Filtering
```typescript
class CollaborativeFiltering {
  // User-Based Collaborative Filtering
  public findSimilarUsers(targetUser: UserProfile, allUsers: UserProfile[]): SimilarUser[] {
    return allUsers
      .filter(user => user.id !== targetUser.id)
      .map(user => ({
        user,
        similarity: this.calculateUserSimilarity(targetUser, user)
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 10); // Top 10 similar users
  }
  
  private calculateUserSimilarity(userA: UserProfile, userB: UserProfile): number {
    // Pearson correlation coefficient or cosine similarity
    const commonInterests = this.findCommonInterests(userA, userB);
    const academicSimilarity = this.calculateAcademicSimilarity(userA, userB);
    const preferenceSimilarity = this.calculatePreferenceSimilarity(userA, userB);
    
    return (commonInterests + academicSimilarity + preferenceSimilarity) / 3;
  }
  
  public recommendBasedOnSimilarUsers(targetUser: UserProfile, similarUsers: SimilarUser[]): RecommendationResult[] {
    // Generate recommendations based on what similar users liked
    const recommendations = new Map<string, { item: any, score: number, count: number }>();
    
    similarUsers.forEach(({ user, similarity }) => {
      user.bookmarks.forEach(bookmark => {
        if (!targetUser.bookmarks.find(b => b.itemId === bookmark.itemId)) {
          const existing = recommendations.get(bookmark.itemId);
          if (existing) {
            existing.score += similarity;
            existing.count += 1;
          } else {
            recommendations.set(bookmark.itemId, {
              item: bookmark,
              score: similarity,
              count: 1
            });
          }
        }
      });
    });
    
    return Array.from(recommendations.values())
      .map(({ item, score, count }) => ({
        item,
        score: score / count, // Average score
        reasoning: `${count} similar users also liked this`
      }))
      .sort((a, b) => b.score - a.score);
  }
}
```

#### 5.2.3 Hybrid Recommendation System
```typescript
class HybridRecommendationEngine {
  private contentBased: ContentBasedRecommendation;
  private collaborative: CollaborativeFiltering;
  private knowledgeBased: KnowledgeBasedRecommendation;
  
  constructor() {
    this.contentBased = new ContentBasedRecommendation();
    this.collaborative = new CollaborativeFiltering();
    this.knowledgeBased = new KnowledgeBasedRecommendation();
  }
  
  public generateRecommendations(user: UserProfile, items: any[], weights: RecommendationWeights): RecommendationResult[] {
    // Get recommendations from each algorithm
    const contentBasedResults = this.contentBased.recommend(user, items);
    const collaborativeResults = this.collaborative.recommend(user, items);
    const knowledgeBasedResults = this.knowledgeBased.recommend(user, items);
    
    // Combine results using weighted average
    const combinedResults = this.combineRecommendations([
      { results: contentBasedResults, weight: weights.contentBased },
      { results: collaborativeResults, weight: weights.collaborative },
      { results: knowledgeBasedResults, weight: weights.knowledgeBased }
    ]);
    
    // Apply business rules and filters
    return this.applyBusinessRules(combinedResults, user);
  }
  
  private combineRecommendations(algorithmsResults: AlgorithmResult[]): RecommendationResult[] {
    const combinedScores = new Map<string, { item: any, totalScore: number, algorithms: string[] }>();
    
    algorithmsResults.forEach(({ results, weight }) => {
      results.forEach(result => {
        const existing = combinedScores.get(result.item.id);
        if (existing) {
          existing.totalScore += result.score * weight;
          existing.algorithms.push(result.algorithm);
        } else {
          combinedScores.set(result.item.id, {
            item: result.item,
            totalScore: result.score * weight,
            algorithms: [result.algorithm]
          });
        }
      });
    });
    
    return Array.from(combinedScores.values())
      .map(({ item, totalScore, algorithms }) => ({
        item,
        score: totalScore,
        reasoning: `Recommended by ${algorithms.join(', ')} algorithms`,
        confidence: algorithms.length / algorithmsResults.length
      }))
      .sort((a, b) => b.score - a.score);
  }
}
```

### 5.3 Machine Learning Pipeline

#### 5.3.1 Data Preprocessing
```typescript
class DataPreprocessor {
  public preprocessUserData(users: UserProfile[]): ProcessedUserData[] {
    return users.map(user => ({
      id: user.id,
      features: {
        // Normalize academic scores (0-1 scale)
        gpa: user.academicInfo.gpa / 4.0,
        
        // Encode categorical data
        educationLevel: this.encodeEducationLevel(user.academicInfo.currentEducationLevel),
        
        // Vectorize interests using one-hot encoding
        interests: this.vectorizeInterests(user.preferences.careerInterests),
        
        // Calculate engagement score
        engagement: this.calculateEngagementScore(user.activity),
        
        // Geographic features
        location: this.encodeLocation(user.personalInfo.address),
        
        // Budget features (normalized)
        budget: this.normalizeBudget(user.preferences.budgetRange)
      }
    }));
  }
  
  private vectorizeInterests(interests: string[]): number[] {
    const allInterests = ['technology', 'healthcare', 'business', 'arts', 'science', 'engineering'];
    return allInterests.map(interest => interests.includes(interest) ? 1 : 0);
  }
}
```

### 5.4 Real-time Learning System

```typescript
class RealTimeLearningSystem {
  public updateUserPreferences(userId: string, interaction: UserInteraction): void {
    // Update user preferences based on interactions
    const user = this.getUserProfile(userId);
    
    switch (interaction.type) {
      case 'bookmark':
        this.updateInterestWeights(user, interaction.item, 0.1);
        break;
      case 'view_details':
        this.updateInterestWeights(user, interaction.item, 0.05);
        break;
      case 'apply':
        this.updateInterestWeights(user, interaction.item, 0.2);
        break;
      case 'dismiss':
        this.updateInterestWeights(user, interaction.item, -0.1);
        break;
    }
    
    // Retrain model if enough new interactions
    if (this.shouldRetrain(userId)) {
      this.retrainUserModel(userId);
    }
  }
  
  private updateInterestWeights(user: UserProfile, item: any, weight: number): void {
    // Update user's interest weights based on interaction
    if (item.category) {
      const currentWeight = user.preferences.categoryWeights[item.category] || 0;
      user.preferences.categoryWeights[item.category] = Math.max(0, Math.min(1, currentWeight + weight));
    }
  }
}
```

---

## 6. SECURITY DESIGN

### 6.1 Authentication & Authorization

#### 6.1.1 Firebase Authentication Flow
```typescript
// Authentication Service
class AuthService {
  private auth: FirebaseAuth;
  
  public async registerUser(email: string, password: string): Promise<UserCredential> {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      
      // Send email verification
      await sendEmailVerification(userCredential.user);
      
      // Create user profile in Firestore
      await this.createUserProfile(userCredential.user);
      
      return userCredential;
    } catch (error) {
      throw new AuthError('Registration failed', error);
    }
  }
  
  public async loginUser(email: string, password: string): Promise<UserCredential> {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      
      // Update last login timestamp
      await this.updateLastLogin(userCredential.user.uid);
      
      return userCredential;
    } catch (error) {
      throw new AuthError('Login failed', error);
    }
  }
  
  public async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(this.auth, email);
    } catch (error) {
      throw new AuthError('Password reset failed', error);
    }
  }
}
```

#### 6.1.2 Route Protection
```typescript
// Protected Route Component
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  if (!user) {
    return null;
  }
  
  return <>{children}</>;
}

// Admin Route Component
export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  
  useEffect(() => {
    if (user) {
      checkAdminStatus(user.uid).then(setIsAdmin);
    }
  }, [user]);
  
  if (loading) return <LoadingSpinner />;
  if (!user || !isAdmin) return <AccessDenied />;
  
  return <>{children}</>;
}
```

### 6.2 Data Security

#### 6.2.1 Firestore Security Rules
```javascript
// Firestore Security Rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Allow reading public profile fields for recommendations
      allow read: if request.auth != null && 
                     resource.data.keys().hasAll(['displayName', 'academicInfo.currentEducationLevel']);
    }
    
    // User-specific subcollections
    match /users/{userId}/bookmarks/{bookmarkId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /users/{userId}/applications/{applicationId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Public collections (read-only for authenticated users)
    match /colleges/{collegeId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /courses/{courseId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /scholarships/{scholarshipId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Admin-only collections
    match /admin/{document=**} {
      allow read, write: if request.auth != null && 
                            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

#### 6.2.2 Input Validation & Sanitization
```typescript
// Input validation schemas using Zod
import { z } from 'zod';

export const UserRegistrationSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
           'Password must contain uppercase, lowercase, number, and special character'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const ContactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(100),
  message: z.string().min(10, 'Message must be at least 10 characters').max(1000)
});

// API route validation middleware
export function validateRequest<T>(schema: z.ZodSchema<T>) {
  return (handler: (req: NextRequest, validatedData: T) => Promise<Response>) => {
    return async (req: NextRequest) => {
      try {
        const body = await req.json();
        const validatedData = schema.parse(body);
        return handler(req, validatedData);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return NextResponse.json(
            { error: 'Validation failed', details: error.errors },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { error: 'Invalid request' },
          { status: 400 }
        );
      }
    };
  };
}
```

### 6.3 Privacy & Compliance

#### 6.3.1 Data Privacy Implementation
```typescript
// Privacy settings management
class PrivacyManager {
  public async updatePrivacySettings(userId: string, settings: PrivacySettings): Promise<void> {
    // Update user's privacy preferences
    await updateDoc(doc(db, 'users', userId), {
      'privacy.shareProfile': settings.shareProfile,
      'privacy.shareActivity': settings.shareActivity,
      'privacy.emailNotifications': settings.emailNotifications,
      'privacy.dataAnalytics': settings.dataAnalytics,
      updatedAt: serverTimestamp()
    });
  }
  
  public async anonymizeUserData(userId: string): Promise<void> {
    // GDPR compliance - anonymize user data
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      email: `anonymized_${userId}@deleted.user`,
      displayName: 'Deleted User',
      personalInfo: deleteField(),
      contactInfo: deleteField(),
      anonymized: true,
      anonymizedAt: serverTimestamp()
    });
  }
  
  public async exportUserData(userId: string): Promise<UserDataExport> {
    // GDPR compliance - export all user data
    const userData = await getDoc(doc(db, 'users', userId));
    const bookmarks = await getDocs(collection(db, 'users', userId, 'bookmarks'));
    const applications = await getDocs(collection(db, 'users', userId, 'applications'));
    
    return {
      profile: userData.data(),
      bookmarks: bookmarks.docs.map(doc => doc.data()),
      applications: applications.docs.map(doc => doc.data()),
      exportedAt: new Date().toISOString()
    };
  }
}
```

---

## 7. PERFORMANCE DESIGN

### 7.1 Frontend Performance Optimization

#### 7.1.1 Code Splitting & Lazy Loading
```typescript
// Dynamic imports for route-based code splitting
const DashboardPage = dynamic(() => import('./dashboard/page'), {
  loading: () => <PageSkeleton />,
  ssr: false
});

const CollegesPage = dynamic(() => import('./colleges/page'), {
  loading: () => <PageSkeleton />
});

// Component-level lazy loading
const AIRecommendations = lazy(() => import('../components/AIRecommendations'));
const CollegeComparison = lazy(() => import('../components/CollegeComparison'));

// Image optimization
import Image from 'next/image';

export function CollegeCard({ college }: { college: College }) {
  return (
    <div className="college-card">
      <Image
        src={college.imageUrl}
        alt={college.name}
        width={300}
        height={200}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        priority={false}
        placeholder="blur"
        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
      />
      <div className="card-content">
        <h3>{college.name}</h3>
        <p>{college.location.city}, {college.location.state}</p>
      </div>
    </div>
  );
}
```

#### 7.1.2 Caching Strategy
```typescript
// React Query for data caching
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Custom hooks with caching
export function useColleges(filters?: CollegeFilters) {
  return useQuery({
    queryKey: ['colleges', filters],
    queryFn: () => fetchColleges(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000 // 10 minutes
  });
}

export function useRecommendations(userId: string) {
  return useQuery({
    queryKey: ['recommendations', userId],
    queryFn: () => fetchRecommendations(userId),
    staleTime: 15 * 60 * 1000, // 15 minutes
    enabled: !!userId
  });
}

// Service Worker for offline caching
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then((registration) => {
      console.log('SW registered: ', registration);
    })
    .catch((registrationError) => {
      console.log('SW registration failed: ', registrationError);
    });
}
```

### 7.2 Database Performance Optimization

#### 7.2.1 Firestore Query Optimization
```typescript
// Optimized queries with proper indexing
class DatabaseOptimizer {
  // Pagination for large result sets
  public async getCollegesWithPagination(
    lastDoc?: DocumentSnapshot,
    limit: number = 20,
    filters?: CollegeFilters
  ): Promise<{ colleges: College[], lastDoc: DocumentSnapshot | null }> {
    let query = collection(db, 'colleges');
    
    // Apply filters
    if (filters?.state) {
      query = query.where('location.state', '==', filters.state);
    }
    if (filters?.type) {
      query = query.where('details.type', '==', filters.type);
    }
    if (filters?.maxFees) {
      query = query.where('admission.fees.tuition', '<=', filters.maxFees);
    }
    
    // Order and limit
    query = query.orderBy('details.ranking.national', 'asc').limit(limit);
    
    // Start after last document for pagination
    if (lastDoc) {
      query = query.startAfter(lastDoc);
    }
    
    const snapshot = await getDocs(query);
    const colleges = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as College));
    const newLastDoc = snapshot.docs[snapshot.docs.length - 1] || null;
    
    return { colleges, lastDoc: newLastDoc };
  }
  
  // Batch operations for better performance
  public async batchUpdateRecommendations(updates: RecommendationUpdate[]): Promise<void> {
    const batch = writeBatch(db);
    
    updates.forEach(update => {
      const docRef = doc(db, 'users', update.userId, 'recommendations', update.id);
      batch.set(docRef, update.data, { merge: true });
    });
    
    await batch.commit();
  }
}
```

### 7.3 API Performance

#### 7.3.1 Response Optimization
```typescript
// API route with caching headers
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  
  try {
    const courses = await getCoursesByCategory(category);
    
    const response = NextResponse.json({
      data: courses,
      count: courses.length,
      timestamp: new Date().toISOString()
    });
    
    // Set cache headers
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60');
    response.headers.set('CDN-Cache-Control', 'public, s-maxage=300');
    
    return response;
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

// Compression middleware
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Enable compression
  response.headers.set('Content-Encoding', 'gzip');
  
  return response;
}
```

---

## 8. DEPLOYMENT ARCHITECTURE

### 8.1 Firebase Hosting Configuration

#### 8.1.1 Hosting Setup
```json
// firebase.json
{
  "hosting": {
    "public": "out",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      }
    ]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

#### 8.1.2 Build Configuration
```json
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  distDir: 'out',
  images: {
    unoptimized: true,
    domains: ['firebasestorage.googleapis.com']
  },
  experimental: {
    optimizeCss: true
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: false
};

module.exports = nextConfig;
```

### 8.2 Environment Configuration

```bash
# Environment Variables
# Production
NEXT_PUBLIC_FIREBASE_API_KEY=production_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=edupath-pro.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=edupath-pro
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=edupath-pro.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=production_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=production_app_id

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@edupath-pro.com
SMTP_PASSWORD=app_specific_password

# Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 8.3 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Firebase Hosting

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm run test
      
    - name: Build project
      run: npm run build
      env:
        NEXT_PUBLIC_FIREBASE_API_KEY: ${{ secrets.FIREBASE_API_KEY }}
        NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: ${{ secrets.FIREBASE_AUTH_DOMAIN }}
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: ${{ secrets.FIREBASE_PROJECT_ID }}
        
    - name: Deploy to Firebase
      uses: FirebaseExtended/action-hosting-deploy@v0
      with:
        repoToken: '${{ secrets.GITHUB_TOKEN }}'
        firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
        channelId: live
        projectId: edupath-pro
```

---

## 9. CONCLUSION

This System Design Document provides a comprehensive blueprint for the EduPath Pro platform, covering all aspects from high-level architecture to detailed implementation specifications. The design emphasizes:

- **Scalability** through modular architecture and cloud services
- **Performance** via optimization strategies and caching mechanisms  
- **Security** with multi-layered protection and compliance measures
- **User Experience** through intuitive design and responsive interfaces
- **Maintainability** via clean code practices and comprehensive documentation

The proposed architecture ensures the platform can handle growing user demands while maintaining high performance, security, and user satisfaction standards.

---

**Document Version:** 1.0  
**Last Updated:** October 2025  
**Next Review:** January 2026  

*This document will be updated as the system evolves and new requirements emerge.*