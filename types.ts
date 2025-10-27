import type { ComponentType } from 'react';

export interface JobRole {
  id: string;
  name: string;
  icon: ComponentType<{ className?: string }>;
}

export interface ExperienceLevel {
  id: string;
  name: string;
  description: string;
}

export type AppState = 'login' | 'role_selection' | 'interview' | 'feedback';

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface QA {
  question: string;
  options: string[];
  correctAnswer: string;
  userAnswer: string;
  feedback: Feedback | null;
  sources?: GroundingSource[];
}

export interface Feedback {
  isCorrect: boolean;
  explanation: string;
}

export interface InterviewSession {
  role: JobRole;
  experience: ExperienceLevel;
  qas: QA[];
  startTime: Date;
  endTime?: Date;
}

export interface LeaderboardEntry {
    name: string;
    role: string;
    score: number;
    avatarUrl: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
}