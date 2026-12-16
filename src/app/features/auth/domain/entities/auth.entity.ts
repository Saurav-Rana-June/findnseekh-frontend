export type UserRole = 'student' | 'teacher';
export type TeachingMode = 'online' | 'offline' | 'both';

export interface AuthUser {
  readonly id: number;
  readonly email: string;
  readonly fullName: string;
  readonly phone?: string | null;
  readonly isActive: boolean;
  readonly roles: readonly string[];
}

export interface AuthTokens {
  readonly accessToken: string;
  readonly tokenType: string;
}

export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
}

export interface RegisterPayload {
  readonly name: string;
  readonly email: string;
  readonly password: string;
}

export interface UserProfileUpdatePayload {
  readonly name?: string;
  readonly phone?: string | null;
}

export interface TeacherProfile {
  readonly id: number;
  readonly userId: number;
  readonly phone?: string | null;
  readonly bio: string | null;
  readonly qualification?: string | null;
  readonly skills?: readonly string[];
  readonly experienceYears: number;
  readonly city: string | null;
  readonly state: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly googleMapLink: string | null;
  readonly teachingMode: TeachingMode;
  /** Picks the illustrated avatar; null when not set. */
  readonly gender?: TeacherGender | null;
  readonly isVerified: boolean;
}

export interface TeacherProfileUpdatePayload {
  readonly bio?: string | null;
  readonly qualification?: string | null;
  readonly skills?: readonly string[];
  readonly experienceYears?: number;
  readonly city?: string | null;
  readonly state?: string | null;
  readonly latitude?: number | null;
  readonly longitude?: number | null;
  readonly googleMapLink?: string | null;
  readonly teachingMode?: TeachingMode;
  readonly gender?: TeacherGender | null;
  readonly phone?: string | null;
}

export type TeacherGender = 'male' | 'female';

export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';

export interface StudentProfile {
  readonly id: number;
  readonly userId: number;
  readonly phone?: string | null;
  readonly city: string | null;
  readonly state: string | null;
  readonly learningMode: TeachingMode;
  readonly learningLevel: LearningLevel;
  readonly learningGoals: string | null;
  readonly skillsToLearn?: readonly string[];
}

export interface StudentProfileUpdatePayload {
  readonly phone?: string | null;
  readonly city?: string | null;
  readonly state?: string | null;
  readonly learningMode?: TeachingMode;
  readonly learningLevel?: LearningLevel;
  readonly learningGoals?: string | null;
  readonly skillsToLearn?: readonly string[];
}
