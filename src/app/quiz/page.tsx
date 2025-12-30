'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Brain,
  ArrowRight,
  ArrowLeft,
  Clock,
  Star,
  CheckCircle,
  TrendingUp,
  BookOpen,
  Users,
  Target,
  Building2,
  Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, setDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Quiz questions data - 25 engaging questions covering 6 career fields
const quizQuestions = [
  {
    id: 'q1',
    question: 'Imagine it\'s 2035. You\'re being interviewed about your biggest achievement. What story are you telling?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'engineering', label: 'How I built technology that transformed millions of lives', score: { engineering: 10 } },
      { value: 'medical', label: 'How I saved countless lives and revolutionized healthcare', score: { medical: 10 } },
      { value: 'defence', label: 'How I protected my nation during a critical moment in history', score: { defence: 10 } },
      { value: 'law', label: 'How I fought for justice and changed unfair laws', score: { law: 10 } },
      { value: 'teaching', label: 'How my students went on to change the world', score: { teaching: 10 } },
      { value: 'arts', label: 'How my art inspired and moved millions of people', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 5
  },
  {
    id: 'q2',
    question: 'You wake up tomorrow with a superpower to master any field instantly. What would you choose?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'math-physics', label: 'Understanding how everything in the universe works (Physics & Math)', score: { engineering: 8, defence: 2 } },
      { value: 'biology-chemistry', label: 'Knowing how to heal any disease or condition (Biology & Medicine)', score: { medical: 10 } },
      { value: 'history-civics', label: 'Understanding all of human history and governance (History & Civics)', score: { law: 7, teaching: 3 } },
      { value: 'physical-education', label: 'Achieving peak human physical and mental performance', score: { defence: 8, teaching: 2 } },
      { value: 'languages-literature', label: 'Mastering every language and form of communication', score: { teaching: 7, law: 3 } },
      { value: 'music-arts', label: 'Creating art that moves people to tears', score: { arts: 10 } }
    ],
    category: 'academic',
    weight: 4
  },
  {
    id: 'q3',
    question: 'A major crisis hits your city. What role do you naturally step into?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'technical', label: 'Setting up emergency communication systems and infrastructure', score: { engineering: 10 } },
      { value: 'health', label: 'Organizing medical camps and treating the injured', score: { medical: 10 } },
      { value: 'security', label: 'Coordinating security and ensuring everyone\'s safety', score: { defence: 10 } },
      { value: 'legal', label: 'Ensuring rights are protected and resources distributed fairly', score: { law: 10 } },
      { value: 'educational', label: 'Keeping people informed and helping them understand the situation', score: { teaching: 10 } },
      { value: 'creative', label: 'Keeping morale high and bringing people together through art', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 5
  },
  {
    id: 'q4',
    question: 'Fast forward 10 years. Where do you see yourself spending most of your time?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'tech-lab', label: 'In a cutting-edge lab or tech hub, building the future', score: { engineering: 10 } },
      { value: 'hospital', label: 'In hospitals or clinics, making a difference in people\'s lives', score: { medical: 10 } },
      { value: 'military-base', label: 'On the frontlines or strategic centers, serving my country', score: { defence: 10 } },
      { value: 'courtroom', label: 'In courtrooms or chambers, fighting for what\'s right', score: { law: 10 } },
      { value: 'classroom', label: 'In classrooms or with students, shaping the next generation', score: { teaching: 10 } },
      { value: 'stage-studio', label: 'On stages or in studios, creating and performing', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 4
  },
  {
    id: 'q5',
    question: 'It\'s Sunday morning. You have the whole day free. What sounds most exciting?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'coding-building', label: 'Building something new - a robot, app, or solving a complex puzzle', score: { engineering: 9, defence: 1 } },
      { value: 'volunteering-health', label: 'Volunteering at a health camp or helping people in need', score: { medical: 10 } },
      { value: 'fitness-discipline', label: 'Intense workout, martial arts, or pushing my physical limits', score: { defence: 10 } },
      { value: 'reading-law', label: 'Reading about social issues, rights, and how to make change', score: { law: 10 } },
      { value: 'tutoring', label: 'Teaching someone something new or mentoring younger kids', score: { teaching: 10 } },
      { value: 'performing', label: 'Practicing music, dance, acting, or creating art', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 4
  },
  {
    id: 'q6',
    question: 'What drives you out of bed every morning? What makes you feel truly alive?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'innovation', label: 'The thrill of creating something that never existed before', score: { engineering: 10 } },
      { value: 'saving-lives', label: 'Knowing I can save lives and reduce suffering', score: { medical: 10 } },
      { value: 'serving-nation', label: 'The honor of serving and protecting my country', score: { defence: 10 } },
      { value: 'justice', label: 'Fighting injustice and standing up for what\'s right', score: { law: 10 } },
      { value: 'impact-education', label: 'Seeing people learn, grow, and reach their potential', score: { teaching: 10 } },
      { value: 'artistic-expression', label: 'Expressing myself and connecting with people through art', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 5
  },
  {
    id: 'q7',
    question: 'If you could master 3 skills over the next 5 years, which would you choose?',
    type: 'checkbox' as const,
    options: [
      { value: 'programming-design', label: 'Advanced programming, AI, and system design', score: { engineering: 8 } },
      { value: 'medical-diagnosis', label: 'Medical diagnosis, surgery, and patient care', score: { medical: 8 } },
      { value: 'tactical-leadership', label: 'Strategic thinking, leadership under pressure, and tactical planning', score: { defence: 8 } },
      { value: 'legal-research', label: 'Legal research, argumentation, and policy making', score: { law: 8 } },
      { value: 'communication-mentoring', label: 'Public speaking, mentoring, and inspiring others', score: { teaching: 8 } },
      { value: 'performance-creativity', label: 'Performance arts, creative expression, and storytelling', score: { arts: 8 } }
    ],
    category: 'skills',
    weight: 4
  },
  {
    id: 'q8',
    question: 'Your team faces an unexpected crisis with hours to solve it. What\'s your instinct?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'analyze-solve', label: 'Break down the problem systematically and engineer a solution', score: { engineering: 9, law: 1 } },
      { value: 'immediate-care', label: 'Jump into action immediately to help whoever needs it most', score: { medical: 10 } },
      { value: 'command-lead', label: 'Take charge, organize the team, and execute with discipline', score: { defence: 10 } },
      { value: 'research-facts', label: 'Gather all facts first, understand the situation completely', score: { law: 9, teaching: 1 } },
      { value: 'calm-explain', label: 'Keep everyone calm and make sure they understand what\'s happening', score: { teaching: 10 } },
      { value: 'creative-adapt', label: 'Think outside the box and improvise creative solutions', score: { arts: 10 } }
    ],
    category: 'personality',
    weight: 4
  },
  {
    id: 'q9',
    question: 'What kind of responsibility would make you feel most fulfilled?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'infrastructure', label: 'Building systems and infrastructure that last for generations', score: { engineering: 10 } },
      { value: 'patient-care', label: 'Being responsible for people\'s health and wellbeing', score: { medical: 10 } },
      { value: 'national-security', label: 'Protecting my nation and its people from threats', score: { defence: 10 } },
      { value: 'upholding-law', label: 'Ensuring justice is served and rights are protected', score: { law: 10 } },
      { value: 'student-development', label: 'Shaping young minds and their future success', score: { teaching: 10 } },
      { value: 'entertaining-inspiring', label: 'Inspiring and bringing joy to people through my work', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 5
  },
  {
    id: 'q10',
    question: 'Close your eyes. Imagine your proudest moment. What are you doing?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'design-app', label: 'Launching a product that millions of people use daily', score: { engineering: 10 } },
      { value: 'perform-surgery', label: 'Successfully completing a life-saving procedure', score: { medical: 10 } },
      { value: 'lead-mission', label: 'Leading my team through a critical mission successfully', score: { defence: 10 } },
      { value: 'win-case', label: 'Winning a case that changes lives and sets a precedent', score: { law: 10 } },
      { value: 'inspire-students', label: 'Watching my students achieve their dreams', score: { teaching: 10 } },
      { value: 'perform-stage', label: 'Performing to a standing ovation from thousands', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 5
  },
  {
    id: 'q11',
    question: 'What would make you feel like your work truly matters?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'problem-solving', label: 'Solving problems that seemed impossible to others', score: { engineering: 10 } },
      { value: 'helping-healing', label: 'Healing people and giving them a second chance at life', score: { medical: 10 } },
      { value: 'discipline-honor', label: 'Serving with honor and being part of something bigger', score: { defence: 10 } },
      { value: 'truth-justice', label: 'Standing up for truth and ensuring justice prevails', score: { law: 10 } },
      { value: 'knowledge-sharing', label: 'Passing on knowledge and wisdom to the next generation', score: { teaching: 10 } },
      { value: 'creativity-passion', label: 'Creating something beautiful that touches people\'s hearts', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 5
  },
  {
    id: 'q12',
    question: 'How do you naturally absorb and master new things?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'hands-on-experiment', label: 'By getting my hands dirty - building, experimenting, breaking things', score: { engineering: 9, medical: 1 } },
      { value: 'observation-practice', label: 'By watching experts and practicing until I perfect it', score: { medical: 9, teaching: 1 } },
      { value: 'structured-training', label: 'Through disciplined, structured training and repetition', score: { defence: 10 } },
      { value: 'reading-analysis', label: 'By reading everything about it and analyzing deeply', score: { law: 9, teaching: 1 } },
      { value: 'discussion-teaching', label: 'By discussing with others and teaching what I learn', score: { teaching: 10 } },
      { value: 'creative-exploration', label: 'By exploring creatively and finding my own unique approach', score: { arts: 10 } }
    ],
    category: 'learning',
    weight: 3
  },
  {
    id: 'q13',
    question: 'Your friends would describe you as someone who is...',
    type: 'multiple-choice' as const,
    options: [
      { value: 'logical-analytical', label: 'Logical, analytical, and always figuring out how things work', score: { engineering: 8, law: 2 } },
      { value: 'compassionate-caring', label: 'Compassionate, caring, and always there when someone needs help', score: { medical: 9, teaching: 1 } },
      { value: 'disciplined-brave', label: 'Disciplined, brave, and never backs down from a challenge', score: { defence: 10 } },
      { value: 'argumentative-rational', label: 'Rational, persuasive, and stands up for what\'s fair', score: { law: 10 } },
      { value: 'patient-nurturing', label: 'Patient, nurturing, and great at explaining things', score: { teaching: 10 } },
      { value: 'expressive-creative', label: 'Expressive, creative, and brings energy to everything', score: { arts: 10 } }
    ],
    category: 'personality',
    weight: 4
  },
  {
    id: 'q14',
    question: 'If you could fix one major problem in India, what would it be?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'tech-advancement', label: 'Making India a global leader in technology and innovation', score: { engineering: 10 } },
      { value: 'health-improvement', label: 'Ensuring quality healthcare is accessible to every Indian', score: { medical: 10 } },
      { value: 'national-protection', label: 'Strengthening our borders and national security', score: { defence: 10 } },
      { value: 'legal-reform', label: 'Reforming our legal system to ensure quick, fair justice', score: { law: 10 } },
      { value: 'education-empowerment', label: 'Providing quality education to every child in India', score: { teaching: 10 } },
      { value: 'cultural-enrichment', label: 'Preserving and promoting India\'s rich cultural heritage', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 5
  },
  {
    id: 'q15',
    question: 'What work environment brings out your best self?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'independent-project', label: 'Working independently on challenging technical projects', score: { engineering: 9, arts: 1 } },
      { value: 'patient-interaction', label: 'Direct interaction with people who need my help', score: { medical: 9, law: 1 } },
      { value: 'team-hierarchy', label: 'Structured team with clear roles and strong leadership', score: { defence: 10 } },
      { value: 'research-advocacy', label: 'Research-focused work that drives change and advocacy', score: { law: 9, teaching: 1 } },
      { value: 'collaborative-teaching', label: 'Collaborative environment where I can mentor and guide', score: { teaching: 10 } },
      { value: 'creative-flexible', label: 'Creative freedom with flexible schedules and self-expression', score: { arts: 10 } }
    ],
    category: 'personality',
    weight: 4
  },
  {
    id: 'q16',
    question: 'Which path of learning excites you the most for your future?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'engineering-degree', label: 'Engineering & Technology - Building the future', score: { engineering: 10 } },
      { value: 'medical-degree', label: 'Medicine & Healthcare - Saving lives and healing', score: { medical: 10 } },
      { value: 'military-academy', label: 'Military Training - Serving and protecting the nation', score: { defence: 10 } },
      { value: 'law-degree', label: 'Law & Justice - Fighting for rights and fairness', score: { law: 10 } },
      { value: 'education-degree', label: 'Education & Teaching - Shaping future generations', score: { teaching: 10 } },
      { value: 'arts-degree', label: 'Arts & Performance - Creating and inspiring through art', score: { arts: 10 } }
    ],
    category: 'academic',
    weight: 5
  },
  {
    id: 'q17',
    question: 'Whose journey inspires you to dream bigger?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'tech-innovator', label: 'Innovators like Elon Musk, Steve Jobs, or Sundar Pichai', score: { engineering: 10 } },
      { value: 'doctor-scientist', label: 'Medical pioneers and researchers who cure diseases', score: { medical: 10 } },
      { value: 'military-leader', label: 'Military heroes and leaders who protect nations', score: { defence: 10 } },
      { value: 'lawyer-activist', label: 'Lawyers and activists who fight for justice', score: { law: 10 } },
      { value: 'educator-mentor', label: 'Great teachers and educators who transform lives', score: { teaching: 10 } },
      { value: 'artist-performer', label: 'Artists, musicians, and performers who move millions', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 4
  },
  {
    id: 'q18',
    question: 'What content makes you lose track of time when you\'re consuming it?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'tech-science', label: 'Tech reviews, science documentaries, innovation stories', score: { engineering: 10 } },
      { value: 'medical-health', label: 'Medical breakthroughs, health science, human biology', score: { medical: 10 } },
      { value: 'military-history', label: 'Military strategy, war history, defense technology', score: { defence: 10 } },
      { value: 'law-politics', label: 'Legal cases, politics, social justice movements', score: { law: 10 } },
      { value: 'education-psychology', label: 'Psychology, learning methods, educational content', score: { teaching: 10 } },
      { value: 'arts-culture', label: 'Music, movies, art, cultural performances', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 3
  },
  {
    id: 'q19',
    question: 'Describe your ideal workday 5 years from now. What are you doing?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'designing-coding', label: 'Designing innovative solutions and building cutting-edge systems', score: { engineering: 10 } },
      { value: 'treating-patients', label: 'Diagnosing complex cases and treating patients', score: { medical: 10 } },
      { value: 'training-operations', label: 'Leading operations, training teams, strategic planning', score: { defence: 10 } },
      { value: 'cases-court', label: 'Preparing cases, court arguments, fighting for clients', score: { law: 10 } },
      { value: 'teaching-planning', label: 'Teaching passionate students and creating impactful lessons', score: { teaching: 10 } },
      { value: 'practicing-performing', label: 'Creating art, practicing, and performing for audiences', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 4
  },
  {
    id: 'q20',
    question: 'When you\'re 60 and looking back at your life, what would make you smile the most?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'invention', label: 'Knowing I invented something that changed how people live', score: { engineering: 10 } },
      { value: 'cure-disease', label: 'Remembering the lives I saved and the suffering I prevented', score: { medical: 10 } },
      { value: 'defend-nation', label: 'The pride of having served and protected my country', score: { defence: 10 } },
      { value: 'landmark-judgment', label: 'The landmark cases I won that brought justice to many', score: { law: 10 } },
      { value: 'student-success', label: 'Seeing my students succeed and make their own impact', score: { teaching: 10 } },
      { value: 'award-recognition', label: 'The art I created that still inspires people', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 5
  },
  {
    id: 'q21',
    question: 'Which challenge would you actually enjoy tackling?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'complex-system', label: 'Debugging a complex system that everyone else gave up on', score: { engineering: 10 } },
      { value: 'rare-condition', label: 'Diagnosing a rare condition and finding the right treatment', score: { medical: 10 } },
      { value: 'tactical-operation', label: 'Planning and executing a high-stakes tactical operation', score: { defence: 10 } },
      { value: 'difficult-case', label: 'Taking on a difficult case that seems impossible to win', score: { law: 10 } },
      { value: 'difficult-student', label: 'Helping a struggling student discover their potential', score: { teaching: 10 } },
      { value: 'perfect-performance', label: 'Perfecting a performance that gives people goosebumps', score: { arts: 10 } }
    ],
    category: 'interest',
    weight: 4
  },
  {
    id: 'q22',
    question: 'Who would you want as your colleagues and teammates?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'engineers-developers', label: 'Brilliant engineers, developers, and innovators', score: { engineering: 10 } },
      { value: 'doctors-nurses', label: 'Dedicated doctors, nurses, and healthcare professionals', score: { medical: 10 } },
      { value: 'soldiers-officers', label: 'Brave soldiers, officers, and strategic leaders', score: { defence: 10 } },
      { value: 'lawyers-paralegals', label: 'Sharp lawyers, legal experts, and advocates', score: { law: 10 } },
      { value: 'teachers-students', label: 'Passionate educators and curious students', score: { teaching: 10 } },
      { value: 'artists-performers', label: 'Creative artists, performers, and visionaries', score: { arts: 10 } }
    ],
    category: 'personality',
    weight: 3
  },
  {
    id: 'q23',
    question: 'You just won ₹100 crores. Money is no longer a concern. What do you do?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'start-tech-company', label: 'Start a tech company to solve problems I care about', score: { engineering: 10 } },
      { value: 'open-hospital', label: 'Open hospitals or fund medical research for diseases', score: { medical: 10 } },
      { value: 'strengthen-defense', label: 'Invest in strengthening national defense and security', score: { defence: 10 } },
      { value: 'legal-aid', label: 'Provide free legal aid to those who can\'t afford it', score: { law: 10 } },
      { value: 'build-schools', label: 'Build schools and fund education for underprivileged kids', score: { teaching: 10 } },
      { value: 'arts-academy', label: 'Create an arts academy or fund cultural projects', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 4
  },
  {
    id: 'q24',
    question: 'What comes most naturally to you without even trying?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'logical-thinking', label: 'Logical thinking, problem-solving, and figuring out how things work', score: { engineering: 9, law: 1 } },
      { value: 'empathy-care', label: 'Understanding others\' pain and wanting to help them', score: { medical: 9, teaching: 1 } },
      { value: 'physical-fitness', label: 'Physical fitness, endurance, and pushing my limits', score: { defence: 10 } },
      { value: 'debate-argument', label: 'Debating, arguing my point, and persuading others', score: { law: 10 } },
      { value: 'explaining-concepts', label: 'Explaining complex things in simple ways', score: { teaching: 10 } },
      { value: 'artistic-talent', label: 'Creative expression through art, music, or performance', score: { arts: 10 } }
    ],
    category: 'skills',
    weight: 4
  },
  {
    id: 'q25',
    question: 'When you\'re gone, what do you want people to remember you for?',
    type: 'multiple-choice' as const,
    options: [
      { value: 'tech-innovation', label: 'The technology I created that made life better for millions', score: { engineering: 10 } },
      { value: 'medical-breakthrough', label: 'The lives I saved and the medical breakthroughs I contributed to', score: { medical: 10 } },
      { value: 'national-hero', label: 'My service to the nation and the sacrifices I made', score: { defence: 10 } },
      { value: 'legal-precedent', label: 'The fight for justice and the precedents I set', score: { law: 10 } },
      { value: 'educated-generation', label: 'The students I inspired and the knowledge I passed on', score: { teaching: 10 } },
      { value: 'artistic-masterpiece', label: 'The art I created that touched people\'s hearts', score: { arts: 10 } }
    ],
    category: 'motivation',
    weight: 5
  }
];

type StreamScores = {
  [key: string]: number;
};

export default function QuizPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string | string[] }>({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [streamScores, setStreamScores] = useState<StreamScores>({});

  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;

  const handleAnswer = (questionId: string, answer: string | string[]) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const calculateResults = () => {
    const scores: StreamScores = {
      engineering: 0,
      medical: 0,
      defence: 0,
      law: 0,
      teaching: 0,
      arts: 0
    };

    quizQuestions.forEach(question => {
      const answer = answers[question.id];
      if (!answer) return;

      const selectedOptions = Array.isArray(answer) ? answer : [answer];

      selectedOptions.forEach(selectedValue => {
        const option = question.options.find(opt => opt.value === selectedValue);
        if (option?.score) {
          Object.entries(option.score).forEach(([stream, points]) => {
            if (scores[stream] !== undefined) {
              scores[stream] += points * question.weight;
            }
          });
        }
      });
    });

    return scores;
  };

  const getRecommendations = (scores: StreamScores) => {
    const sortedStreams = Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);

    const recommendations = {
      primary: sortedStreams[0],
      secondary: sortedStreams[1],
      tertiary: sortedStreams[2]
    };

    return recommendations;
  };

  const getStreamInfo = (stream: string) => {
    const streamData: { [key: string]: { name: string; description: string; careers: string[]; color: string } } = {
      engineering: {
        name: 'Engineering & Technology',
        description: 'Ideal for problem-solvers who enjoy building and innovating',
        careers: ['Software Engineer', 'Mechanical Engineer', 'Civil Engineer', 'Electrical Engineer', 'Data Scientist'],
        color: 'from-purple-500 to-indigo-500'
      },
      medical: {
        name: 'Medical & Healthcare',
        description: 'Great for compassionate individuals who want to heal and help',
        careers: ['Doctor (MBBS)', 'Surgeon', 'Nurse', 'Pharmacist', 'Medical Researcher'],
        color: 'from-green-500 to-emerald-500'
      },
      defence: {
        name: 'Defence & Military Services',
        description: 'For those committed to serving and protecting the nation',
        careers: ['Army Officer', 'Navy Officer', 'Air Force Pilot', 'Defense Analyst', 'Military Engineer'],
        color: 'from-emerald-700 to-green-800'
      },
      law: {
        name: 'Law & Legal Studies',
        description: 'For those passionate about justice and legal advocacy',
        careers: ['Lawyer', 'Judge', 'Legal Advisor', 'Public Prosecutor', 'Corporate Counsel'],
        color: 'from-slate-600 to-slate-800'
      },
      teaching: {
        name: 'Teaching & Education',
        description: 'For those dedicated to shaping minds and sharing knowledge',
        careers: ['Teacher', 'Professor', 'Education Administrator', 'Curriculum Developer', 'Academic Counselor'],
        color: 'from-blue-600 to-indigo-700'
      },
      arts: {
        name: 'Music, Acting & Performing Arts',
        description: 'Ideal for creative minds who love artistic expression and performance',
        careers: ['Musician', 'Actor', 'Singer', 'Dancer', 'Film Director', 'Theater Artist'],
        color: 'from-pink-500 to-rose-500'
      }
    };

    return streamData[stream] || streamData.engineering;
  };

  const nextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const submitQuiz = async () => {
    setLoading(true);
    try {
      const scores = calculateResults();
      setStreamScores(scores);

      // Save results to Firebase
      if (user) {
        const quizResult = {
          userId: user.uid,
          answers,
          scores,
          completedAt: new Date(),
          totalQuestions: quizQuestions.length
        };

        await setDoc(doc(collection(db, 'quiz-results'), `${user.uid}-${Date.now()}`), quizResult);
      }

      setShowResults(true);
    } catch (error) {
      console.error('Error submitting quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const question = quizQuestions[currentQuestion];
  const isLastQuestion = currentQuestion === quizQuestions.length - 1;
  const canProceed = answers[question.id] !== undefined;

  if (showResults) {
    const recommendations = getRecommendations(streamScores);
    const maxScore = Math.max(...Object.values(streamScores));

    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
          <Navbar />
          <div className="max-w-5xl mx-auto px-4 py-8">
            {/* Premium Success Header */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-10"
            >
              <motion.div
                className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-1 rounded-full w-28 h-28 mx-auto mb-6 flex items-center justify-center shadow-2xl"

              >
                <div className="bg-white rounded-full w-24 h-24 flex items-center justify-center">
                  <CheckCircle className="h-14 w-14 text-green-600" />
                </div>
              </motion.div>
              <motion.h1
                className="text-5xl font-bold mb-3 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Quiz Completed! 🎉
              </motion.h1>
              <motion.p
                className="text-gray-600 text-lg"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Here are your personalized career recommendations based on your responses
              </motion.p>
            </motion.div>

            {/* Unique Recommendation Cards with New Design */}
            <div className="relative mb-12">
              {/* Decorative background elements */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
              </div>

              <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-8">
                {[recommendations.primary, recommendations.secondary, recommendations.tertiary].map((rec, index) => {
                  if (!rec) return null;
                  const [stream, score] = rec;
                  const streamInfo = getStreamInfo(stream);
                  const percentage = Math.round((score / maxScore) * 100);

                  // Unique colors for each rank
                  const rankColors = [
                    { from: 'from-blue-500', via: 'via-purple-500', to: 'to-pink-500', bg: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-200', glow: 'shadow-blue-500/50' },
                    { from: 'from-purple-500', via: 'via-indigo-500', to: 'to-blue-500', bg: 'bg-purple-500', text: 'text-purple-600', border: 'border-purple-200', glow: 'shadow-purple-500/50' },
                    { from: 'from-indigo-500', via: 'via-blue-500', to: 'to-cyan-500', bg: 'bg-indigo-500', text: 'text-indigo-600', border: 'border-indigo-200', glow: 'shadow-indigo-500/50' }
                  ];
                  const colors = rankColors[index];

                  return (
                    <motion.div
                      key={stream}
                      initial={{ opacity: 0, y: 50, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.4 + index * 0.2, duration: 0.6, type: "spring" }}
                      whileHover={{ y: -12, scale: 1.02 }}
                      className="group relative"
                    >
                      {/* Rank Badge - Floating */}
                      <motion.div
                        className={`absolute -top-6 left-1/2 transform -translate-x-1/2 z-20 ${index === 0 ? 'scale-125' : ''}`}
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6 + index * 0.2, type: "spring", bounce: 0.5 }}
                      >
                        <div className={`relative bg-gradient-to-r ${colors.from} ${colors.via} ${colors.to} p-1 rounded-2xl shadow-2xl ${colors.glow}`}>
                          <div className="bg-white rounded-xl px-6 py-3 flex items-center gap-2">
                            <span className="text-3xl">
                              {index === 0 ? '🏆' : index === 1 ? '🥈' : '🥉'}
                            </span>
                            <div className="text-left">
                              <div className={`text-xs font-semibold ${colors.text}`}>
                                {index === 0 ? 'BEST MATCH' : index === 1 ? '2ND MATCH' : '3RD MATCH'}
                              </div>
                              <div className="text-2xl font-bold text-gray-800">{percentage}%</div>
                            </div>
                          </div>
                        </div>
                      </motion.div>

                      {/* Main Card */}
                      <Card
                        className={`relative overflow-hidden cursor-pointer transition-all duration-500 ${index === 0
                          ? 'border-4 border-blue-300 shadow-2xl'
                          : 'border-2 border-gray-200 shadow-xl'
                          } hover:shadow-3xl bg-white/90 backdrop-blur-sm mt-8`}
                        onClick={() => router.push('/recommendations')}
                      >
                        {/* Diagonal Gradient Background */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${colors.from} ${colors.via} ${colors.to} opacity-5 group-hover:opacity-10 transition-opacity duration-500`}></div>

                        {/* Animated Corner Accent */}
                        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colors.from} ${colors.to} opacity-10 rounded-bl-full transform group-hover:scale-150 transition-transform duration-700`}></div>

                        <CardContent className="relative pt-16 pb-8 px-6">
                          {/* Career Field Name */}
                          <div className="text-center mb-6">
                            <h3 className={`text-3xl font-bold bg-gradient-to-r ${colors.from} ${colors.via} ${colors.to} bg-clip-text text-transparent mb-2`}>
                              {streamInfo.name}
                            </h3>
                            <p className="text-gray-600 text-sm leading-relaxed">{streamInfo.description}</p>
                          </div>

                          {/* Animated Progress Bar */}
                          <div className="mb-6">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-semibold text-gray-500">COMPATIBILITY</span>
                              <span className={`text-sm font-bold ${colors.text}`}>{percentage}%</span>
                            </div>
                            <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
                              <motion.div
                                className={`absolute inset-y-0 left-0 bg-gradient-to-r ${colors.from} ${colors.via} ${colors.to} rounded-full`}
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1.5, delay: 0.8 + index * 0.2, ease: "easeOut" }}
                              >
                                <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                              </motion.div>
                            </div>
                          </div>

                          {/* Career Options with Icons */}
                          <div className="mb-6">
                            <h4 className="text-xs font-bold text-gray-500 mb-3 uppercase tracking-wider">Top Career Paths</h4>
                            <div className="space-y-2">
                              {streamInfo.careers.slice(0, 3).map((career, idx) => (
                                <motion.div
                                  key={career}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 1 + index * 0.2 + idx * 0.1 }}
                                  className={`flex items-center gap-3 p-2 rounded-lg bg-gradient-to-r ${colors.from}/5 ${colors.to}/5 border ${colors.border} group-hover:border-${colors.bg} transition-colors`}
                                >
                                  <div className={`w-2 h-2 rounded-full ${colors.bg}`}></div>
                                  <span className="text-sm font-medium text-gray-700">{career}</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>

                          {/* Action Button */}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`w-full py-3 rounded-xl bg-gradient-to-r ${colors.from} ${colors.via} ${colors.to} text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group`}
                          >
                            <span>View Detailed Analysis</span>
                            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                          </motion.button>

                          {/* Decorative Elements */}
                          <div className="absolute bottom-4 right-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Star className="h-24 w-24 text-gray-400" />
                          </div>
                        </CardContent>
                      </Card>

                      {/* Floating Particles Effect */}
                      {index === 0 && (
                        <div className="absolute inset-0 pointer-events-none">
                          {[...Array(6)].map((_, i) => (
                            <motion.div
                              key={i}
                              className={`absolute w-2 h-2 ${colors.bg} rounded-full opacity-30`}
                              style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                              }}
                              animate={{
                                y: [0, -30, 0],
                                opacity: [0.3, 0.6, 0.3],
                              }}
                              transition={{
                                duration: 3 + Math.random() * 2,
                                repeat: Infinity,
                                delay: Math.random() * 2,
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.5 }}
              className="text-center mb-10"
            >
              <Button
                size="lg"
                onClick={() => router.push('/recommendations')}
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-lg px-10 py-7 shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
              >
                <TrendingUp className="h-6 w-6 mr-2" />
                View Detailed Recommendations
              </Button>
              <p className="text-sm text-gray-600 mt-3">Get comprehensive career guidance, college suggestions, and scholarship opportunities</p>
            </motion.div>

            {/* Explore Options */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.5 }}
              className="space-y-6"
            >
              <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
                Explore More Options
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    className="h-auto p-6 w-full border-2 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
                    onClick={() => router.push('/recommendations')}
                  >
                    <div className="text-center">
                      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-3 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                        <BookOpen className="h-8 w-8 text-white" />
                      </div>
                      <div className="font-bold text-lg mb-1">Explore Courses</div>
                      <div className="text-sm text-gray-600">Find degree programs</div>
                    </div>
                  </Button>
                </motion.div>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    className="h-auto p-6 w-full border-2 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
                    onClick={() => router.push('/colleges')}
                  >
                    <div className="text-center">
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                        <Building2 className="h-8 w-8 text-white" />
                      </div>
                      <div className="font-bold text-lg mb-1">Find Colleges</div>
                      <div className="text-sm text-gray-600">Search nearby institutions</div>
                    </div>
                  </Button>
                </motion.div>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    className="h-auto p-6 w-full border-2 hover:border-yellow-500 hover:bg-yellow-50 transition-all duration-200"
                    onClick={() => router.push('/scholarships')}
                  >
                    <div className="text-center">
                      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-3 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                        <Trophy className="h-8 w-8 text-white" />
                      </div>
                      <div className="font-bold text-lg mb-1">View Scholarships</div>
                      <div className="text-sm text-gray-600">Financial assistance</div>
                    </div>
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Premium Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <motion.div
              className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-1 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center shadow-xl"
              animate={{
                boxShadow: ['0 0 20px rgba(59, 130, 246, 0.5)', '0 0 40px rgba(168, 85, 247, 0.5)', '0 0 20px rgba(59, 130, 246, 0.5)']
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="bg-white rounded-full w-20 h-20 flex items-center justify-center">
                <Brain className="h-10 w-10 text-purple-600" />
              </div>
            </motion.div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Career Aptitude Quiz
            </h1>
            <p className="text-gray-600 text-lg">Discover your ideal career path through our comprehensive assessment</p>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mt-6 max-w-2xl mx-auto">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-blue-600">{quizQuestions.length}</div>
                <div className="text-xs text-gray-600">Questions</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-purple-600">6</div>
                <div className="text-xs text-gray-600">Career Fields</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-pink-600">~10</div>
                <div className="text-xs text-gray-600">Minutes</div>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Progress */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-gray-700">Progress</span>
              <span className="text-sm font-semibold text-gray-700">{currentQuestion + 1} of {quizQuestions.length}</span>
            </div>
            <div className="relative">
              <Progress value={progress} className="h-4 bg-gray-200" />
              <motion.div
                className="absolute top-0 left-0 h-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                style={{ boxShadow: '0 0 10px rgba(168, 85, 247, 0.5)' }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-gray-500">{Math.round(progress)}% Complete</span>
              <span className="text-xs text-gray-500">~{Math.ceil((quizQuestions.length - currentQuestion - 1) * 0.4)} min left</span>
            </div>
          </motion.div>

          {/* Premium Question Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="shadow-2xl border-2 border-gray-200 overflow-hidden bg-white/90 backdrop-blur-sm hover:shadow-3xl transition-all duration-300">
                {/* Category-themed accent bar */}
                <div className={`h-2 bg-gradient-to-r ${question.category === 'interest' ? 'from-blue-500 to-cyan-500' :
                  question.category === 'academic' ? 'from-purple-500 to-pink-500' :
                    question.category === 'skills' ? 'from-green-500 to-emerald-500' :
                      question.category === 'personality' ? 'from-orange-500 to-amber-500' :
                        question.category === 'motivation' ? 'from-red-500 to-rose-500' :
                          'from-indigo-500 to-purple-500'
                  }`}></div>

                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="outline" className="text-sm font-semibold">
                      Question {currentQuestion + 1}/{quizQuestions.length}
                    </Badge>
                    <Badge className={`capitalize ${question.category === 'interest' ? 'bg-blue-100 text-blue-700' :
                      question.category === 'academic' ? 'bg-purple-100 text-purple-700' :
                        question.category === 'skills' ? 'bg-green-100 text-green-700' :
                          question.category === 'personality' ? 'bg-orange-100 text-orange-700' :
                            question.category === 'motivation' ? 'bg-red-100 text-red-700' :
                              'bg-indigo-100 text-indigo-700'
                      }`}>
                      {question.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-800 leading-tight">{question.question}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-3">
                  {question.type === 'multiple-choice' && (
                    <RadioGroup
                      value={answers[question.id] as string || ''}
                      onValueChange={(value) => handleAnswer(question.id, value)}
                    >
                      {question.options.map((option, index) => {
                        const isSelected = answers[question.id] === option.value;
                        return (
                          <motion.div
                            key={option.value}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${isSelected
                              ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 shadow-md scale-102'
                              : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50 hover:shadow-sm'
                              }`}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                          >
                            <RadioGroupItem value={option.value} id={option.value} className="mt-0.5" />
                            <Label htmlFor={option.value} className="flex-1 cursor-pointer text-gray-700 leading-relaxed">
                              {option.label}
                            </Label>
                          </motion.div>
                        );
                      })}
                    </RadioGroup>
                  )}

                  {question.type === 'checkbox' && (
                    <div className="space-y-3">
                      <p className="text-sm text-gray-600 font-medium bg-blue-50 p-2 rounded-lg border border-blue-200">
                        💡 Select up to 3 options that best describe you
                      </p>
                      {question.options.map((option, index) => {
                        const selectedAnswers = (answers[question.id] as string[]) || [];
                        const isChecked = selectedAnswers.includes(option.value);
                        const canSelect = selectedAnswers.length < 3 || isChecked;

                        return (
                          <motion.div
                            key={option.value}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all duration-200 ${isChecked
                              ? 'border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md'
                              : canSelect
                                ? 'border-gray-200 hover:border-green-300 hover:bg-gray-50 cursor-pointer'
                                : 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                              }`}
                            whileHover={canSelect ? { scale: 1.01 } : {}}
                          >
                            <Checkbox
                              id={option.value}
                              checked={isChecked}
                              disabled={!canSelect}
                              onCheckedChange={(checked) => {
                                const currentAnswers = (answers[question.id] as string[]) || [];
                                let newAnswers;

                                if (checked) {
                                  newAnswers = [...currentAnswers, option.value];
                                } else {
                                  newAnswers = currentAnswers.filter(ans => ans !== option.value);
                                }

                                handleAnswer(question.id, newAnswers);
                              }}
                            />
                            <Label htmlFor={option.value} className={`flex-1 ${canSelect ? 'cursor-pointer' : 'cursor-not-allowed'} text-gray-700 leading-relaxed`}>
                              {option.label}
                            </Label>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Enhanced Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex justify-between items-center mt-8"
          >
            <Button
              variant="outline"
              onClick={prevQuestion}
              disabled={currentQuestion === 0}
              className="flex items-center px-6 py-6 text-base font-semibold border-2 hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Previous
            </Button>

            <div className="flex items-center space-x-2 text-sm text-gray-600 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-200">
              <Clock className="h-4 w-4" />
              <span className="font-medium">~{Math.ceil((quizQuestions.length - currentQuestion - 1) * 0.4)} min left</span>
            </div>

            {isLastQuestion ? (
              <Button
                onClick={submitQuiz}
                disabled={!canProceed || loading}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 px-8 py-6 text-base font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    Submit Quiz
                    <CheckCircle className="h-5 w-5 ml-2" />
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={nextQuestion}
                disabled={!canProceed}
                className="flex items-center px-8 py-6 text-base font-semibold bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
              >
                Next
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            )}
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  );
}