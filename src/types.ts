/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WeightLog {
  id: string;
  weight: number;
  date: string;
}

export interface Student {
  id: string;
  name: string;
  photoUrl: string;
  goal: string;
  notes: string;
  createdAt: string;
  password?: string;
  currentWeight?: number;
  weightHistory?: WeightLog[];
  trainingStartDate?: string;
  trainingChangeDate?: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  description: string;
}

export interface Program {
  id: string;
  studentId: string;
  name: string; // e.g., "Treino A"
  active: boolean;
  createdAt: string;
}

export interface ProgramExercise {
  id: string;
  programId: string;
  exerciseId: string;
  sets: string;
  reps: string;
  restTime: string;
  teacherNotes: string;
  order: number;
}

export interface LoadLog {
  id: string;
  programExerciseId: string;
  load: string;
  date: string;
  studentNotes: string;
}
