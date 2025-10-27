import { JobRole, ExperienceLevel, LeaderboardEntry } from './types';
import { CodeIcon, LayersIcon, DesignIcon, TestTubeIcon, UsersIcon, ShieldCheckIcon, SeoIcon, PerformanceMarketingIcon } from './components/Icons';

export const JOB_ROLES: JobRole[] = [
  { id: 'frontend', name: 'Frontend Developer', icon: CodeIcon },
  { id: 'backend', name: 'Backend Developer', icon: LayersIcon },
  { id: 'ui_ux', name: 'UI/UX Designer', icon: DesignIcon },
  { id: 'qa', name: 'QA Tester', icon: TestTubeIcon },
  { id: 'devops', name: 'DevOps Engineer', icon: ShieldCheckIcon },
  { id: 'pm', name: 'Project Manager', icon: UsersIcon },
  { id: 'seo', name: 'SEO Specialist', icon: SeoIcon },
  { id: 'marketing', name: 'Performance Marketer', icon: PerformanceMarketingIcon },
  { id: 'graphic_designer', name: 'Graphic Designer', icon: DesignIcon },
];

export const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  { id: 'fresher', name: 'Fresher', description: '0–1 years' },
  { id: 'mid', name: 'Mid-Level', description: '2–5 years' },
  { id: 'senior', name: 'Senior / Managerial', description: '6+ years' },
];

export const LEADERBOARD_DATA: Record<string, LeaderboardEntry[]> = {
    'frontend': [
        { name: 'Alex Johnson', role: 'Frontend Developer', score: 98, avatarUrl: 'https://picsum.photos/seed/alex/100' },
        { name: 'Maria Garcia', role: 'Frontend Developer', score: 95, avatarUrl: 'https://picsum.photos/seed/maria/100' },
        { name: 'Sam Chen', role: 'Frontend Developer', score: 92, avatarUrl: 'https://picsum.photos/seed/sam/100' },
        { name: 'Priya Patel', role: 'Frontend Developer', score: 89, avatarUrl: 'https://picsum.photos/seed/priya/100' },
        { name: 'Kenji Tanaka', role: 'Frontend Developer', score: 85, avatarUrl: 'https://picsum.photos/seed/kenji/100' },
    ],
    'backend': [
        { name: 'Ben Carter', role: 'Backend Developer', score: 99, avatarUrl: 'https://picsum.photos/seed/ben/100' },
        { name: 'Isabelle Rossi', role: 'Backend Developer', score: 96, avatarUrl: 'https://picsum.photos/seed/isabelle/100' },
        { name: 'Leo Martinez', role: 'Backend Developer', score: 94, avatarUrl: 'https://picsum.photos/seed/leo/100' },
        { name: 'Fatima Ahmed', role: 'Backend Developer', score: 91, avatarUrl: 'https://picsum.photos/seed/fatima/100' },
        { name: 'David Lee', role: 'Backend Developer', score: 88, avatarUrl: 'https://picsum.photos/seed/david/100' },
    ],
     'devops': [
        { name: 'Chloe Kim', role: 'DevOps Engineer', score: 97, avatarUrl: 'https://picsum.photos/seed/chloe/100' },
        { name: 'Oliver King', role: 'DevOps Engineer', score: 93, avatarUrl: 'https://picsum.photos/seed/oliver/100' },
        { name: 'Sofia Rodriguez', role: 'DevOps Engineer', score: 90, avatarUrl: 'https://picsum.photos/seed/sofia/100' },
        { name: 'Daniel Brown', role: 'DevOps Engineer', score: 87, avatarUrl: 'https://picsum.photos/seed/daniel/100' },
        { name: 'Eva Williams', role: 'DevOps Engineer', score: 84, avatarUrl: 'https://picsum.photos/seed/eva/100' },
    ],
    'seo': [
        { name: 'Liam Murphy', role: 'SEO Specialist', score: 96, avatarUrl: 'https://picsum.photos/seed/liam/100' },
        { name: 'Ava Chen', role: 'SEO Specialist', score: 94, avatarUrl: 'https://picsum.photos/seed/ava/100' },
        { name: 'Noah Taylor', role: 'SEO Specialist', score: 91, avatarUrl: 'https://picsum.photos/seed/noah/100' },
        { name: 'Emma White', role: 'SEO Specialist', score: 88, avatarUrl: 'https://picsum.photos/seed/emma/100' },
        { name: 'James Harris', role: 'SEO Specialist', score: 86, avatarUrl: 'https://picsum.photos/seed/james/100' },
    ],
    'marketing': [
        { name: 'Olivia Clark', role: 'Performance Marketer', score: 97, avatarUrl: 'https://picsum.photos/seed/olivia/100' },
        { name: 'William Lewis', role: 'Performance Marketer', score: 95, avatarUrl: 'https://picsum.photos/seed/william/100' },
        { name: 'Sophia Walker', role: 'Performance Marketer', score: 93, avatarUrl: 'https://picsum.photos/seed/sophia/100' },
        { name: 'Lucas Hall', role: 'Performance Marketer', score: 90, avatarUrl: 'https://picsum.photos/seed/lucas/100' },
        { name: 'Mia Allen', role: 'Performance Marketer', score: 87, avatarUrl: 'https://picsum.photos/seed/mia/100' },
    ],
};
