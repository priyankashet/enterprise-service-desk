export type IncidentPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type IncidentStatus = 'Open' | 'In progress' | 'Pending' | 'Resolved';
export type IncidentCategory = 'Access' | 'Network' | 'Hardware' | 'Application' | 'Email' | 'Security';

export interface IncidentActivity {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  requester: string;
  requesterInitials: string;
  department: string;
  category: IncidentCategory;
  priority: IncidentPriority;
  status: IncidentStatus;
  assignee: string;
  assigneeInitials: string;
  createdAt: string;
  updatedAt: string;
  sla: string;
  slaRisk: boolean;
  asset: string;
  activity: IncidentActivity[];
}
