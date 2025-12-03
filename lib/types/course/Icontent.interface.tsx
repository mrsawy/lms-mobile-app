import { CourseContentType } from '@/lib/constants/course-content-type.enum';
import { VideoType } from '@/lib/constants/video-type.enum';

export interface Question {
  options: string[];
  correctOption: number;
  questionText: string;
}

export interface IContent {
  _id: string;
  courseId: string;
  moduleId: string;
  organizationId?: string;
  createdBy?: string;
  title: string;
  description?: string;
  type: CourseContentType;

  // Video-specific
  videoType?: VideoType;
  videoUrl?: string;
  fileKey?: string; //not just videos

  // Article-specific
  body?: string;
  // summary?: string;

  // Assignment-specific
  dueDate?: Date;
  maxPoints?: number;
  instructions?: string;

  authorization?: string;

  // Quiz-specific
  questions?: Question[];
  quizStartDate?: string;
  quizEndDate?: string;
  quizDurationInMinutes?: number;

  createdAt: Date | string;

  content?: any;
}
export interface SubmittedAnswer {
  questionIndex: number;
  questionText?: string;
  options?: string[];
  correctOption?: number;
  selectedOption: number;
  isCorrect?: boolean;
}

export interface QuizContentResponse {
  message: string;
  success: boolean;
  result: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    attemptNumber: number;
    attemptsLeft: number;
    feedback: string;
    submittedAt: Date;
    timeTakenInSeconds: number | undefined;
    detailedAnswers: SubmittedAnswer[];
  };
}


export interface SubmitQuizDto {
  quizId: string;
  answers: SubmittedAnswer[];
  timeTakenInSeconds?: number;
  studentId?: string;
  enrollmentId: string;
}

export interface GetQuizAttemptsDto {
  quizId: string;
  studentId?: string;
}
