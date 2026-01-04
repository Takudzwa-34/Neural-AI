
export type UserRole = 'admin' | 'student';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Challenge {
  problem: string;
  initialCode: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  learnerModel: LearnerModel;
  progress: { [conceptId: string]: number }; // percentage
  lastActive: string;
}

export interface LearnerModel {
  weak_topics: string[];
  preferred_style: 'step_by_step' | 'analogy' | 'visual' | 'direct';
  confusion_triggers: string[];
  successful_strategies: string[];
  confidence_level: 'low' | 'medium' | 'high';
}

export interface TutorResponse {
  tutor_message: string;
  updated_learner_model: LearnerModel;
  strategy_chosen: string;
  reasoning: string;
}

export interface RoadmapStep {
  label: string;
  description: string;
  isCompleted?: boolean;
}

export interface Concept {
  id: string;
  title: string;
  description: string;
  challenges: {
    easy: Challenge;
    medium: Challenge;
    hard: Challenge;
  };
  roadmap: RoadmapStep[];
}

export interface TutorState {
  currentConcept: Concept;
  currentDifficulty: Difficulty;
  history: Array<{ role: 'user' | 'tutor'; content: string }>;
  learnerModel: LearnerModel;
  isProcessing: boolean;
}
