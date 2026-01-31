export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  createdAt: Date;
  completed: boolean;
}

export interface CreateTaskDto {
  userId: string;
  title: string;
  description: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  completed?: boolean;
}
