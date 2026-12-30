export type ProjectStatus = 'Planning' | 'In Development' | 'UAT' | 'Completed';
export type PriorityLevel = 'Low' | 'Medium' | 'High';

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface ChangeRequest {
  id: string;
  title: string;
  priority: PriorityLevel;
  description: string;
  submittedAt: string;
}

export interface ClientProject {
  id: string;
  name: string;
  clientName: string;
  status: ProjectStatus;
  deadline: string;
  description: string;
  techStack: string[];
  milestones: Milestone[];
  changeRequests: ChangeRequest[];
}