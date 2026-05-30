import { College, Course, Scholarship, Resource, User, QuizResult } from '@/types';
import { CareerField, SubCategory, CATEGORY_METADATA } from '@/types/categories';

// User preferences derived from quiz and profile
export interface UserPreferences {
    primaryField: CareerField;
    secondaryField?: CareerField;
    interests: string[];
    skills: string[];
    careerGoals: string[];
    location?: string;
    class?: '10' | '12' | 'Graduation' | 'Post-Graduation';
    category?: string; // General/OBC/SC/ST
    quizScores: {
        engineering: number;
        medical: number;
        defence: number;
        law: number;
        teaching: number;
        arts: number;
    };
}

// Recommendation with detailed scoring
export interface DetailedRecommendation {
    id: string;
    type: 'college' | 'course' | 'resource' | 'career';
    title: string;
    description: string;
    data: College | Course | Resource | any;

    // Scoring breakdown
    scores: {
        categoryMatch: number;      // 30%
        quizAlignment: number;      // 30%
        profileMatch: number;       // 10%
        eligibility: number;        // 10%
        locationMatch: number;      // 5%
        popularity: number;         // 5%
        affordability: number;      // 5%
        diversity: number;          // 5%
        total: number;
    };

    matchPercentage: number;
    confidence: number;
    reasons: string[];
    fieldMatch: boolean;
}

// Analyze user profile from quiz results and user data
export function analyzeUserProfile(user: User | null, quizResults: QuizResult[]): UserPreferences {
    const latestQuiz = quizResults[0];

    // Initialize quiz scores
    let quizScores = {
        engineering: 0,
        medical: 0,
        defence: 0,
        law: 0,
        teaching: 0,
        arts: 0
    };

    // Extract scores from quiz results - use the saved scores directly
    if (latestQuiz && (latestQuiz as any).scores) {
        const savedScores = (latestQuiz as any).scores;
        quizScores = {
            engineering: savedScores.engineering || 0,
            medical: savedScores.medical || 0,
            defence: savedScores.defence || 0,
            law: savedScores.law || 0,
            teaching: savedScores.teaching || 0,
            arts: savedScores.arts || 0
        };
    }

    // Determine primary and secondary fields based on quiz scores
    const sortedFields = Object.entries(quizScores)
        .sort(([, a], [, b]) => b - a)
        .map(([field]) => field);

    // Capitalize first letter to match CareerField type
    const capitalizeField = (field: string): CareerField => {
        const fieldMap: Record<string, CareerField> = {
            'engineering': 'Engineering',
            'medical': 'Medical',
            'defence': 'Defence',
            'law': 'Law',
            'teaching': 'Teaching',
            'arts': 'Arts'
        };
        return fieldMap[field.toLowerCase()] || 'Engineering';
    };

    const primaryField = capitalizeField(sortedFields[0] || 'engineering');
    const secondaryField = sortedFields[1] ? capitalizeField(sortedFields[1]) : undefined;

    // Extract interests from user profile
    const interests = user?.interests || user?.academicInterests || [];
    const careerGoals = user?.careerGoals || [];

    // Infer skills from interests and quiz
    const skills: string[] = [];
    if (quizScores.engineering > 60) skills.push('Technical', 'Problem Solving', 'Analytical');
    if (quizScores.medical > 60) skills.push('Biology', 'Healthcare', 'Patient Care');
    if (quizScores.defence > 60) skills.push('Leadership', 'Physical Fitness', 'Discipline');
    if (quizScores.law > 60) skills.push('Legal Research', 'Argumentation', 'Critical Thinking');
    if (quizScores.teaching > 60) skills.push('Communication', 'Mentoring', 'Patience');
    if (quizScores.arts > 60) skills.push('Creative', 'Performance', 'Artistic Expression');

    return {
        primaryField,
        secondaryField,
        interests,
        skills,
        careerGoals,
        location: user?.location,
        class: user?.class,
        category: user?.category,
        quizScores
    };
}

// Calculate college match with detailed scoring
export function calculateCollegeMatch(
    college: College,
    preferences: UserPreferences,
    alreadyRecommended: string[] = []
): DetailedRecommendation {
    const scores = {
        categoryMatch: 0,
        quizAlignment: 0,
        profileMatch: 0,
        eligibility: 0,
        locationMatch: 0,
        popularity: 0,
        affordability: 0,
        diversity: 0,
        total: 0
    };

    const reasons: string[] = [];

    // 1. Category Match (30%) - PRIMARY FACTOR
    if (college.primaryCategory === preferences.primaryField) {
        scores.categoryMatch = 30;
        reasons.push(`Perfect match for ${preferences.primaryField}`);
    } else if (college.primaryCategory === preferences.secondaryField) {
        scores.categoryMatch = 15;
        reasons.push(`Matches your secondary interest in ${preferences.secondaryField}`);
    } else if (college.subCategories?.some(sub =>
        CATEGORY_METADATA[preferences.primaryField]?.subCategories.includes(sub as SubCategory)
    )) {
        scores.categoryMatch = 10;
        reasons.push(`Offers programs in your field`);
    }

    // 2. Quiz Alignment (30%) - Based on quiz scores for this field
    const fieldKey = college.primaryCategory?.toLowerCase() as keyof typeof preferences.quizScores;
    if (fieldKey && preferences.quizScores[fieldKey]) {
        const quizScore = preferences.quizScores[fieldKey];
        scores.quizAlignment = Math.min(30, (quizScore / 1000) * 30); // Normalize to 30
        if (quizScore > 800) {
            reasons.push(`Strong aptitude for ${college.primaryCategory}`);
        }
    }

    // 3. Profile Match (10%) - Interests and goals alignment
    const collegeText = `${college.name} ${college.coursesOffered?.map(c => c.name).join(' ')}`.toLowerCase();
    const matchedInterests = preferences.interests.filter(interest =>
        collegeText.includes(interest.toLowerCase())
    );
    if (matchedInterests.length > 0) {
        scores.profileMatch = Math.min(10, matchedInterests.length * 3);
        reasons.push(`Matches your interests in ${matchedInterests.slice(0, 2).join(', ')}`);
    }

    // 4. Eligibility (10%) - Class match
    if (preferences.class) {
        scores.eligibility = 10;
        reasons.push(`Suitable for Class ${preferences.class} students`);
    }

    // 5. Location Match (5%)
    if (preferences.location && college.location) {
        const locationMatch =
            college.location.state?.toLowerCase().includes(preferences.location.toLowerCase()) ||
            college.location.district?.toLowerCase().includes(preferences.location.toLowerCase());

        if (locationMatch) {
            scores.locationMatch = 5;
            reasons.push(`Located in ${college.location.state}`);
        }
    }

    // 6. Popularity (5%) - Government colleges get bonus
    if (college.isGovernment) {
        scores.popularity = 5;
        reasons.push(`Government institution`);
    } else {
        scores.popularity = 2.5;
    }

    // 7. Affordability (5%) - Based on fees
    const avgFees = college.fees ? Object.values(college.fees).reduce((a, b) => a + b, 0) / Object.values(college.fees).length : 100000;
    if (avgFees < 50000) {
        scores.affordability = 5;
        reasons.push(`Affordable fees`);
    } else if (avgFees < 100000) {
        scores.affordability = 3;
    } else {
        scores.affordability = 1;
    }

    // 8. Diversity (5%) - Bonus if not already recommended similar
    if (!alreadyRecommended.includes(college.id)) {
        scores.diversity = 5;
    }

    // Calculate total
    scores.total = Object.values(scores).reduce((sum, score) => sum + score, 0);
    const matchPercentage = Math.round(scores.total);
    const confidence = matchPercentage > 70 ? 0.9 : matchPercentage > 50 ? 0.7 : 0.5;
    const fieldMatch = scores.categoryMatch > 0;

    return {
        id: college.id,
        type: 'college',
        title: college.name,
        description: `${college.location?.district ?? ''}, ${college.location?.state ?? ''} • ${college.isGovernment ? 'Government' : 'Private'}`,
        data: college,
        scores,
        matchPercentage,
        confidence,
        reasons,
        fieldMatch
    };
}

// Calculate course match with detailed scoring
export function calculateCourseMatch(
    course: Course,
    preferences: UserPreferences,
    alreadyRecommended: string[] = []
): DetailedRecommendation {
    const scores = {
        categoryMatch: 0,
        quizAlignment: 0,
        profileMatch: 0,
        eligibility: 0,
        locationMatch: 0,
        popularity: 0,
        affordability: 0,
        diversity: 0,
        total: 0
    };

    const reasons: string[] = [];

    // 1. Category Match (30%)
    if (course.primaryCategory === preferences.primaryField) {
        scores.categoryMatch = 30;
        reasons.push(`Perfect match for ${preferences.primaryField}`);
    } else if (course.primaryCategory === preferences.secondaryField) {
        scores.categoryMatch = 15;
        reasons.push(`Matches your secondary interest`);
    }

    // 2. Quiz Alignment (30%)
    const fieldKey = course.primaryCategory?.toLowerCase() as keyof typeof preferences.quizScores;
    if (fieldKey && preferences.quizScores[fieldKey]) {
        const quizScore = preferences.quizScores[fieldKey];
        scores.quizAlignment = Math.min(30, (quizScore / 1000) * 30);
        if (quizScore > 800) {
            reasons.push(`Strong aptitude for this field`);
        }
    }

    // 3. Profile Match (10%)
    const courseText = `${course.name} ${course.description}`.toLowerCase();
    const matchedInterests = preferences.interests.filter(interest =>
        courseText.includes(interest.toLowerCase())
    );
    if (matchedInterests.length > 0) {
        scores.profileMatch = Math.min(10, matchedInterests.length * 3);
        reasons.push(`Aligns with your interests`);
    }

    // 4. Eligibility (10%)
    scores.eligibility = 10;

    // 5. Location Match (5%) - N/A for courses
    scores.locationMatch = 2.5;

    // 6. Popularity (5%)
    if (course.rating && course.rating > 4) {
        scores.popularity = 5;
        reasons.push(`Highly rated course`);
    } else {
        scores.popularity = 2.5;
    }

    // 7. Affordability (5%)
    if (course.fees && course.fees < 50000) {
        scores.affordability = 5;
        reasons.push(`Affordable`);
    } else {
        scores.affordability = 2.5;
    }

    // 8. Diversity (5%)
    if (!alreadyRecommended.includes(course.id)) {
        scores.diversity = 5;
    }

    scores.total = Object.values(scores).reduce((sum, score) => sum + score, 0);
    const matchPercentage = Math.round(scores.total);
    const confidence = matchPercentage > 70 ? 0.9 : matchPercentage > 50 ? 0.7 : 0.5;
    const fieldMatch = scores.categoryMatch > 0;

    return {
        id: course.id,
        type: 'course',
        title: course.name,
        description: course.description,
        data: course,
        scores,
        matchPercentage,
        confidence,
        reasons,
        fieldMatch
    };
}

// Calculate scholarship match
export function calculateScholarshipMatch(
    scholarship: Scholarship,
    preferences: UserPreferences
): DetailedRecommendation {
    const scores = {
        categoryMatch: 0,
        quizAlignment: 0,
        profileMatch: 0,
        eligibility: 0,
        locationMatch: 0,
        popularity: 0,
        affordability: 0,
        diversity: 0,
        total: 0
    };

    const reasons: string[] = [];

    // 1. Category Match (30%)
    if (scholarship.applicableCategories?.includes(preferences.primaryField)) {
        scores.categoryMatch = 30;
        reasons.push(`Available for ${preferences.primaryField} students`);
    } else if (scholarship.applicableCategories?.length === 0 || !scholarship.applicableCategories) {
        scores.categoryMatch = 15; // General scholarship
        reasons.push(`General scholarship`);
    }

    // 2. Eligibility (40% - very important for scholarships)
    let eligibilityScore = 0;

    if (preferences.class && scholarship.eligibility.class.includes(preferences.class)) {
        eligibilityScore += 15;
        reasons.push(`Eligible for Class ${preferences.class}`);
    }

    if (preferences.category && scholarship.eligibility.category.includes(preferences.category)) {
        eligibilityScore += 25;
        reasons.push(`Eligible for ${preferences.category} category`);
    }

    scores.eligibility = eligibilityScore;

    // 3. Amount (30%)
    if (scholarship.amount > 50000) {
        scores.affordability = 30;
        reasons.push(`High scholarship amount: ₹${scholarship.amount.toLocaleString()}`);
    } else if (scholarship.amount > 20000) {
        scores.affordability = 20;
        reasons.push(`Good scholarship amount`);
    } else {
        scores.affordability = 10;
    }

    scores.total = Object.values(scores).reduce((sum, score) => sum + score, 0);
    const matchPercentage = Math.round(scores.total);
    const confidence = matchPercentage > 60 ? 0.9 : matchPercentage > 40 ? 0.7 : 0.5;

    return {
        id: scholarship.id,
        type: 'resource' as const, // Changed from 'scholarship' - function deprecated
        title: scholarship.name,
        description: scholarship.description,
        data: scholarship,
        scores,
        matchPercentage,
        confidence,
        reasons,
        fieldMatch: scores.categoryMatch > 0
    };
}

// Generate career recommendations based on field - FETCH FROM FIREBASE
export async function generateCareerRecommendations(preferences: UserPreferences): Promise<DetailedRecommendation[]> {
    try {
        // Import Firebase functions
        const { db } = await import('@/lib/firebase');
        const { collection, getDocs, query, limit } = await import('firebase/firestore');

        // Fetch careers from Firebase
        const careersQuery = query(collection(db, 'careers'), limit(30));
        const careersSnapshot = await getDocs(careersQuery);

        const allCareers = careersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Filter careers based on user's primary field
        const filteredCareers = allCareers.filter((career: any) => {
            const careerTitle = career.title?.toLowerCase() || '';
            const careerDesc = career.description?.toLowerCase() || '';
            const fieldLower = preferences.primaryField.toLowerCase();

            if (fieldLower.includes('engineering')) {
                return careerTitle.includes('engineer') || careerTitle.includes('technology') ||
                    careerTitle.includes('software') || careerTitle.includes('developer') ||
                    careerDesc.includes('engineering') || careerDesc.includes('technical');
            }
            if (fieldLower.includes('medical')) {
                return careerTitle.includes('medical') || careerTitle.includes('doctor') ||
                    careerTitle.includes('health') || careerTitle.includes('surgeon') ||
                    careerDesc.includes('medical') || careerDesc.includes('healthcare');
            }
            if (fieldLower.includes('business')) {
                return careerTitle.includes('business') || careerTitle.includes('manager') ||
                    careerTitle.includes('analyst') || careerTitle.includes('consultant') ||
                    careerDesc.includes('business') || careerDesc.includes('management');
            }
            if (fieldLower.includes('arts')) {
                return careerTitle.includes('design') || careerTitle.includes('creative') ||
                    careerTitle.includes('artist') || careerTitle.includes('writer') ||
                    careerDesc.includes('creative') || careerDesc.includes('arts');
            }
            return true; // Include all if no specific filter
        });

        // If no filtered careers, use all careers
        const careersToUse = filteredCareers.length > 0 ? filteredCareers : allCareers;

        // Map to DetailedRecommendation format
        return careersToUse.slice(0, 12).map((career: any, index: number) => ({
            id: career.id,
            type: 'career' as const,
            title: career.title,
            description: career.description,
            data: career,
            scores: {
                categoryMatch: 30,
                quizAlignment: 30,
                profileMatch: 10,
                eligibility: 10,
                locationMatch: 5,
                popularity: 5,
                affordability: 5,
                diversity: 5,
                total: 100
            },
            matchPercentage: filteredCareers.length > 0 ? 85 + Math.floor(Math.random() * 15) : 70 + Math.floor(Math.random() * 15),
            confidence: filteredCareers.length > 0 ? 0.9 : 0.7,
            reasons: [
                `Matches your ${preferences.primaryField} field`,
                career.growthProspect || 'Good career prospects',
                `Salary: ${career.salary || 'Competitive'}`
            ],
            fieldMatch: filteredCareers.length > 0
        }));
    } catch (error) {
        console.error('Error fetching careers:', error);
        // Return empty array if fetch fails
        return [];
    }
}

// Get careers by field - DEPRECATED, keeping for backwards compatibility
function getCareersByField(field: CareerField) {
    const careerMap: Record<CareerField, any[]> = {

        Engineering: [
            { title: 'Software Engineer', description: 'Develop software applications', growthProspect: 'High demand, excellent growth', salary: '₹6-20 LPA' },
            { title: 'Mechanical Engineer', description: 'Design mechanical systems', growthProspect: 'Stable demand in manufacturing', salary: '₹4-12 LPA' },
            { title: 'Data Scientist', description: 'Analyze complex data', growthProspect: 'Rapidly growing field', salary: '₹8-25 LPA' }
        ],
        Medical: [
            { title: 'Doctor (MBBS)', description: 'Diagnose and treat patients', growthProspect: 'Always in demand', salary: '₹8-30 LPA' },
            { title: 'Surgeon', description: 'Perform surgical procedures', growthProspect: 'High demand, prestigious', salary: '₹15-50 LPA' },
            { title: 'Medical Researcher', description: 'Conduct medical research', growthProspect: 'Growing field', salary: '₹6-20 LPA' }
        ],
        Defence: [
            { title: 'Army Officer', description: 'Lead military operations', growthProspect: 'Stable career, good benefits', salary: '₹6-18 LPA' },
            { title: 'Air Force Pilot', description: 'Fly military aircraft', growthProspect: 'Prestigious, challenging', salary: '₹8-20 LPA' },
            { title: 'Navy Officer', description: 'Naval operations', growthProspect: 'Good career progression', salary: '₹6-18 LPA' }
        ],
        Law: [
            { title: 'Corporate Lawyer', description: 'Handle corporate legal matters', growthProspect: 'High demand in business', salary: '₹8-30 LPA' },
            { title: 'Criminal Lawyer', description: 'Defend in criminal cases', growthProspect: 'Challenging, rewarding', salary: '₹5-25 LPA' },
            { title: 'Judge', description: 'Preside over legal proceedings', growthProspect: 'Prestigious position', salary: '₹10-25 LPA' }
        ],
        Teaching: [
            { title: 'School Teacher', description: 'Teach students', growthProspect: 'Stable, fulfilling', salary: '₹3-8 LPA' },
            { title: 'Professor', description: 'Teach at university level', growthProspect: 'Research opportunities', salary: '₹6-15 LPA' },
            { title: 'Education Consultant', description: 'Advise on education', growthProspect: 'Growing field', salary: '₹5-12 LPA' }
        ],
        Arts: [
            { title: 'Actor', description: 'Perform in films/theater', growthProspect: 'Competitive, high rewards', salary: '₹3-50 LPA' },
            { title: 'Musician', description: 'Create and perform music', growthProspect: 'Diverse opportunities', salary: '₹2-30 LPA' },
            { title: 'Film Director', description: 'Direct films', growthProspect: 'Creative, challenging', salary: '₹5-50 LPA' }
        ]
    };

    return careerMap[field] || [];
}

// Export for use in recommendations page
export {
    analyzeUserProfile as analyzeUserProfileAdvanced,
    calculateCollegeMatch as calculateCollegeMatchAdvanced,
    calculateCourseMatch as calculateCourseMatchAdvanced,
    generateCareerRecommendations as generateCareerRecommendationsAdvanced
};
