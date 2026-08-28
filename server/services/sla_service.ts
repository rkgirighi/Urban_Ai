import { IssueType, RiskLevel, SlaRule, CivicReport } from '../../src/types';
import { db } from '../data/store';
import { escalationAgent } from '../agents/escalation_agent';
import { auditService } from './audit_service';
import { notificationService } from './notification_service';

class SlaService {
  private rules: SlaRule[] = [];

  constructor() {
    this.seedDefaultRules();
  }

  private seedDefaultRules() {
    // Configurable prototype demo SLA rules (Clearly marked as configurable)
    this.rules = [
      { id: 'SLA-001', issue_type: 'POTHOLE', priority: 'CRITICAL', sla_hours: 72, active: true },
      { id: 'SLA-002', issue_type: 'POTHOLE', priority: 'HIGH', sla_hours: 96, active: true },
      { id: 'SLA-003', issue_type: 'BROKEN_STREETLIGHT', priority: 'HIGH', sla_hours: 96, active: true },
      { id: 'SLA-004', issue_type: 'WATER_LEAKAGE', priority: 'CRITICAL', sla_hours: 48, active: true },
      { id: 'SLA-005', issue_type: 'GARBAGE', priority: 'MODERATE' as any, sla_hours: 120, active: true },
      { id: 'SLA-006', issue_type: 'GARBAGE', priority: 'CRITICAL', sla_hours: 24, active: true },
      { id: 'SLA-007', issue_type: 'DAMAGED_TRAFFIC_SIGN', priority: 'MEDIUM', sla_hours: 48, active: true },
      { id: 'SLA-008', issue_type: 'ROAD_DAMAGE', priority: 'LOW', sla_hours: 120, active: true },
      { id: 'SLA-009', issue_type: 'ROAD_DAMAGE', priority: 'HIGH', sla_hours: 72, active: true },
    ];
  }

  public getRules(): SlaRule[] {
    return [...this.rules];
  }

  public updateRules(rules: SlaRule[]): SlaRule[] {
    if (Array.isArray(rules)) {
      this.rules = [...rules];
    }
    return [...this.rules];
  }

  public updateRule(id: string, updates: Partial<SlaRule> & { max_hours?: number }): SlaRule | null {
    const rule = this.rules.find((r) => r.id === id);
    if (!rule) return null;
    
    if (updates.max_hours !== undefined && updates.sla_hours === undefined) {
      updates.sla_hours = updates.max_hours;
    }
    
    Object.assign(rule, updates);
    return rule;
  }

  public addRule(rule: Omit<SlaRule, 'id'>): SlaRule {
    const newRule: SlaRule = {
      ...rule,
      id: `SLA-${String(this.rules.length + 1).padStart(3, '0')}`,
    };
    this.rules.push(newRule);
    return newRule;
  }

  public deleteRule(id: string): boolean {
    const index = this.rules.findIndex((r) => r.id === id);
    if (index !== -1) {
      this.rules.splice(index, 1);
      return true;
    }
    return false;
  }

  public calculateSlaHours(issueType: IssueType, priority: string, fallbackHours: number = 72): number {
    const matched = this.rules.find(
      (r) => r.active && r.issue_type === issueType && r.priority.toUpperCase() === priority.toUpperCase()
    );
    if (matched) {
      return matched.sla_hours;
    }

    // Default fallback based on priority
    switch (priority.toUpperCase()) {
      case 'CRITICAL':
        return 48;
      case 'HIGH':
        return 72;
      case 'MEDIUM':
      case 'MODERATE':
        return 96;
      case 'LOW':
        return 120;
      default:
        return fallbackHours;
    }
  }

  public initializeTicketSla(report: CivicReport): void {
    const assignedTime = new Date();
    const slaHours = this.calculateSlaHours(
      report.vision.issue_type,
      report.risk.priority,
      report.risk.recommended_sla_hours || 72
    );

    const deadline = new Date(assignedTime.getTime() + slaHours * 3600000);

    report.assigned_at = assignedTime.toISOString();
    report.sla_hours = slaHours;
    report.sla_deadline = deadline.toISOString();
    report.escalation_level = 0;
    report.is_overdue = false;
    report.last_meaningful_action_at = assignedTime.toISOString();

    auditService.log({
      ticket_id: report.ticket_id,
      report_id: report.id,
      action: 'SLA_STARTED',
      notes: `Configured SLA: ${slaHours} hours. Resolution deadline: ${deadline.toLocaleString()}`,
    });
  }

  /**
   * Evaluates if a ticket has recorded meaningful action.
   * Merely opening/viewing does not count.
   * Counts: Status IN_PROGRESS, RESOLVED, or recent official action note.
   */
  public hasMeaningfulAction(report: CivicReport): boolean {
    if (report.status === 'RESOLVED') return true;
    if (report.status === 'IN_PROGRESS') return true;

    // Check if official notes exist with action
    if (report.official_notes && report.official_notes.length > 0) {
      return true;
    }

    // If still SUBMITTED or ASSIGNED without notes, no meaningful action
    return false;
  }

  /**
   * Periodic SLA monitor check - returns list of expired tickets requiring escalation
   */
  public checkActiveTickets(tickets?: CivicReport[]): CivicReport[] {
    const reports = tickets || db.getAll();
    const now = Date.now();
    const expiredTickets: CivicReport[] = [];

    for (const report of reports) {
      if (report.status === 'RESOLVED') continue;

      if (!report.sla_deadline) {
        // Compute deadline if missing
        this.initializeTicketSla(report);
        continue;
      }

      const deadlineTime = new Date(report.sla_deadline).getTime();
      const isExpired = now > deadlineTime;
      const meaningfulAction = this.hasMeaningfulAction(report);

      if (isExpired && !meaningfulAction) {
        if (!report.is_overdue) {
          report.is_overdue = true;

          auditService.log({
            ticket_id: report.ticket_id,
            report_id: report.id,
            action: 'SLA_EXPIRED',
            notes: `SLA of ${report.sla_hours || 72} hours exceeded without meaningful progress. Triggering Escalation Engine.`,
          });
        }

        expiredTickets.push(report);
      }
    }

    return expiredTickets;
  }

  /**
   * Hackathon Demo Feature: Simulate SLA Expiry instantly on a ticket
   */
  public simulateSlaExpiry(ticketId: string): CivicReport | null {
    const report = db.getById(ticketId);
    if (!report) return null;

    // Set deadline to past (e.g. 18 hours ago)
    const simulatedPastDeadline = new Date(Date.now() - 18 * 3600000);
    const assignedTime = new Date(Date.now() - 90 * 3600000);

    report.assigned_at = assignedTime.toISOString();
    report.sla_deadline = simulatedPastDeadline.toISOString();
    report.is_overdue = true;

    // Reset status to ASSIGNED if needed to simulate inaction
    if (report.status === 'RESOLVED') {
      report.status = 'ASSIGNED';
    }

    auditService.log({
      ticket_id: report.ticket_id,
      report_id: report.id,
      user_name: 'Hackathon Demo Simulator',
      user_role: 'ADMIN',
      action: 'SLA_EXPIRED',
      notes: 'Demo Simulation: Advanced time by 72+ hours. SLA expired without recorded field progress.',
    });

    // Trigger Escalation Engine immediately
    escalationAgent.evaluateAndEscalate(report, 'SLA_EXPIRED_NO_ACTION', true);

    return report;
  }
}

export const slaService = new SlaService();
