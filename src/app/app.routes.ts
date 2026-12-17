import { Routes } from '@angular/router';
import { IncidentWorkspaceComponent } from './features/incidents/incident-workspace.component';

export const routes: Routes = [
  { path: '', component: IncidentWorkspaceComponent, title: 'Incident workspace | Relay' },
  { path: 'incidents', component: IncidentWorkspaceComponent, title: 'Incidents | Relay' },
  { path: '**', redirectTo: '' }
];
