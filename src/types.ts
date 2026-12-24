export type AnswerValue = 0 | 1 | 2 | 3;

export interface AnswerOption {
  value: AnswerValue;
  label: string;
}

export interface QuestionItem {
  id: number;
  text: string;
  bottleneckTitle: string;
  bottleneckImpact: string;
  actionHint: string;
}

export type MaturityLevelNumber = 1 | 2 | 3 | 4;

export interface MaturityLevelDefinition {
  level: MaturityLevelNumber;
  name: string;
  shortLabel: string;
  minScore: number;
  maxScore: number;
  nextSteps: readonly [string, string, string];
}

export interface DetectedBottleneck {
  questionId: number;
  score: AnswerValue;
  title: string;
  impact: string;
  actionHint: string;
}

export type LeadPriority = "ALTA" | "MEDIA" | "EXPLORATORIA";

export interface InternalLeadScore {
  priority: LeadPriority;
  reason: string;
}

export interface UrlLeadContext {
  nombre?: string;
  empresa?: string;
}

export interface DiagnosticRecord {
  sessionId: string;
  timestamp: string;
  answers: AnswerValue[];
  score: number;
  level: MaturityLevelNumber;
  levelName: string;
  bottlenecks: DetectedBottleneck[];
  leadScore: InternalLeadScore;
  contactName?: string;
  company?: string;
  email?: string;
  fleetUnits?: number | null;
  contactSubmitted?: boolean;
  emailSent?: boolean;
}

export interface ContactSubmission {
  name: string;
  company: string;
  email: string;
  fleetUnits: number | null;
}

export type AppView = "welcome" | "quiz" | "result";

export interface ContactValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    company?: string;
    email?: string;
    fleetUnits?: string;
  };
}

export type FunnelEventName =
  | "visit"
  | "start_quiz"
  | "complete_quiz"
  | "submit_contact"
  | "click_meeting_cta";