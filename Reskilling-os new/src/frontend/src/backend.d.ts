import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface JobMatch {
    title: string;
    matchPercentage: bigint;
    company: string;
}
export type Time = bigint;
export interface LearningPath {
    currentPhase: bigint;
    completedSteps: Array<bigint>;
}
export interface UserProfile {
    name: string;
    role: string;
    skills: Array<string>;
    riskScore: bigint;
}
export interface QuizResultView {
    score: bigint;
    timestamp: Time;
    skillScores: Array<[string, bigint]>;
}
export interface backendInterface {
    getJobMatches(): Promise<Array<JobMatch>>;
    getLearningPath(): Promise<LearningPath | null>;
    getQuizResult(): Promise<QuizResultView | null>;
    getSubscribers(): Promise<Array<string>>;
    getUserProfile(): Promise<UserProfile | null>;
    getVisitCount(): Promise<bigint>;
    recordVisit(): Promise<bigint>;
    saveJobMatches(matches: Array<JobMatch>): Promise<void>;
    saveLearningPath(currentPhase: bigint, completedSteps: Array<bigint>): Promise<void>;
    saveQuizResult(score: bigint, skillScoresRaw: Array<[string, bigint]>): Promise<void>;
    saveUserProfile(name: string, role: string, skills: Array<string>, riskScore: bigint): Promise<void>;
    subscribe(email: string): Promise<void>;
}
