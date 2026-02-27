import axios from 'axios';

export interface LessonRequest {
  topic: string;
  grade: string;
  style: string;
  difficulty: string;
  model_choice?: string;
  generate_images?: boolean;
}

export interface LessonResponse {
  success: boolean;
  lesson_plan: string;
  images?: string[];
  message?: string;
}

const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Generates a lesson plan by calling the backend API.
 */
export const generateLesson = async (data: LessonRequest): Promise<LessonResponse> => {
  try {
    const response = await api.post<LessonResponse>('/api/generate-lesson-plan', data);
    return response.data;
  } catch (error: any) {
    console.error('Error generating lesson:', error);
    if (error.response) {
      throw new Error(error.response.data.detail || 'Failed to generate lesson plan. Please try again.');
    } else if (error.request) {
      throw new Error('No response from server. Please check if the backend is running.');
    } else {
      throw new Error(error.message || 'An unexpected error occurred.');
    }
  }
};
