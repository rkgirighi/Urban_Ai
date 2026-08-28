import { AuditLog, UserRole } from '../../src/types';

class AuditService {
  private logs: AuditLog[] = [];

  constructor() {
    this.seedInitialLogs();
  }

  private seedInitialLogs() {
    this.logs = [
      {
        id: 'AUD-LOG-001',
        ticket_id: 'UP-000101',
        report_id: 'REP-TN-1001',
        user_name: 'Karthik Subramanian',
        user_role: 'CITIZEN',
        action: 'REPORT_CREATED',
        new_status: 'SUBMITTED',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        notes: 'Citizen submitted deep pothole complaint with GPS & photo evidence.',
      },
      {
        id: 'AUD-LOG-002',
        ticket_id: 'UP-000101',
        report_id: 'REP-TN-1001',
        user_name: 'AI Vision & Risk Engine',
        user_role: 'SYSTEM',
        action: 'AI_ANALYSIS_COMPLETED',
        timestamp: new Date(Date.now() - 3600000 * 4 + 2000).toISOString(),
        notes: 'Vision model identified pothole (94% confidence). Risk score evaluated at 92/100 (CRITICAL).',
      },
      {
        id: 'AUD-LOG-003',
        ticket_id: 'UP-000101',
        report_id: 'REP-TN-1001',
        user_name: 'Dispatch Orchestrator',
        user_role: 'SYSTEM',
        action: 'DEPARTMENT_ASSIGNED',
        timestamp: new Date(Date.now() - 3600000 * 4 + 3000).toISOString(),
        notes: 'Assigned to Road Maintenance (Zone 8 Highways Wing). SLA set to 72 hours.',
      },
      {
        id: 'AUD-LOG-004',
        ticket_id: 'UP-000101',
        report_id: 'REP-TN-1001',
        user_name: 'Er. R. Sundaram',
        user_role: 'OFFICER',
        action: 'STATUS_CHANGED',
        previous_status: 'ASSIGNED',
        new_status: 'IN_PROGRESS',
        timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
        notes: 'Repair crew deployed on site with asphalt batching unit and safety barricades.',
      },
    ];
  }

  public log(params: {
    ticket_id: string;
    report_id?: string;
    user_id?: string;
    user_name?: string;
    user_role?: UserRole | 'SYSTEM';
    action: AuditLog['action'];
    previous_status?: string;
    new_status?: string;
    notes?: string;
  }): AuditLog {
    const entry: AuditLog = {
      id: `AUD-LOG-${String(this.logs.length + 1).padStart(4, '0')}`,
      ticket_id: params.ticket_id,
      report_id: params.report_id,
      user_id: params.user_id,
      user_name: params.user_name || 'System Orchestrator',
      user_role: params.user_role || 'SYSTEM',
      action: params.action,
      previous_status: params.previous_status,
      new_status: params.new_status,
      timestamp: new Date().toISOString(),
      notes: params.notes,
    };

    this.logs.unshift(entry);
    return entry;
  }

  public getLogs(filter?: { ticket_id?: string; user_id?: string; action?: string; limit?: number }): AuditLog[] {
    let result = [...this.logs];
    if (filter?.ticket_id) {
      result = result.filter((l) => l.ticket_id === filter.ticket_id || l.report_id === filter.ticket_id);
    }
    if (filter?.user_id) {
      result = result.filter((l) => l.user_id === filter.user_id);
    }
    if (filter?.action) {
      result = result.filter((l) => l.action === filter.action);
    }
    if (filter?.limit && filter.limit > 0) {
      result = result.slice(0, filter.limit);
    }
    return result;
  }

  public query(filter?: { ticket_id?: string; user_id?: string; action?: string; limit?: number }): AuditLog[] {
    return this.getLogs(filter);
  }
}

export const auditService = new AuditService();
