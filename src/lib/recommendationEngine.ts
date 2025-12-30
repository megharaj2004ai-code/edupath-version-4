// Intelligent Recommendation Engine
// Analyzes user profile and quiz results to provide accurate percentage-based recommendations

import { User, QuizResult, College, Course, Scholarship } from '@/types';

// Field categories for matching
export type FieldCategory = 'Engineering' | 'Medical' | 'Defence' | 'Law' | 'Teaching' | 'Arts';

// User preference model
export interface UserPreferences {
    primaryField: FieldCategory;
    secondaryField?: FieldCategory;
    interests: string[];
    skills: string[];
    careerGoals: string[];
    location?: string;
    class?: string;
    category?: string;
    quizScores: {
        engineering: number;
        medical: number;
        defence: number;
        law: number;
        teaching: number;
        arts: number;
    };
}

// Recommendation result with percentage
export interface RecommendationResult {
    id: string;
    matchPercentage: number;
    reasons: string[];
    fieldMatch: boolean;
}

// Field keywords for matching
const FIELD_KEYWORDS = {
    Engineering: [
        'engineering', 'technology', 'computer', 'software', 'mechanical', 'electrical',
        'civil', 'electronics', 'it', 'cse', 'ece', 'eee', 'b.tech', 'btech', 'technical',
        'programming', 'coding', 'robotics', 'automation', 'ai', 'ml', 'data science'
    ],
    Medical: [
        'medical', 'medicine', 'mbbs', 'doctor', 'healthcare', 'nursing', 'pharmacy',
        'dental', 'ayurveda', 'physiotherapy', 'biology', 'anatomy', 'surgery', 'clinical',
        'hospital', 'patient care', 'health', 'bds', 'bams', 'bhms'
    ],
    Defence: [
        'defence', 'defense', 'military', 'army', 'navy', 'air force', 'soldier', 'officer',
        'nda', 'cds', 'afcat', 'security', 'strategic', 'tactical', 'combat', 'service',
        'uniform', 'patriotic', 'national security', 'armed forces'
    ],
    Law: [
        'law', 'legal', 'lawyer', 'judge', 'court', 'justice', 'advocate', 'attorney',
        'llb', 'litigation', 'constitution', 'judiciary', 'legal studies', 'clat',
        'bar council', 'legal advisor', 'prosecutor', 'rights', 'legislation'
    ],
    Teaching: [
        'teaching', 'teacher', 'education', 'professor', 'educator', 'instructor',
        'b.ed', 'bed', 'm.ed', 'med', 'pedagogy', 'academic', 'tutor', 'mentor',
        'classroom', 'curriculum', 'school', 'college', 'university', 'educational'
    ],
    Arts: [
        'music', 'acting', 'actor', 'musician', 'singer', 'dancer', 'performer',
        'artist', 'theater', 'theatre', 'drama', 'film', 'cinema', 'performance',
        'creative arts', 'fine arts', 'performing arts', 'entertainment', 'stage'
    ]
};

/**
 * Analyze user profile and quiz results to determine preferences
 */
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
        console.log('Saved quiz scores:', savedScores);

        // Map the saved scores to our field structure
        quizScores = {
            engineering: savedScores.engineering || 0,
            medical: savedScores.medical || 0,
            defence: savedScores.defence || 0,
            law: savedScores.law || 0,
            teaching: savedScores.teaching || 0,
            arts: savedScores.arts || 0
        };

        console.log('Mapped quiz scores:', quizScores);
    } else {
        // Default scores if no quiz data
        console.log('No quiz scores found, using defaults');
        quizScores.engineering = 70;
        quizScores.medical = 60;
        quizScores.defence = 50;
        quizScores.law = 50;
        quizScores.teaching = 40;
        quizScores.arts = 40;
    }

    // Determine primary and secondary fields based on quiz scores
    const sortedFields = Object.entries(quizScores)
        .sort(([, a], [, b]) => b - a)
        .map(([field]) => field);

    const primaryField = (sortedFields[0] || 'Engineering') as FieldCategory;
    const secondaryField = sortedFields[1] as FieldCategory | undefined;

    console.log('Primary field detected:', primaryField, 'with score:', quizScores[primaryField.toLowerCase() as keyof typeof quizScores]);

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
        primaryField: capitalizeField(primaryField),
        secondaryField: secondaryField ? capitalizeField(secondaryField) : undefined,
        interests,
        skills,
        careerGoals,
        location: user?.location,
        class: user?.class,
        category: user?.category,
        quizScores
    };
}

/**
 * Calculate college match percentage
 */
export function calculateCollegeMatch(
    college: College,
    preferences: UserPreferences
): RecommendationResult {
    let totalScore = 0;
    const reasons: string[] = [];

    // 1. Field Match (40% weight) - CRITICAL: Only show colleges that match the field
    const fieldScore = calculateFieldMatch(
        college.coursesOffered?.map(c => c.name).join(' ') || '',
        preferences.primaryField
    );

    const fieldMatch = fieldScore > 20; // Must have at least 20% field match (reduced for better results)
    totalScore += fieldScore * 0.4;

    if (fieldScore > 70) {
        reasons.push(`Strong ${preferences.primaryField} program offerings`);
    } else if (fieldScore > 40) {
        reasons.push(`Good ${preferences.primaryField} program offerings`);
    }

    // 2. Location Match (15% weight)
    if (preferences.location && college.location) {
        const locationMatch =
            college.location.state?.toLowerCase().includes(preferences.location.toLowerCase()) ||
            college.location.district?.toLowerCase().includes(preferences.location.toLowerCase());

        if (locationMatch) {
            totalScore += 15;
            reasons.push('Located in your preferred area');
        }
    }

    // 3. Course Alignment (20% weight)
    const courseMatches = college.coursesOffered?.filter(course => {
        const courseName = course.name.toLowerCase();
        return preferences.interests.some(interest =>
            courseName.includes(interest.toLowerCase())
        );
    }) || [];

    const courseScore = Math.min((courseMatches.length / Math.max(college.coursesOffered?.length || 1, 1)) * 100, 20);
    totalScore += courseScore;

    if (courseMatches.length > 0) {
        reasons.push(`Offers ${courseMatches.length} courses matching your interests`);
    }

    // 4. Government Institution (10% weight)
    if (college.isGovernment) {
        totalScore += 10;
        reasons.push('Government institution with affordable fees');
    }

    // 5. Facilities (10% weight)
    if (college.facilities && college.facilities.length > 5) {
        totalScore += 10;
        reasons.push(`Excellent facilities (${college.facilities.length} amenities)`);
    }

    // 6. Medium of Instruction (5% weight)
    if (college.medium && college.medium.includes('English')) {
        totalScore += 5;
    }

    return {
        id: college.id,
        matchPercentage: Math.round(Math.min(totalScore, 100)),
        reasons,
        fieldMatch
    };
}

/**
 * Calculate course match percentage
 */
export function calculateCourseMatch(
    course: Course,
    preferences: UserPreferences
): RecommendationResult {
    let totalScore = 0;
    const reasons: string[] = [];

    // 1. Field Match (40% weight)
    const fieldScore = calculateFieldMatch(
        `${course.name} ${course.description}`,
        preferences.primaryField
    );

    const fieldMatch = fieldScore > 20; // Reduced threshold for better results
    totalScore += fieldScore * 0.4;

    if (fieldScore > 70) {
        reasons.push(`Perfect fit for ${preferences.primaryField} field`);
    }

    // 2. Interest Alignment (30% weight)
    const interestMatches = preferences.interests.filter(interest =>
        course.name.toLowerCase().includes(interest.toLowerCase()) ||
        course.description.toLowerCase().includes(interest.toLowerCase())
    );

    const interestScore = Math.min((interestMatches.length / Math.max(preferences.interests.length, 1)) * 100, 30);
    totalScore += interestScore;

    if (interestMatches.length > 0) {
        reasons.push(`Matches ${interestMatches.length} of your interests`);
    }

    // 3. Eligibility (15% weight)
    if (preferences.class && course.eligibility) {
        const eligible = course.eligibility.toLowerCase().includes(preferences.class.toLowerCase());
        if (eligible) {
            totalScore += 15;
            reasons.push('You meet the eligibility criteria');
        }
    }

    // 4. Career Prospects (10% weight)
    if (course.careerProspects && course.careerProspects.length > 0) {
        totalScore += 10;
        reasons.push(`${course.careerProspects.length} career opportunities`);
    }

    // 5. Duration (5% weight)
    const durationMatch = course.duration && parseInt(course.duration) <= 48; // 4 years or less
    if (durationMatch) {
        totalScore += 5;
    }

    return {
        id: course.id,
        matchPercentage: Math.round(Math.min(totalScore, 100)),
        reasons,
        fieldMatch
    };
}

/**
 * Calculate scholarship match percentage
 */
export function calculateScholarshipMatch(
    scholarship: Scholarship,
    preferences: UserPreferences
): RecommendationResult {
    let totalScore = 0;
    const reasons: string[] = [];
    const fieldMatch = true; // Scholarships are generally field-agnostic

    // 1. Eligibility Match (40% weight)
    let eligibilityScore = 0;

    if (preferences.class && scholarship.eligibility?.class) {
        const classMatch = scholarship.eligibility.class.includes(preferences.class);
        if (classMatch) {
            eligibilityScore += 20;
            reasons.push('Matches your academic level');
        }
    }

    if (preferences.category && scholarship.eligibility?.category) {
        const categoryMatch = scholarship.eligibility.category.includes(preferences.category);
        if (categoryMatch) {
            eligibilityScore += 20;
            reasons.push('Matches your category');
        }
    }

    totalScore += eligibilityScore;

    // 2. Amount (25% weight)
    const amountScore = Math.min((scholarship.amount / 100000) * 25, 25);
    totalScore += amountScore;

    if (scholarship.amount >= 50000) {
        reasons.push(`High scholarship amount: ₹${scholarship.amount.toLocaleString()}`);
    }

    // 3. Active Status (20% weight)
    if (scholarship.isActive) {
        totalScore += 20;
        reasons.push('Currently accepting applications');
    }

    // 4. Deadline Urgency (15% weight)
    const daysToDeadline = Math.ceil(
        (scholarship.applicationDeadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysToDeadline > 0 && daysToDeadline <= 30) {
        totalScore += 15;
        reasons.push(`Deadline in ${daysToDeadline} days - Apply soon!`);
    } else if (daysToDeadline > 30) {
        totalScore += 10;
    }

    return {
        id: scholarship.id,
        matchPercentage: Math.round(Math.min(totalScore, 100)),
        reasons,
        fieldMatch
    };
}

/**
 * Calculate career path match percentage
 */
export function calculateCareerMatch(
    careerTitle: string,
    careerDescription: string,
    requiredSkills: string[],
    careerInterests: string[],
    preferences: UserPreferences
): number {
    let totalScore = 0;

    // 1. Field Match (40% weight)
    const fieldScore = calculateFieldMatch(
        `${careerTitle} ${careerDescription}`,
        preferences.primaryField
    );
    totalScore += fieldScore * 0.4;

    // 2. Interest Match (30% weight)
    const interestMatches = careerInterests.filter(careerInt =>
        preferences.interests.some(userInt =>
            careerInt.toLowerCase().includes(userInt.toLowerCase()) ||
            userInt.toLowerCase().includes(careerInt.toLowerCase())
        )
    );
    totalScore += (interestMatches.length / Math.max(careerInterests.length, 1)) * 30;

    // 3. Skills Match (20% weight)
    const skillMatches = requiredSkills.filter(reqSkill =>
        preferences.skills.some(userSkill =>
            reqSkill.toLowerCase().includes(userSkill.toLowerCase()) ||
            userSkill.toLowerCase().includes(reqSkill.toLowerCase())
        )
    );
    totalScore += (skillMatches.length / Math.max(requiredSkills.length, 1)) * 20;

    // 4. Career Goals Match (10% weight)
    const goalMatch = preferences.careerGoals.some(goal =>
        careerTitle.toLowerCase().includes(goal.toLowerCase()) ||
        careerDescription.toLowerCase().includes(goal.toLowerCase())
    );
    if (goalMatch) totalScore += 10;

    return Math.round(Math.min(totalScore, 100));
}

/**
 * Calculate field match score based on keywords
 */
function calculateFieldMatch(text: string, field: FieldCategory): number {
    const textLower = text.toLowerCase();
    const keywords = FIELD_KEYWORDS[field] || [];

    const matchCount = keywords.filter(keyword => textLower.includes(keyword)).length;
    const matchPercentage = (matchCount / keywords.length) * 100;

    return Math.min(matchPercentage, 100);
}

/**
 * Capitalize field name
 */
function capitalizeField(field: string): FieldCategory {
    const capitalized = field.charAt(0).toUpperCase() + field.slice(1).toLowerCase();
    return capitalized as FieldCategory;
}

/**
 * Get field display name with icon
 */
export function getFieldDisplay(field: FieldCategory): { name: string; icon: string; color: string } {
    const displays = {
        Engineering: { name: 'Engineering & Technology', icon: '⚙️', color: 'blue' },
        Medical: { name: 'Medical & Healthcare', icon: '🏥', color: 'red' },
        Defence: { name: 'Defence & Military Services', icon: '🎖️', color: 'green' },
        Law: { name: 'Law & Legal Studies', icon: '⚖️', color: 'slate' },
        Teaching: { name: 'Teaching & Education', icon: '📚', color: 'indigo' },
        Arts: { name: 'Music, Acting & Performing Arts', icon: '🎭', color: 'purple' }
    };

    return displays[field] || displays.Engineering;
}
