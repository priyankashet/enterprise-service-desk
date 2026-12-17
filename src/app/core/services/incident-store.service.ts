import { computed, Injectable, signal } from '@angular/core';
import { Incident, IncidentCategory, IncidentPriority, IncidentStatus } from '../models/incident.model';

const initialIncidents: Incident[] = [
  {
    id: 'INC-2481', title: 'Unable to access finance reporting workspace',
    description: 'Finance team members receive an authorisation error when opening the quarterly reporting workspace. The issue started after the latest access policy update.',
    requester: 'Nisha Rao', requesterInitials: 'NR', department: 'Finance', category: 'Access', priority: 'Critical', status: 'In progress',
    assignee: 'Daniel Kim', assigneeInitials: 'DK', createdAt: 'Today, 09:12', updatedAt: '8 min ago', sla: '00h 42m', slaRisk: true, asset: 'FIN-WS-042',
    activity: [
      { id: 'a1', actor: 'Daniel Kim', action: 'Started investigation and reviewing the identity policy change.', timestamp: '09:34' },
      { id: 'a2', actor: 'Service Desk', action: 'Priority escalated to Critical based on business impact.', timestamp: '09:26' },
      { id: 'a3', actor: 'Nisha Rao', action: 'Reported that the quarterly reporting workspace is unavailable.', timestamp: '09:12' }
    ]
  },
  {
    id: 'INC-2479', title: 'Intermittent VPN disconnections in APAC',
    description: 'Several employees in the APAC region report intermittent VPN drops during video calls and large file transfers.',
    requester: 'Arjun Mehta', requesterInitials: 'AM', department: 'Operations', category: 'Network', priority: 'High', status: 'Open',
    assignee: 'Mei Chen', assigneeInitials: 'MC', createdAt: 'Today, 08:48', updatedAt: '21 min ago', sla: '02h 16m', slaRisk: false, asset: 'VPN-GW-APAC-02',
    activity: [{ id: 'b1', actor: 'Arjun Mehta', action: 'Reported repeated VPN disconnects affecting APAC users.', timestamp: '08:48' }]
  },
  {
    id: 'INC-2476', title: 'New starter laptop enrolment is stuck',
    description: 'Device enrolment remains in a pending state after the company portal setup completes.',
    requester: 'Olivia Martin', requesterInitials: 'OM', department: 'People', category: 'Hardware', priority: 'Medium', status: 'Pending',
    assignee: 'Priya Shah', assigneeInitials: 'PS', createdAt: 'Today, 08:21', updatedAt: '34 min ago', sla: '05h 08m', slaRisk: false, asset: 'LT-NEW-118',
    activity: [{ id: 'c1', actor: 'Priya Shah', action: 'Requested the device serial number and enrolment log.', timestamp: '08:44' }]
  },
  {
    id: 'INC-2472', title: 'CRM customer search returns duplicate records',
    description: 'The customer lookup panel intermittently displays duplicate search results for the same account.',
    requester: 'Carlos Diaz', requesterInitials: 'CD', department: 'Sales', category: 'Application', priority: 'High', status: 'In progress',
    assignee: 'Daniel Kim', assigneeInitials: 'DK', createdAt: 'Yesterday, 17:42', updatedAt: '52 min ago', sla: '01h 05m', slaRisk: true, asset: 'CRM-WEB',
    activity: [{ id: 'd1', actor: 'Daniel Kim', action: 'Reproduced the issue and attached a trace for the application team.', timestamp: '08:10' }]
  },
  {
    id: 'INC-2468', title: 'Shared mailbox permissions not applying',
    description: 'Delegated mailbox access has not propagated to two recently added team members.',
    requester: 'Hannah Lee', requesterInitials: 'HL', department: 'Customer Success', category: 'Email', priority: 'Low', status: 'Resolved',
    assignee: 'Mei Chen', assigneeInitials: 'MC', createdAt: 'Yesterday, 14:06', updatedAt: '1h ago', sla: 'Met', slaRisk: false, asset: 'M365-SHARED-08',
    activity: [{ id: 'e1', actor: 'Mei Chen', action: 'Confirmed delegated access and closed the incident.', timestamp: '08:00' }]
  },
  {
    id: 'INC-2461', title: 'MFA prompt looping on mobile devices',
    description: 'A subset of managed mobile devices repeatedly asks users to complete multi-factor authentication.',
    requester: 'Sofia Patel', requesterInitials: 'SP', department: 'Security', category: 'Security', priority: 'Medium', status: 'Open',
    assignee: 'Priya Shah', assigneeInitials: 'PS', createdAt: 'Yesterday, 11:30', updatedAt: '2h ago', sla: '03h 40m', slaRisk: false, asset: 'MOBILE-IAM',
    activity: [{ id: 'f1', actor: 'Sofia Patel', action: 'Submitted a security incident for investigation.', timestamp: '11:30' }]
  }
];

@Injectable({ providedIn: 'root' })
export class IncidentStoreService {
  private readonly _incidents = signal<Incident[]>(initialIncidents);
  readonly incidents = this._incidents.asReadonly();
  readonly openCount = computed(() => this._incidents().filter(item => item.status !== 'Resolved').length);
  readonly criticalCount = computed(() => this._incidents().filter(item => item.priority === 'Critical' && item.status !== 'Resolved').length);
  readonly atRiskCount = computed(() => this._incidents().filter(item => item.slaRisk && item.status !== 'Resolved').length);
  readonly resolvedToday = computed(() => this._incidents().filter(item => item.status === 'Resolved').length);

  createIncident(input: { title: string; description: string; requester: string; category: IncidentCategory; priority: IncidentPriority }): void {
    const initials = input.requester.split(/\s+/).map(part => part[0] ?? '').join('').slice(0, 2).toUpperCase();
    const id = `INC-${2482 + this._incidents().length}`;
    const incident: Incident = {
      ...input, id, requesterInitials: initials || 'NA', department: 'General', status: 'Open', assignee: 'Unassigned',
      assigneeInitials: '—', createdAt: 'Just now', updatedAt: 'Just now', sla: input.priority === 'Critical' ? '00h 30m' : '04h 00m',
      slaRisk: input.priority === 'Critical', asset: 'Not linked',
      activity: [{ id: `${id}-a1`, actor: 'You', action: 'Created this incident.', timestamp: 'Now' }]
    };
    this._incidents.update(items => [incident, ...items]);
  }

  updateStatus(id: string, status: IncidentStatus): void {
    this._incidents.update(items => items.map(item => item.id === id
      ? { ...item, status, updatedAt: 'Just now', activity: [{ id: `${id}-${Date.now()}`, actor: 'You', action: `Changed status to ${status}.`, timestamp: 'Now' }, ...item.activity] }
      : item));
  }

  assignToMe(id: string): void {
    this._incidents.update(items => items.map(item => item.id === id
      ? { ...item, assignee: 'Priya Shah', assigneeInitials: 'PS', updatedAt: 'Just now', activity: [{ id: `${id}-${Date.now()}`, actor: 'You', action: 'Assigned this incident to Priya Shah.', timestamp: 'Now' }, ...item.activity] }
      : item));
  }
}
