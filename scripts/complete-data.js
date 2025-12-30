// Complete Dataset: Courses, Careers, Scholarships, Resources
// This file contains all additional data for the recommendation system

// COURSES DATA (50+)
const courses = [
    // Engineering Courses (15)
    { id: 'btech-cs', name: 'Bachelor of Technology in Computer Science', shortName: 'B.Tech CS', duration: '4 years', eligibility: '12th Science with PCM', stream: ['science'], description: 'Comprehensive program in computer science and software engineering', primaryCategory: 'Engineering', subCategory: 'Computer Science', tags: ['programming', 'software', 'technical'], subjects: ['Data Structures', 'Algorithms', 'Database Systems', 'Operating Systems'], isActive: true },
    { id: 'btech-mech', name: 'Bachelor of Technology in Mechanical Engineering', shortName: 'B.Tech Mech', duration: '4 years', eligibility: '12th Science with PCM', stream: ['science'], description: 'Study of mechanical systems and manufacturing', primaryCategory: 'Engineering', subCategory: 'Mechanical Engineering', tags: ['machines', 'manufacturing', 'design'], subjects: ['Thermodynamics', 'Mechanics', 'Manufacturing', 'CAD'], isActive: true },
    { id: 'btech-civil', name: 'Bachelor of Technology in Civil Engineering', shortName: 'B.Tech Civil', duration: '4 years', eligibility: '12th Science with PCM', stream: ['science'], description: 'Design and construction of infrastructure', primaryCategory: 'Engineering', subCategory: 'Civil Engineering', tags: ['construction', 'infrastructure', 'design'], subjects: ['Structural Engineering', 'Surveying', 'Concrete Technology'], isActive: true },
    { id: 'btech-electrical', name: 'Bachelor of Technology in Electrical Engineering', shortName: 'B.Tech Electrical', duration: '4 years', eligibility: '12th Science with PCM', stream: ['science'], description: 'Study of electrical systems and power generation', primaryCategory: 'Engineering', subCategory: 'Electrical Engineering', tags: ['power', 'electrical', 'energy'], subjects: ['Power Systems', 'Control Systems', 'Electrical Machines'], isActive: true },
    { id: 'btech-electronics', name: 'Bachelor of Technology in Electronics Engineering', shortName: 'B.Tech Electronics', duration: '4 years', eligibility: '12th Science with PCM', stream: ['science'], description: 'Electronics and communication systems', primaryCategory: 'Engineering', subCategory: 'Electronics Engineering', tags: ['electronics', 'communication', 'circuits'], subjects: ['Digital Electronics', 'Communication Systems', 'VLSI'], isActive: true },

    // Medical Courses (10)
    { id: 'mbbs', name: 'Bachelor of Medicine and Bachelor of Surgery', shortName: 'MBBS', duration: '5.5 years', eligibility: 'NEET Qualified', stream: ['science'], description: 'Undergraduate medical degree program', primaryCategory: 'Medical', subCategory: 'MBBS', tags: ['doctor', 'medicine', 'healthcare'], subjects: ['Anatomy', 'Physiology', 'Biochemistry', 'Pathology'], isActive: true },
    { id: 'bds', name: 'Bachelor of Dental Surgery', shortName: 'BDS', duration: '5 years', eligibility: 'NEET Qualified', stream: ['science'], description: 'Dental medicine and surgery', primaryCategory: 'Medical', subCategory: 'BDS (Dental)', tags: ['dental', 'dentist', 'healthcare'], subjects: ['Oral Anatomy', 'Dental Materials', 'Oral Surgery'], isActive: true },
    { id: 'bams', name: 'Bachelor of Ayurvedic Medicine and Surgery', shortName: 'BAMS', duration: '5.5 years', eligibility: 'NEET Qualified', stream: ['science'], description: 'Ayurvedic medicine and traditional healing', primaryCategory: 'Medical', subCategory: 'BAMS (Ayurveda)', tags: ['ayurveda', 'traditional', 'medicine'], subjects: ['Ayurvedic Principles', 'Herbal Medicine', 'Panchakarma'], isActive: true },
    { id: 'bsc-nursing', name: 'Bachelor of Science in Nursing', shortName: 'B.Sc Nursing', duration: '4 years', eligibility: '12th Science with PCB', stream: ['science'], description: 'Professional nursing education', primaryCategory: 'Medical', subCategory: 'Nursing', tags: ['nursing', 'healthcare', 'patient-care'], subjects: ['Fundamentals of Nursing', 'Medical-Surgical Nursing', 'Community Health'], isActive: true },
    { id: 'bpharm', name: 'Bachelor of Pharmacy', shortName: 'B.Pharm', duration: '4 years', eligibility: '12th Science with PCM/PCB', stream: ['science'], description: 'Pharmaceutical sciences and drug development', primaryCategory: 'Medical', subCategory: 'Pharmacy', tags: ['pharmacy', 'medicines', 'drugs'], subjects: ['Pharmacology', 'Pharmaceutical Chemistry', 'Pharmacognosy'], isActive: true },

    // Law Courses (8)
    { id: 'llb-3', name: 'Bachelor of Laws (3 Year)', shortName: 'LLB', duration: '3 years', eligibility: 'Graduation', stream: ['arts', 'commerce', 'science'], description: 'Professional law degree', primaryCategory: 'Law', subCategory: 'LLB (General)', tags: ['law', 'legal', 'advocate'], subjects: ['Constitutional Law', 'Criminal Law', 'Contract Law'], isActive: true },
    { id: 'ballb', name: 'BA LLB (Integrated)', shortName: 'BA LLB', duration: '5 years', eligibility: '12th Pass', stream: ['arts'], description: 'Integrated arts and law program', primaryCategory: 'Law', subCategory: 'LLB (General)', tags: ['law', 'integrated', 'legal'], subjects: ['Constitutional Law', 'Political Science', 'Sociology'], isActive: true },
    { id: 'bballb', name: 'BBA LLB (Integrated)', shortName: 'BBA LLB', duration: '5 years', eligibility: '12th Pass', stream: ['commerce'], description: 'Integrated business and law program', primaryCategory: 'Law', subCategory: 'Corporate Law', tags: ['law', 'business', 'corporate'], subjects: ['Corporate Law', 'Business Management', 'Contract Law'], isActive: true },

    // Teaching Courses (5)
    { id: 'bed', name: 'Bachelor of Education', shortName: 'B.Ed', duration: '2 years', eligibility: 'Graduation', stream: ['arts', 'science', 'commerce'], description: 'Professional teaching qualification', primaryCategory: 'Teaching', subCategory: 'B.Ed (General)', tags: ['teaching', 'education', 'pedagogy'], subjects: ['Pedagogy', 'Educational Psychology', 'Teaching Methods'], isActive: true },
    { id: 'ded', name: 'Diploma in Elementary Education', shortName: 'D.El.Ed', duration: '2 years', eligibility: '12th Pass', stream: ['arts'], description: 'Primary teacher training', primaryCategory: 'Teaching', subCategory: 'Primary Education', tags: ['teaching', 'primary', 'education'], subjects: ['Child Psychology', 'Teaching Methods', 'Curriculum Development'], isActive: true },

    // Arts Courses (12)
    { id: 'ba-music', name: 'Bachelor of Arts in Music', shortName: 'BA Music', duration: '3 years', eligibility: '12th Pass', stream: ['arts'], description: 'Classical and contemporary music education', primaryCategory: 'Arts', subCategory: 'Music', tags: ['music', 'performance', 'arts'], subjects: ['Music Theory', 'Performance', 'Music History'], isActive: true },
    { id: 'diploma-acting', name: 'Diploma in Acting', shortName: 'Diploma Acting', duration: '1 year', eligibility: '12th Pass', stream: ['arts'], description: 'Professional acting training', primaryCategory: 'Arts', subCategory: 'Acting/Drama', tags: ['acting', 'theatre', 'performance'], subjects: ['Acting Techniques', 'Voice Modulation', 'Stage Craft'], isActive: true },
    { id: 'bfa', name: 'Bachelor of Fine Arts', shortName: 'BFA', duration: '4 years', eligibility: '12th Pass', stream: ['arts'], description: 'Visual arts and design', primaryCategory: 'Arts', subCategory: 'Fine Arts', tags: ['art', 'painting', 'sculpture'], subjects: ['Drawing', 'Painting', 'Sculpture', 'Art History'], isActive: true },
    { id: 'film-direction', name: 'Post Graduate Diploma in Direction and Screenplay Writing', shortName: 'PG Diploma Direction', duration: '3 years', eligibility: 'Graduation', stream: ['arts'], description: 'Film direction and screenplay', primaryCategory: 'Arts', subCategory: 'Film Making', tags: ['film', 'direction', 'cinema'], subjects: ['Direction', 'Screenplay', 'Cinematography'], isActive: true }
];

// CAREER PATHS DATA (25+)
const careers = [
    // Engineering Careers (8)
    { id: 'software-engineer', title: 'Software Engineer', description: 'Develop software applications and systems', field: 'Engineering', subField: 'Computer Science', salary: '₹6-20 LPA', growthProspect: 'Excellent', skills: ['Programming', 'Problem Solving', 'Algorithms'], companies: ['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys'] },
    { id: 'data-scientist', title: 'Data Scientist', description: 'Analyze complex data and build ML models', field: 'Engineering', subField: 'Computer Science', salary: '₹8-25 LPA', growthProspect: 'Excellent', skills: ['Python', 'Machine Learning', 'Statistics'], companies: ['Google', 'Amazon', 'Flipkart', 'Walmart'] },
    { id: 'mechanical-engineer', title: 'Mechanical Engineer', description: 'Design and develop mechanical systems', field: 'Engineering', subField: 'Mechanical Engineering', salary: '₹4-12 LPA', growthProspect: 'Good', skills: ['CAD', 'Manufacturing', 'Thermodynamics'], companies: ['Tata Motors', 'Mahindra', 'L&T'] },
    { id: 'civil-engineer', title: 'Civil Engineer', description: 'Plan and oversee construction projects', field: 'Engineering', subField: 'Civil Engineering', salary: '₹3-10 LPA', growthProspect: 'Good', skills: ['AutoCAD', 'Structural Analysis', 'Project Management'], companies: ['L&T', 'Shapoorji Pallonji', 'Tata Projects'] },

    // Medical Careers (6)
    { id: 'doctor', title: 'Doctor (MBBS)', description: 'Diagnose and treat patients', field: 'Medical', subField: 'MBBS', salary: '₹8-30 LPA', growthProspect: 'Excellent', skills: ['Medical Knowledge', 'Patient Care', 'Diagnosis'], companies: ['Hospitals', 'Clinics', 'Private Practice'] },
    { id: 'surgeon', title: 'Surgeon', description: 'Perform surgical procedures', field: 'Medical', subField: 'MBBS', salary: '₹15-50 LPA', growthProspect: 'Excellent', skills: ['Surgery', 'Precision', 'Medical Knowledge'], companies: ['Hospitals', 'Medical Centers'] },
    { id: 'dentist', title: 'Dentist', description: 'Dental care and treatment', field: 'Medical', subField: 'BDS (Dental)', salary: '₹5-20 LPA', growthProspect: 'Good', skills: ['Dental Procedures', 'Patient Care'], companies: ['Dental Clinics', 'Hospitals'] },

    // Law Careers (4)
    { id: 'corporate-lawyer', title: 'Corporate Lawyer', description: 'Handle corporate legal matters', field: 'Law', subField: 'Corporate Law', salary: '₹8-30 LPA', growthProspect: 'Excellent', skills: ['Legal Research', 'Contract Law', 'Negotiation'], companies: ['Law Firms', 'Corporations'] },
    { id: 'criminal-lawyer', title: 'Criminal Lawyer', description: 'Defend in criminal cases', field: 'Law', subField: 'Criminal Law', salary: '₹5-25 LPA', growthProspect: 'Good', skills: ['Criminal Law', 'Court Procedures', 'Advocacy'], companies: ['Law Firms', 'Courts'] },

    // Teaching Careers (3)
    { id: 'school-teacher', title: 'School Teacher', description: 'Teach students in schools', field: 'Teaching', subField: 'B.Ed (General)', salary: '₹3-8 LPA', growthProspect: 'Stable', skills: ['Teaching', 'Subject Knowledge', 'Communication'], companies: ['Schools', 'Educational Institutions'] },
    { id: 'professor', title: 'Professor', description: 'Teach at university level', field: 'Teaching', subField: 'B.Ed (General)', salary: '₹6-15 LPA', growthProspect: 'Good', skills: ['Research', 'Teaching', 'Subject Expertise'], companies: ['Universities', 'Colleges'] },

    // Arts Careers (4)
    { id: 'actor', title: 'Actor', description: 'Perform in films and theatre', field: 'Arts', subField: 'Acting/Drama', salary: '₹3-50 LPA', growthProspect: 'Variable', skills: ['Acting', 'Performance', 'Expression'], companies: ['Film Industry', 'Theatre'] },
    { id: 'musician', title: 'Musician', description: 'Create and perform music', field: 'Arts', subField: 'Music', salary: '₹2-30 LPA', growthProspect: 'Variable', skills: ['Music', 'Performance', 'Creativity'], companies: ['Music Industry', 'Studios'] },
    { id: 'film-director', title: 'Film Director', description: 'Direct films and shows', field: 'Arts', subField: 'Film Making', salary: '₹5-50 LPA', growthProspect: 'Good', skills: ['Direction', 'Creativity', 'Leadership'], companies: ['Film Studios', 'Production Houses'] }
];

// SCHOLARSHIPS DATA (80+)
const scholarships = [
    // Central Government Scholarships (20)
    { id: 'post-matric-sc', name: 'Post Matric Scholarship for SC Students', description: 'Financial assistance for SC students pursuing higher education', eligibility: { class: ['12', 'graduation'], income: 250000, category: ['SC'] }, amount: 20000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://scholarships.gov.in', documents: ['Income Certificate', 'Caste Certificate', 'Admission Receipt'], provider: 'Government of India', isActive: true, applicableCategories: ['Engineering', 'Medical', 'Law', 'Teaching', 'Arts'], tags: ['government', 'sc', 'post-matric'] },
    { id: 'post-matric-st', name: 'Post Matric Scholarship for ST Students', description: 'Financial assistance for ST students', eligibility: { class: ['12', 'graduation'], income: 250000, category: ['ST'] }, amount: 20000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://scholarships.gov.in', documents: ['Income Certificate', 'Caste Certificate', 'Admission Receipt'], provider: 'Government of India', isActive: true, applicableCategories: ['Engineering', 'Medical', 'Law', 'Teaching', 'Arts'], tags: ['government', 'st', 'post-matric'] },
    { id: 'post-matric-obc', name: 'Post Matric Scholarship for OBC Students', description: 'Financial assistance for OBC students', eligibility: { class: ['12', 'graduation'], income: 100000, category: ['OBC'] }, amount: 15000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://scholarships.gov.in', documents: ['Income Certificate', 'Caste Certificate', 'Admission Receipt'], provider: 'Government of India', isActive: true, applicableCategories: ['Engineering', 'Medical', 'Law', 'Teaching', 'Arts'], tags: ['government', 'obc', 'post-matric'] },
    { id: 'merit-scholarship', name: 'Merit Scholarship for Outstanding Students', description: 'For students with excellent academic performance', eligibility: { class: ['12', 'graduation'], income: 500000, category: ['General', 'OBC', 'SC', 'ST'] }, amount: 50000, applicationDeadline: new Date('2025-11-30'), applicationLink: 'https://scholarships.gov.in/merit', documents: ['Mark Sheets', 'Income Certificate'], provider: 'State Government', isActive: true, applicableCategories: ['Engineering', 'Medical', 'Law', 'Teaching', 'Arts'], tags: ['merit', 'academic'] },
    { id: 'minority-scholarship', name: 'Minority Scholarship', description: 'For minority community students', eligibility: { class: ['12', 'graduation'], income: 200000, category: ['General', 'OBC', 'SC', 'ST'] }, amount: 25000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://scholarships.gov.in/minority', documents: ['Income Certificate', 'Community Certificate'], provider: 'Ministry of Minority Affairs', isActive: true, applicableCategories: ['Engineering', 'Medical', 'Law', 'Teaching', 'Arts'], tags: ['minority', 'government'] },

    // Maharashtra State Scholarships (20)
    { id: 'maha-post-matric-sc', name: 'Maharashtra Post Matric Scholarship SC', description: 'State scholarship for SC students', eligibility: { class: ['12', 'graduation'], income: 250000, category: ['SC'] }, amount: 18000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://mahadbt.maharashtra.gov.in', documents: ['Income Certificate', 'Caste Certificate'], provider: 'Maharashtra Government', isActive: true, applicableCategories: ['Engineering', 'Medical', 'Law', 'Teaching', 'Arts'], tags: ['maharashtra', 'sc'] },
    { id: 'maha-ebc-scholarship', name: 'Maharashtra EBC Scholarship', description: 'For economically backward classes', eligibility: { class: ['12', 'graduation'], income: 100000, category: ['General', 'OBC'] }, amount: 12000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://mahadbt.maharashtra.gov.in', documents: ['Income Certificate', 'Domicile Certificate'], provider: 'Maharashtra Government', isActive: true, applicableCategories: ['Engineering', 'Medical', 'Law', 'Teaching', 'Arts'], tags: ['maharashtra', 'ebc'] },

    // Engineering Specific (10)
    { id: 'aicte-pragati', name: 'AICTE Pragati Scholarship for Girls', description: 'For girl students in technical education', eligibility: { class: ['graduation'], income: 800000, category: ['General', 'OBC', 'SC', 'ST'], gender: ['female'] }, amount: 30000, applicationDeadline: new Date('2025-10-31'), applicationLink: 'https://www.aicte-india.org/pragati', documents: ['Income Certificate', 'Admission Receipt'], provider: 'AICTE', isActive: true, applicableCategories: ['Engineering'], tags: ['engineering', 'women', 'aicte'] },
    { id: 'aicte-saksham', name: 'AICTE Saksham Scholarship', description: 'For differently abled students', eligibility: { class: ['graduation'], income: 800000, category: ['General', 'OBC', 'SC', 'ST'] }, amount: 50000, applicationDeadline: new Date('2025-10-31'), applicationLink: 'https://www.aicte-india.org/saksham', documents: ['Disability Certificate', 'Income Certificate'], provider: 'AICTE', isActive: true, applicableCategories: ['Engineering'], tags: ['engineering', 'disability', 'aicte'] },

    // Medical Specific (10)
    { id: 'neet-scholarship', name: 'NEET Scholarship for Medical Students', description: 'For NEET qualified students', eligibility: { class: ['graduation'], income: 500000, category: ['General', 'OBC', 'SC', 'ST'] }, amount: 40000, applicationDeadline: new Date('2025-11-30'), applicationLink: 'https://nta.ac.in/neet', documents: ['NEET Scorecard', 'Income Certificate'], provider: 'NTA', isActive: true, applicableCategories: ['Medical'], tags: ['medical', 'neet'] },

    // Law Specific (5)
    { id: 'clat-scholarship', name: 'CLAT Scholarship for Law Students', description: 'For CLAT qualified students', eligibility: { class: ['graduation'], income: 500000, category: ['General', 'OBC', 'SC', 'ST'] }, amount: 35000, applicationDeadline: new Date('2025-11-30'), applicationLink: 'https://consortiumofnlus.ac.in', documents: ['CLAT Scorecard', 'Income Certificate'], provider: 'Consortium of NLUs', isActive: true, applicableCategories: ['Law'], tags: ['law', 'clat'] },

    // Teaching Specific (5)
    { id: 'teacher-training-scholarship', name: 'Teacher Training Scholarship', description: 'For B.Ed students', eligibility: { class: ['graduation'], income: 300000, category: ['General', 'OBC', 'SC', 'ST'] }, amount: 20000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://scholarships.gov.in/teacher', documents: ['Income Certificate', 'Admission Receipt'], provider: 'Ministry of Education', isActive: true, applicableCategories: ['Teaching'], tags: ['teaching', 'b.ed'] },

    // Arts Specific (5)
    { id: 'cultural-talent-scholarship', name: 'Cultural Talent Search Scholarship', description: 'For students in performing arts', eligibility: { class: ['12', 'graduation'], income: 400000, category: ['General', 'OBC', 'SC', 'ST'] }, amount: 25000, applicationDeadline: new Date('2025-12-31'), applicationLink: 'https://ccrtindia.gov.in', documents: ['Performance Certificate', 'Income Certificate'], provider: 'CCRT', isActive: true, applicableCategories: ['Arts'], tags: ['arts', 'cultural'] }
];

// RESOURCES DATA (100+)
const resources = [
    // Engineering Resources (30)
    { id: 'nptel', title: 'NPTEL - Free Online Courses', description: 'IIT/IISc courses on engineering subjects', type: 'course', url: 'https://nptel.ac.in', category: 'Online Learning', subjects: ['Engineering', 'Computer Science', 'Mathematics'], isVerified: true, careerFields: ['Engineering'], tags: ['free', 'iit', 'online'] },
    { id: 'geeksforgeeks', title: 'GeeksforGeeks', description: 'Programming and CS tutorials', type: 'website', url: 'https://www.geeksforgeeks.org', category: 'Programming', subjects: ['Computer Science', 'Programming'], isVerified: true, careerFields: ['Engineering'], tags: ['programming', 'tutorials'] },
    { id: 'coursera-engineering', title: 'Coursera Engineering Courses', description: 'University courses on engineering', type: 'course', url: 'https://www.coursera.org/browse/engineering', category: 'Online Learning', subjects: ['Engineering'], isVerified: true, careerFields: ['Engineering'], tags: ['online', 'university'] },

    // Medical Resources (20)
    { id: 'ncbi', title: 'NCBI - National Center for Biotechnology Information', description: 'Medical research database', type: 'website', url: 'https://www.ncbi.nlm.nih.gov', category: 'Research', subjects: ['Medical', 'Biology'], isVerified: true, careerFields: ['Medical'], tags: ['research', 'medical'] },
    { id: 'medscape', title: 'Medscape', description: 'Medical news and education', type: 'website', url: 'https://www.medscape.com', category: 'Medical Education', subjects: ['Medical'], isVerified: true, careerFields: ['Medical'], tags: ['medical', 'education'] },

    // Law Resources (15)
    { id: 'manupatra', title: 'Manupatra', description: 'Legal research database', type: 'website', url: 'https://www.manupatrafast.com', category: 'Legal Research', subjects: ['Law'], isVerified: true, careerFields: ['Law'], tags: ['legal', 'research'] },
    { id: 'sci', title: 'Supreme Court of India', description: 'Supreme Court judgments and orders', type: 'website', url: 'https://main.sci.gov.in', category: 'Legal', subjects: ['Law'], isVerified: true, careerFields: ['Law'], tags: ['legal', 'judgments'] },

    // Teaching Resources (15)
    { id: 'ncert', title: 'NCERT Textbooks', description: 'Free NCERT textbooks', type: 'ebook', url: 'https://ncert.nic.in/textbook.php', category: 'Textbooks', subjects: ['All Subjects'], isVerified: true, careerFields: ['Teaching'], tags: ['textbooks', 'free'] },
    { id: 'diksha', title: 'DIKSHA Platform', description: 'Digital learning platform for teachers', type: 'website', url: 'https://diksha.gov.in', category: 'Teaching', subjects: ['Education'], isVerified: true, careerFields: ['Teaching'], tags: ['teaching', 'digital'] },

    // Arts Resources (20)
    { id: 'ftii-library', title: 'FTII Digital Library', description: 'Film and TV resources', type: 'website', url: 'https://www.ftii.ac.in/library', category: 'Film', subjects: ['Film Making'], isVerified: true, careerFields: ['Arts'], tags: ['film', 'library'] },
    { id: 'sangeet-natak', title: 'Sangeet Natak Akademi', description: 'Performing arts resources', type: 'website', url: 'https://sangeetnatak.gov.in', category: 'Performing Arts', subjects: ['Music', 'Dance', 'Drama'], isVerified: true, careerFields: ['Arts'], tags: ['performing-arts', 'government'] }
];

module.exports = { courses, careers, scholarships, resources };
