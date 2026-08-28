import { CivicReport, EscalationRecord, EscalationStatus, UserRole } from '../../src/types';
import { auditService } from '../services/audit_service';
import { notificationService } from '../services/notification_service';

export const ESCALATION_HIERARCHY = {
  0: {
    level: 0,
    title: 'Department Officer',
    description: 'Field Execution Officer / Junior Engineer',
  },
  1: {
    level: 1,
    title: 'Department Head',
    description: 'Executive Engineer / Zonal Superintendent',
  },
  2: {
    level: 2,
    title: 'District / City Authority',
    description: 'District Collector / Municipal Corporation Commissioner',
  },
  3: {
    level: 3,
    title: 'State-Level Monitoring',
    description: 'CM Grievance Monitoring Cell / State Urban Development Authority',
  },
} as const;

class EscalationAgent {
  private escalations: EscalationRecord[] = [];

  constructor() {
    this.seedInitialEscalations();
  }

  private seedInitialEscalations() {
    // Seed an initial Level 1 escalation for demo realism
    this.escalations = [
      {
        id: 'ESC-REC-001',
        ticket_id: 'UP-000103',
        report_id: 'REP-TN-1003',
        previous_level: 0,
        new_level: 1,
        reason: 'Ticket exceeded configured SLA of 48 hours with no meaningful progress note recorded.',
        triggered_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        status: 'TRIGGERED',
        department_id: 'DEPT-WATER-MDU',
        department_name: 'Water Supply & Drainage',
        issue_type: 'WATER_LEAKAGE',
        risk_score: 85,
        priority: 'CRITICAL',
        time_overdue_hours: 12,
      },
    ];
  }

  public getEscalations(filter?: { department_id?: string; status?: string }): EscalationRecord[] {
    let result = [...this.escalations];
    if (filter?.department_id) {
      result = result.filter((e) => e.department_id === filter.department_id);
    }
    if (filter?.status) {
      result = result.filter((e) => e.status === filter.status);
    }
    return result;
  }

  public getById(id: string): EscalationRecord | undefined {
    return this.escalations.find((e) => e.id === id || e.ticket_id === id);
  }

  /**
   * Evaluate whether a ticket needs escalation and execute the transition.
   */
  public evaluateAndEscalate(
    report: CivicReport,
    reasonCode: 'SLA_EXPIRED_NO_ACTION' | 'MANUAL_ESCALATION' | 'CRITICAL_RISK_BREACH',
    forceAdvance: boolean = false
  ): EscalationRecord | null {
    const currentLevel = report.escalation_level ?? 0;
    const nextLevel = Math.min(3, currentLevel + 1);

    // If already at level 3 and not forcing, check if active escalation exists
    const existingActive = this.escalations.find(
      (e) => e.ticket_id === report.ticket_id && (e.status === 'TRIGGERED' || e.status === 'IN_PROGRESS')
    );

    if (existingActive && !forceAdvance && existingActive.new_level >= nextLevel) {
      return existingActive;
    }

    const previousLevel = currentLevel;
    report.escalation_level = nextLevel;
    report.is_overdue = true;

    // Calculate overdue hours if SLA deadline exists
    let overdueHours = 0;
    if (report.sla_deadline) {
      const diffMs = Date.now() - new Date(report.sla_deadline).getTime();
      overdueHours = Math.max(1, Math.round(diffMs / 3600000));
    }

    const authorityName = ESCALATION_HIERARCHY[nextLevel as 0 | 1 | 2 | 3]?.title || 'Higher Authority';

    // Formulate objective reason statement
    const reason =
      reasonCode === 'MANUAL_ESCALATION'
        ? `Manual escalation requested to ${authorityName} due to civic urgency.`
        : `Ticket exceeded configured SLA of ${report.sla_hours || 72} hours. No meaningful status update recorded by department. Escalated to ${authorityName}.`;

    const record: EscalationRecord = {
      id: `ESC-${String(this.escalations.length + 1).padStart(3, '0')}`,
      ticket_id: report.ticket_id,
      report_id: report.id,
      previous_level: previousLevel,
      new_level: nextLevel,
      reason,
      triggered_at: new Date().toISOString(),
      status: 'TRIGGERED',
      department_id: report.routing.department_id,
      department_name: report.routing.department,
      issue_type: report.vision.issue_type,
      risk_score: report.risk.risk_score,
      priority: report.risk.priority,
      time_overdue_hours: overdueHours,
    };

    this.escalations.unshift(record);

    // 1. Log to Audit Trail
    auditService.log({
      ticket_id: report.ticket_id,
      report_id: report.id,
      action: 'ESCALATION_TRIGGERED',
      previous_status: report.status,
      new_status: report.status,
      notes: `Escalated from Level ${previousLevel} (${ESCALATION_HIERARCHY[previousLevel as 0 | 1 | 2 | 3]?.title}) to Level ${nextLevel} (${authorityName}). Reason: ${reason}`,
    });

    // 2. Add to Ticket Status History
    report.status_history.push({
      status: report.status,
      updated_at: new Date().toISOString(),
      note: `🚨 Auto-Escalated to LEVEL ${nextLevel} (${authorityName}) due to SLA expiration without action.`,
      updated_by: 'Accountability & SLA Engine',
    });

    // 3. Notify Officer & Department Head
    notificationService.notify({
      target_role: 'OFFICER',
      target_department_id: report.routing.department_id,
      title: `🚨 Escalation Level ${nextLevel}: ${report.ticket_id}`,
      message: `Work order for ${report.vision.issue_type} in ${report.district} has exceeded SLA and escalated to ${authorityName}.`,
      ticket_id: report.ticket_id,
      report_id: report.id,
      type: 'ESCALATION',
      severity: 'CRITICAL',
    });

    // 4. Notify Admin Control Center
    notificationService.notify({
      target_role: 'ADMIN',
      title: `🚨 SLA Escalation Alert: ${report.ticket_id} (${report.routing.department})`,
      message: `${report.risk.priority} priority ticket escalated to Level ${nextLevel} (${authorityName}). Risk: ${report.risk.risk_score}/100.`,
      ticket_id: report.ticket_id,
      report_id: report.id,
      type: 'ESCALATION',
      severity: 'CRITICAL',
    });

    // 5. If Citizen ID exists, notify citizen with simplified polite message
    if (report.citizen_id || report.citizen_name) {
      notificationService.notify({
        user_id: report.citizen_id,
        target_role: 'CITIZEN',
        title: `Report Update: ${report.ticket_id}`,
        message:
          'Your report has exceeded the configured response time and has been escalated for higher-level municipal monitoring.',
        ticket_id: report.ticket_id,
        report_id: report.id,
        type: 'STATUS_UPDATE',
        severity: 'WARNING',
      });
    }

    return record;
  }

  /**
   * Acknowledge an escalation
   */
  public acknowledgeEscalation(
    escalationId: string,
    acknowledgedBy: string,
    actionNotes?: string
  ): EscalationRecord | null {
    const record = this.escalations.find((e) => e.id === escalationId);
    if (!record) return null;

    record.status = 'ACKNOWLEDGED';
    record.acknowledged_at = new Date().toISOString();
    record.acknowledged_by = acknowledgedBy;
    if (actionNotes) {
      record.action_taken = actionNotes;
    }

    auditService.log({
      ticket_id: record.ticket_id,
      report_id: record.report_id,
      user_name: acknowledgedBy,
      user_role: 'ADMIN',
      action: 'ESCALATION_ACKNOWLEDGED',
      notes: `Escalation Level ${record.new_level} acknowledged by ${acknowledgedBy}. ${actionNotes || 'Action plan initiated.'}`,
    });

    return record;
  }

  /**
   * Manually escalate further to next level
   */
  public escalateFurther(
    escalationId: string,
    performedBy: string,
    userRole: UserRole,
    reasonNotes?: string
  ): EscalationRecord | null {
    const record = this.escalations.find((e) => e.id === escalationId);
    if (!record) return null;

    const nextLevel = Math.min(3, record.new_level + 1);
    const prevLevel = record.new_level;
    record.previous_level = prevLevel;
    record.new_level = nextLevel;
    record.status = 'TRIGGERED';
    record.triggered_at = new Date().toISOString();
    record.reason = reasonNotes || `Further escalated by ${performedBy} (${userRole}) to Level ${nextLevel}.`;

    auditService.log({
      ticket_id: record.ticket_id,
      report_id: record.report_id,
      user_name: performedBy,
      user_role: userRole,
      action: 'ESCALATION_FURTHER',
      notes: `Ticket manually escalated from Level ${prevLevel} to Level ${nextLevel} (${ESCALATION_HIERARCHY[nextLevel as 0 | 1 | 2 | 3]?.title}) by ${performedBy}.`,
    });

    return record;
  }

  public getStats(): {
    total_escalated: number;
    critical_escalations: number;
    overdue_count: number;
    pending_acknowledgement: number;
    level_breakdown: Record<number, number>;
    department_escalations: Record<string, number>;
  } {
    const active = this.escalations.filter((e) => e.status !== 'RESOLVED');
    const levelBreakdown: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
    const deptBreakdown: Record<string, number> = {};

    for (const esc of active) {
      levelBreakdown[esc.new_level] = (levelBreakdown[esc.new_level] || 0) + 1;
      const dept = esc.department_name || esc.department_id;
      deptBreakdown[dept] = (deptBreakdown[dept] || 0) + 1;
    }

    return {
      total_escalated: active.length,
      critical_escalations: active.filter((e) => e.priority === 'CRITICAL').length,
      overdue_count: active.filter((e) => (e.time_overdue_hours ?? 0) > 0).length,
      pending_acknowledgement: active.filter((e) => e.status === 'TRIGGERED').length,
      level_breakdown: levelBreakdown,
      department_escalations: deptBreakdown,
    };
  }
}

export const escalationAgent = new EscalationAgent();
