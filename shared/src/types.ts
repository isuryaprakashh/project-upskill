/** The four learning tracks. sd is the Vidya Bodha System Design track. */
export type TrackId = 'sd' | 'java' | 'dsa' | 'ai';
/** Tracks made of sessions (System Design is made of articles). */
export type SessionTrack = 'java' | 'dsa' | 'ai';

export interface Track { id: TrackId; name: string; full: string; icon: string; days: string }

export interface QuizQuestion { q: string; options: string[]; answer: number; why: string }

export interface Problem {
  num: number; slug: string; title: string; level: 'Easy' | 'Medium' | 'Hard';
  ask?: string; hints?: string[]; solution?: string; complexity?: string; mistake?: string; boss?: boolean;
  /** The brute-force idea, before the optimized solution. */
  brute: string;
}

export interface Lesson {
  topic: string; question: string; hook: string; plain: string; what: string[];
  sketchSvg: string; caption: string;
  steps: { title: string; items: string[] };
  table: { head: string[]; rows: string[][] };
  tradeoff: { question: string; left: [string, string]; right: [string, string]; position: number };
  code: { label: string; text: string };
  oneLine: string; recap: string[];
}

interface Base { id: string; title: string; unit: string }
export interface LessonSession extends Base { track: 'dsa'; kind: 'lesson'; minutes: number; boss: boolean; quizLabel: string; quiz: QuizQuestion[]; recallOf?: string; problems: Problem[]; lesson: Lesson }
export interface OutlineSession extends Base { track: 'dsa'; kind: 'outline'; learn: string; problems: Problem[] }
/** A Java/Backend or Python/AI lesson. */
export interface TopicSession extends Base {
  track: 'java' | 'ai'; kind: 'topic'; minutes: number;
  goal: string; why: string; learn: string[];
  code: { label: string; text: string };
  pitfalls: string[]; practice: string[];
  /** Prerequisite check: if you can answer these, you may mark the lesson as known. */
  check: { q: string; a: string }[];
  /** How this lesson connects to the learner's scene-classification paper. */
  paper?: string;
}
export type Session = LessonSession | OutlineSession | TopicSession;

export type Tier = 'Core' | 'Recommended' | 'Advanced' | 'Optional';
export interface VidyaPath { id: string; title: string; level: string; blurb: string; count: number; url: string }
export interface Article {
  id: string; title: string; url: string; path: string; pathPos: number; category: string;
  published: string; minutes: number; description: string; difficulty: string | null;
  seq: number; tier: Tier;
  /** The AWS service that implements the concept, shown after the article is read. */
  aws?: { service: string; url: string; what: string };
}

export interface Content {
  version: number;
  tracks: Track[];
  /** Weekday (0 = Sunday) to the one track session of that day. */
  schedule: SessionTrack[];
  vidya: { source: string; author: string; auditedOn: string; note: string; paths: VidyaPath[]; articles: Article[] };
  sessions: Record<SessionTrack, Session[]>;
  units: Record<SessionTrack, { title: string; ids: string[] }[]>;
  whereToLook: { heading: string; items: { name: string; url: string }[] }[];
  templates: { title: string; text: string }[];
}

/** Everything tracked for one learner. The backend stores exactly this shape. */
export type TaskKind = 'system_design' | 'dsa' | 'custom';
export type TaskStatus = 'pending' | 'completed' | 'missed';
export interface TaskDefinition { id: string; title: string; kind: TaskKind; recurrence: 'daily' | 'weekly' | 'once'; weekdays?: number[]; active: boolean; dueDate?: string }
export interface TaskOccurrence { id: string; definitionId: string; dueDate: string; status: TaskStatus; completedAt?: string; contentRef?: string; selectedBy?: 'system' | 'user' }
export interface TaskState { definitions: TaskDefinition[]; occurrences: TaskOccurrence[] }

export interface ProgressData {
  done: Record<string, boolean>;
  solved: Record<string, boolean>;
  notes: Record<string, string>;
  read: Record<string, boolean>;
  tchk: Record<string, boolean>;
  pos: Record<string, { t: string; s: number }>;
  speak: Record<string, { p: string; r: number[]; s: number }>;
  days: Record<string, number>;
  xp: number; streak: number; last: number | null; start: number | null;
  /** Goes up by one on every reset, so a reset wins over older copies on other devices. */
  epoch?: number;
  /** Day each item was completed: session ids, articles (vb:slug) and problems (lc123). */
  log?: Record<string, number>;
  /** Spaced revision per item: n = good revisions so far, due = the day it comes back. */
  rev?: Record<string, { n: number; due: number }>;
  /** Revisions done per day. */
  revDays?: Record<string, number>;
  /** To-do definitions and dated occurrences, synced with account progress. */
  tasks: TaskState;
}

export type JobStatus = 'Saved' | 'Applied' | 'OA' | 'Interview' | 'Offer' | 'Rejected';
export interface Job { id: string; company: string; role: string; loc: string; status: JobStatus; link: string; referral: string; applied: string; follow: string; notes: string; updatedAt: string }
export type JobInput = Omit<Job, 'id' | 'updatedAt'>;

export type HackStatus = 'Interested' | 'Registered' | 'Submitted' | 'Result';
export interface Hackathon { id: string; name: string; platform: string; status: HackStatus; deadline: string; team: string; link: string; notes: string; updatedAt: string }
export type HackathonInput = Omit<Hackathon, 'id' | 'updatedAt'>;

export interface User { id: string; email: string; name: string; createdAt: string; isAdmin?: boolean }

export interface AdminUserRow { id: string; email: string; name: string; createdAt: string; progressUpdatedAt: string | null; done: number; solved: number; xp: number; streak: number; jobs: number }
export interface AdminStats {
  totals: { users: number; newThisWeek: number; activeThisWeek: number; activeToday: number; sessionsDone: number; problemsSolved: number; jobsTracked: number };
  signups: { date: string; count: number }[];
}
