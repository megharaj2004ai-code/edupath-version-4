// Category Type Definitions for EduPath Pro Recommendation System

export type CareerField =
    | 'Engineering'
    | 'Medical'
    | 'Defence'
    | 'Law'
    | 'Teaching'
    | 'Arts';

export type EngineeringSubCategory =
    | 'Computer Science'
    | 'Mechanical Engineering'
    | 'Civil Engineering'
    | 'Electrical Engineering'
    | 'Electronics Engineering'
    | 'Chemical Engineering'
    | 'Aerospace Engineering'
    | 'Biotechnology'
    | 'Information Technology';

export type MedicalSubCategory =
    | 'MBBS'
    | 'BDS (Dental)'
    | 'BAMS (Ayurveda)'
    | 'BHMS (Homeopathy)'
    | 'Nursing'
    | 'Pharmacy'
    | 'Physiotherapy'
    | 'Veterinary Science'
    | 'Medical Research';

export type DefenceSubCategory =
    | 'Army'
    | 'Navy'
    | 'Air Force'
    | 'Paramilitary'
    | 'Coast Guard'
    | 'Military Engineering'
    | 'Defence Research';

export type LawSubCategory =
    | 'LLB (General)'
    | 'Corporate Law'
    | 'Criminal Law'
    | 'Constitutional Law'
    | 'International Law'
    | 'Cyber Law'
    | 'Intellectual Property Law';

export type TeachingSubCategory =
    | 'B.Ed (General)'
    | 'Primary Education'
    | 'Secondary Education'
    | 'Special Education'
    | 'Educational Administration'
    | 'Subject Specialist';

export type ArtsSubCategory =
    | 'Music'
    | 'Acting/Drama'
    | 'Dance'
    | 'Fine Arts'
    | 'Film Making'
    | 'Photography'
    | 'Graphic Design'
    | 'Animation';

export type SubCategory =
    | EngineeringSubCategory
    | MedicalSubCategory
    | DefenceSubCategory
    | LawSubCategory
    | TeachingSubCategory
    | ArtsSubCategory;

// Category metadata for display and filtering
export interface CategoryMetadata {
    field: CareerField;
    name: string;
    icon: string;
    color: string;
    description: string;
    subCategories: SubCategory[];
    commonTags: string[];
}

// Predefined category metadata
export const CATEGORY_METADATA: Record<CareerField, CategoryMetadata> = {
    Engineering: {
        field: 'Engineering',
        name: 'Engineering & Technology',
        icon: '⚙️',
        color: 'blue',
        description: 'Build technology, machines, and innovative solutions',
        subCategories: [
            'Computer Science',
            'Mechanical Engineering',
            'Civil Engineering',
            'Electrical Engineering',
            'Electronics Engineering'
        ] as SubCategory[],
        commonTags: ['technical', 'problem-solving', 'innovation', 'mathematics', 'science']
    },
    Medical: {
        field: 'Medical',
        name: 'Medical & Healthcare',
        icon: '🏥',
        color: 'red',
        description: 'Heal people and advance medical science',
        subCategories: [
            'MBBS',
            'BDS (Dental)',
            'Nursing',
            'Pharmacy',
            'Physiotherapy'
        ] as SubCategory[],
        commonTags: ['healthcare', 'patient care', 'biology', 'medicine', 'healing']
    },
    Defence: {
        field: 'Defence',
        name: 'Defence & Military Services',
        icon: '🎖️',
        color: 'green',
        description: 'Serve and protect the nation',
        subCategories: [
            'Army',
            'Navy',
            'Air Force',
            'Paramilitary'
        ] as SubCategory[],
        commonTags: ['military', 'service', 'discipline', 'leadership', 'patriotic']
    },
    Law: {
        field: 'Law',
        name: 'Law & Legal Studies',
        icon: '⚖️',
        color: 'slate',
        description: 'Uphold justice and practice law',
        subCategories: [
            'LLB (General)',
            'Corporate Law',
            'Criminal Law',
            'Constitutional Law'
        ] as SubCategory[],
        commonTags: ['legal', 'justice', 'advocacy', 'rights', 'constitution']
    },
    Teaching: {
        field: 'Teaching',
        name: 'Teaching & Education',
        icon: '📚',
        color: 'indigo',
        description: 'Shape minds and share knowledge',
        subCategories: [
            'B.Ed (General)',
            'Primary Education',
            'Secondary Education',
            'Special Education'
        ] as SubCategory[],
        commonTags: ['education', 'teaching', 'mentoring', 'pedagogy', 'learning']
    },
    Arts: {
        field: 'Arts',
        name: 'Music, Acting & Performing Arts',
        icon: '🎭',
        color: 'purple',
        description: 'Express creativity through performance',
        subCategories: [
            'Music',
            'Acting/Drama',
            'Dance',
            'Fine Arts',
            'Film Making'
        ] as SubCategory[],
        commonTags: ['creative', 'performance', 'artistic', 'entertainment', 'expression']
    }
};

// Helper function to get category metadata
export function getCategoryMetadata(field: CareerField): CategoryMetadata {
    return CATEGORY_METADATA[field];
}

// Helper function to get all sub-categories for a field
export function getSubCategories(field: CareerField): SubCategory[] {
    return CATEGORY_METADATA[field].subCategories;
}

// Helper function to validate if a sub-category belongs to a field
export function isValidSubCategory(field: CareerField, subCategory: string): boolean {
    return CATEGORY_METADATA[field].subCategories.includes(subCategory as SubCategory);
}
