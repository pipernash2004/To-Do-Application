/**
 * Types used across the frontend application.  
 * Defines interfaces for User, LoginCredentials, RegisterData, Todo, and AuthContextType.
 * These types help ensure type safety and consistency when handling user authentication and todo management.
 * used to make the backend and frontend communicate with each other
 
 */


export interface User {
  id: number;
  email: string;
  username: string;
  created_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
}

export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  created_at: string;
  user_id: number;
}

export interface TodoCreate {
  title: string;
  description?: string;
  completed?: boolean;
}

export interface TodoUpdate {
  title?: string;
  description?: string;
  completed?: boolean;
}

export interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
