import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Incident, IncidentCategory, IncidentPriority, IncidentStatus } from '../../core/models/incident.model';
import { IncidentStoreService } from '../../core/services/incident-store.service';

@Component({
  selector: 'esd-incident-workspace',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-content">
      <div class="page-heading"><div><div class="eyebrow">SERVICE OPERATIONS <span>•</span> THURSDAY, 18 DECEMBER 2026</div><h1>Incident management</h1><p class="page-subtitle">Monitor, prioritise and resolve issues across your organisation.</p></div><div class="heading-actions"><button class="button button-secondary" type="button" (click)="exportCsv()"><span>↓</span> Export</button><button class="button button-primary" type="button" (click)="createOpen.set(true)"><span>＋</span> New incident</button></div></div>

      <div class="kpi-grid">
        <article class="kpi-card"><div class="kpi-top"><span class="kpi-label">Open incidents</span><span class="kpi-icon icon-blue">◉</span></div><div class="kpi-value">{{ store.openCount() }}<span class="kpi-change positive">↓ 8.2%</span></div><div class="kpi-foot">Compared with last week</div><div class="sparkline spark-blue"><i style="height:34%"></i><i style="height:50%"></i><i style="height:42%"></i><i style="height:66%"></i><i style="height:57%"></i><i style="height:78%"></i><i style="height:62%"></i><i style="height:90%"></i><i style="height:72%"></i></div></article>
        <article class="kpi-card"><div class="kpi-top"><span class="kpi-label">Critical incidents</span><span class="kpi-icon icon-red">⚑</span></div><div class="kpi-value">{{ store.criticalCount() }}<span class="kpi-change negative">↑ 1 today</span></div><div class="kpi-foot">Requires immediate attention</div><div class="mini-progress"><span class="progress-red" style="width:24%"></span></div></article>
        <article class="kpi-card"><div class="kpi-top"><span class="kpi-label">SLA at risk</span><span class="kpi-icon icon-amber">◷</span></div><div class="kpi-value">{{ store.atRiskCount() }}<span class="kpi-change neutral">Needs review</span></div><div class="kpi-foot">Across active incidents</div><div class="mini-progress"><span class="progress-amber" style="width:38%"></span></div></article>
        <article class="kpi-card"><div class="kpi-top"><span class="kpi-label">Resolved today</span><span class="kpi-icon icon-green">✓</span></div><div class="kpi-value">{{ store.resolvedToday() }}<span class="kpi-change positive">On track</span></div><div class="kpi-foot">Within agreed SLA targets</div><div class="mini-progress"><span class="progress-green" style="width:76%"></span></div></article>
      </div>

      <div class="content-grid">
        <section class="panel incident-panel">
          <div class="panel-header"><div><h2>Incident queue</h2><p>All reported issues across your workspace</p></div><button class="more-button" type="button" (click)="clearFilters()">↻ Reset filters</button></div>
          <div class="filter-row"><label class="search-box"><span>⌕</span><input aria-label="Search incidents" type="search" placeholder="Search by ID, title or requester" [value]="search()" (input)="search.set($any($event.target).value)" /></label><select aria-label="Filter by status" [value]="statusFilter()" (change)="statusFilter.set($any($event.target).value)"><option value="All">All statuses</option><option>Open</option><option>In progress</option><option>Pending</option><option>Resolved</option></select><select aria-label="Filter by priority" [value]="priorityFilter()" (change)="priorityFilter.set($any($event.target).value)"><option value="All">All priorities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></div>
          <div class="queue-summary"><span>{{ filteredIncidents().length }} incidents</span><span class="queue-live"><i></i> Live queue <span class="queue-dot">•</span> Updated just now</span></div>
          <div class="table-scroll"><table><thead><tr><th>INCIDENT</th><th>PRIORITY</th><th>STATUS</th><th>ASSIGNEE</th><th>SLA</th></tr></thead><tbody>
            @for (incident of filteredIncidents(); track incident.id) {
              <tr [class.selected-row]="selectedId() === incident.id" (click)="selectedId.set(incident.id)" (keydown.enter)="selectedId.set(incident.id)" tabindex="0" [attr.aria-selected]="selectedId() === incident.id">
                <td><div class="incident-cell"><strong>{{ incident.title }}</strong><small>{{ incident.id }} <span>·</span> {{ incident.requester }}</small></div></td>
                <td><span class="priority" [class]="'priority priority-' + incident.priority.toLowerCase()"><i></i>{{ incident.priority }}</span></td>
                <td><span class="status" [class]="'status status-' + statusClass(incident.status)">{{ incident.status }}</span></td>
                <td><div class="assignee-cell"><span class="avatar avatar-small" [class.avatar-purple]="incident.assigneeInitials === 'PS'" [class.avatar-blue]="incident.assigneeInitials === 'DK'" [class.avatar-orange]="incident.assigneeInitials === 'MC'">{{ incident.assigneeInitials }}</span><span>{{ incident.assignee }}</span></div></td>
                <td><span class="sla" [class.sla-risk]="incident.slaRisk">{{ incident.slaRisk ? '⚠ ' : '' }}{{ incident.sla }}</span></td>
              </tr>
            } @empty { <tr><td colspan="5" class="empty-state">No incidents match your filters.</td></tr> }
          </tbody></table></div>
          <div class="panel-footer"><span>Showing {{ filteredIncidents().length }} of {{ store.incidents().length }} incidents</span><span class="pagination"><button disabled>‹</button><b>1</b><button disabled>›</button></span></div>
        </section>

        @if (selectedIncident(); as incident) {
          <aside class="panel detail-panel"><div class="detail-header"><div><span class="detail-id">{{ incident.id }}</span><span class="detail-priority" [class]="'detail-priority detail-' + incident.priority.toLowerCase()">{{ incident.priority }} priority</span></div><button class="more-button" type="button" (click)="copyId(incident.id)">Copy ID</button></div>
            <h2 class="detail-title">{{ incident.title }}</h2><p class="detail-description">{{ incident.description }}</p>
            <div class="detail-actions"><button class="button button-primary button-compact" type="button" (click)="assignToMe(incident.id)">Assign to me</button><select aria-label="Update incident status" [value]="incident.status" (change)="updateStatus(incident.id, $any($event.target).value)"><option>Open</option><option>In progress</option><option>Pending</option><option>Resolved</option></select></div>
            <div class="detail-section"><h3>Incident details</h3><div class="detail-fields"><div><span>Requester</span><strong><span class="avatar avatar-small avatar-lilac">{{ incident.requesterInitials }}</span>{{ incident.requester }}</strong></div><div><span>Department</span><strong>{{ incident.department }}</strong></div><div><span>Category</span><strong>{{ incident.category }}</strong></div><div><span>Linked asset</span><strong>{{ incident.asset }}</strong></div><div><span>Assigned to</span><strong>{{ incident.assignee }}</strong></div><div><span>Created</span><strong>{{ incident.createdAt }}</strong></div></div></div>
            <div class="detail-section activity-section"><div class="activity-heading"><h3>Activity timeline</h3><span>{{ incident.activity.length }} updates</span></div><div class="timeline">@for (event of incident.activity; track event.id) { <div class="timeline-item"><span class="timeline-marker"></span><div><strong>{{ event.actor }}</strong><p>{{ event.action }}</p><small>{{ event.timestamp }}</small></div></div> }</div></div>
          </aside>
        } @else { <aside class="panel detail-panel detail-empty"><span class="empty-detail-icon">◎</span><h2>Select an incident</h2><p>Choose an incident from the queue to view its details and activity.</p></aside> }
      </div>
      <div class="footnote"><span>Relay Service Desk <b>•</b> Portfolio demonstration</span><span>All records are synthetic sample data</span></div>
    </section>

    @if (createOpen()) {
      <div class="modal-backdrop" (click)="createOpen.set(false)" (keydown.escape)="createOpen.set(false)"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="new-incident-title" (click)="$event.stopPropagation()"><div class="modal-heading"><div><span class="eyebrow">SERVICE DESK</span><h2 id="new-incident-title">Create incident</h2><p>Capture an issue and route it to the service team.</p></div><button class="icon-button" type="button" (click)="createOpen.set(false)" aria-label="Close">×</button></div>
        <form [formGroup]="incidentForm" (ngSubmit)="submitIncident()"><label>Incident title<input formControlName="title" placeholder="e.g. Cannot access shared drive" /></label>@if (incidentForm.controls.title.invalid && incidentForm.controls.title.touched) { <small class="field-error">Enter a title with at least 6 characters.</small> }<label>Description<textarea formControlName="description" rows="3" placeholder="Describe the issue and its impact"></textarea></label><div class="form-row"><label>Requester<input formControlName="requester" placeholder="Full name" /></label><label>Category<select formControlName="category"><option>Application</option><option>Access</option><option>Network</option><option>Hardware</option><option>Email</option><option>Security</option></select></label></div><label>Priority<select formControlName="priority"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label><div class="modal-actions"><button class="button button-secondary" type="button" (click)="createOpen.set(false)">Cancel</button><button class="button button-primary" type="submit" [disabled]="incidentForm.invalid">Create incident</button></div></form>
      </section></div>
    }
  `
})
export class IncidentWorkspaceComponent {
  readonly store = inject(IncidentStoreService);
  private readonly fb = inject(FormBuilder);
  readonly search = signal('');
  readonly statusFilter = signal('All');
  readonly priorityFilter = signal('All');
  readonly selectedId = signal('INC-2481');
  readonly createOpen = signal(false);
  readonly selectedIncident = computed(() => this.store.incidents().find(item => item.id === this.selectedId()) ?? null);
  readonly filteredIncidents = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.store.incidents().filter(item => {
      const matchesQuery = !query || [item.id, item.title, item.requester, item.assignee].some(value => value.toLowerCase().includes(query));
      const matchesStatus = this.statusFilter() === 'All' || item.status === this.statusFilter();
      const matchesPriority = this.priorityFilter() === 'All' || item.priority === this.priorityFilter();
      return matchesQuery && matchesStatus && matchesPriority;
    });
  });
  readonly incidentForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(6)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    requester: ['', Validators.required],
    category: ['Application' as IncidentCategory, Validators.required],
    priority: ['Medium' as IncidentPriority, Validators.required]
  });

  statusClass(status: IncidentStatus): string { return status.toLowerCase().replaceAll(' ', '-'); }
  clearFilters(): void { this.search.set(''); this.statusFilter.set('All'); this.priorityFilter.set('All'); }
  updateStatus(id: string, status: string): void { this.store.updateStatus(id, status as IncidentStatus); }
  assignToMe(id: string): void { this.store.assignToMe(id); }
  copyId(id: string): void { void navigator.clipboard?.writeText(id); }
  submitIncident(): void {
    if (this.incidentForm.invalid) { this.incidentForm.markAllAsTouched(); return; }
    this.store.createIncident(this.incidentForm.getRawValue());
    this.selectedId.set(this.store.incidents()[0].id);
    this.incidentForm.reset({ title: '', description: '', requester: '', category: 'Application', priority: 'Medium' });
    this.createOpen.set(false);
  }
  exportCsv(): void {
    const rows = this.store.incidents();
    const headers = ['ID', 'Title', 'Requester', 'Department', 'Category', 'Priority', 'Status', 'Assignee', 'SLA'];
    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const csv = [headers.join(','), ...rows.map(row => [row.id, row.title, row.requester, row.department, row.category, row.priority, row.status, row.assignee, row.sla].map(escape).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a'); link.href = url; link.download = 'relay-incidents.csv'; link.click(); URL.revokeObjectURL(url);
  }
}
