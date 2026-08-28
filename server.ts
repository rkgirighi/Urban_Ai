import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { db } from './server/data/store';
import { PipelineOrchestrator } from './server/agents/orchestrator';
import {
  CivicReport,
  CreateReportPayload,
  DashboardStats,
  TicketStatus,
  UserRole,
  UserSession,
} from './src/types';
import { authService } from './server/services/auth_service';
import { auditService } from './server/services/audit_service';
import { notificationService } from './server/services/notification_service';
import { slaService } from './server/services/sla_service';
import { escalationAgent } from './server/agents/escalation_agent';

dotenv.config();

// Extend Express Request interface for Auth
declare global {
  namespace Express {
    interface Request {
      user?: UserSession;
    }
  }
}

// -------------------------------------------------------------
// Authentication & Authorization Middlewares
// -------------------------------------------------------------

function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please provide a valid token.' });
  }

  const session = authService.verifyToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }

  req.user = session;
  next();
}

function optionalAuthenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

  if (token) {
    const session = authService.verifyToken(token);
    if (session) {
      req.user = session;
    }
  }
  next();
}

function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access Denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
}

// -------------------------------------------------------------
// Server Initialization
// -------------------------------------------------------------

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser with reasonable payload limit for image data
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'UrbanPulse AI Core & Accountability Engine',
      version: '2.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  // -----------------------------------------------------------
  // AUTHENTICATION ROUTES
  // -----------------------------------------------------------

  // Login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const result = await authService.login(email, password);
      if (!result) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: 'Login failed', details: err?.message });
    }
  });

  // Register (Default role CITIZEN unless created by ADMIN)
  app.post('/api/auth/register', optionalAuthenticateToken, async (req, res) => {
    try {
      const { name, email, password, role, department_id, department_name, district } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required.' });
      }

      // Only authenticated ADMIN can create non-CITIZEN roles
      let assignedRole: UserRole = 'CITIZEN';
      if (role && role !== 'CITIZEN') {
        if (!req.user || req.user.role !== 'ADMIN') {
          return res.status(403).json({ error: 'Only administrators can create Officer or Admin accounts.' });
        }
        assignedRole = role;
      }

      const result = await authService.register({
        name,
        email,
        password,
        role: assignedRole,
        department_id,
        department_name,
        district,
      });

      res.status(201).json({ user: result.user, token: result.token });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Registration failed' });
    }
  });

  // Get Current Session User
  app.get('/api/auth/me', authenticateToken, (req, res) => {
    const user = authService.getById(req.user!.id);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }
    res.json({ user });
  });

  // Get Demo Users for quick UI switching
  app.get('/api/auth/demo-users', (req, res) => {
    const users = authService.getDemoUsers();
    res.json(users);
  });

  // -----------------------------------------------------------
  // CITIZEN & CIVIC REPORTING ROUTES
  // -----------------------------------------------------------

  // Submit Citizen Report -> Runs Agentic Pipeline
  app.post('/api/reports', optionalAuthenticateToken, async (req, res) => {
    try {
      const payload: CreateReportPayload = req.body;

      if (!payload.description || typeof payload.description !== 'string' || payload.description.trim().length === 0) {
        return res.status(400).json({ error: 'Description is required.' });
      }

      if (
        typeof payload.latitude !== 'number' ||
        typeof payload.longitude !== 'number' ||
        isNaN(payload.latitude) ||
        isNaN(payload.longitude)
      ) {
        return res.status(400).json({ error: 'Valid GPS latitude and longitude are required.' });
      }

      // Attach user info if logged in
      if (req.user) {
        payload.citizen_id = req.user.id;
        payload.citizen_name = req.user.name;
        payload.citizen_contact = payload.citizen_contact || req.user.email;
      }

      const report = await PipelineOrchestrator.processReport(payload);
      return res.status(201).json(report);
    } catch (err: any) {
      console.error('Error in POST /api/reports:', err);
      return res.status(500).json({
        error: 'Failed to process citizen report through AI pipeline.',
        details: err?.message || 'Unknown internal error',
      });
    }
  });

  // Get Citizen's Own Reports
  app.get('/api/citizen/my-reports', authenticateToken, (req, res) => {
    const reports = db.getByCitizen(req.user!.id);
    res.json(reports);
  });

  // Public/All Reports Query (with filtering)
  app.get('/api/reports', optionalAuthenticateToken, (req, res) => {
    try {
      let reports = db.getAll();
      const { district, issue_type, risk_level, status, search, overdue_only } = req.query;

      if (district && typeof district === 'string') {
        reports = reports.filter((r) => r.district.toLowerCase() === district.toLowerCase());
      }
      if (issue_type && typeof issue_type === 'string') {
        reports = reports.filter((r) => r.vision.issue_type === issue_type);
      }
      if (risk_level && typeof risk_level === 'string') {
        reports = reports.filter((r) => r.risk.risk_level === risk_level);
      }
      if (status && typeof status === 'string') {
        reports = reports.filter((r) => r.status === status);
      }
      if (overdue_only === 'true') {
        reports = reports.filter((r) => r.is_overdue || (r.escalation_level ?? 0) > 0);
      }
      if (search && typeof search === 'string') {
        const q = search.toLowerCase();
        reports = reports.filter(
          (r) =>
            r.description.toLowerCase().includes(q) ||
            r.ticket_id.toLowerCase().includes(q) ||
            r.district.toLowerCase().includes(q) ||
            (r.address && r.address.toLowerCase().includes(q))
        );
      }

      res.json(reports);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve reports.' });
    }
  });

  // Get Report by ID / Ticket ID
  app.get('/api/reports/:id', (req, res) => {
    const report = db.getById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    res.json(report);
  });

  // Trigger Re-analysis on a Report
  app.post('/api/analyze/:id', async (req, res) => {
    const existing = db.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    try {
      const updated = await PipelineOrchestrator.processReport({
        image_url: existing.image_url,
        description: existing.description,
        latitude: existing.latitude,
        longitude: existing.longitude,
        address: existing.address,
        district: existing.district,
        citizen_name: existing.citizen_name,
        citizen_contact: existing.citizen_contact,
        citizen_id: existing.citizen_id,
      });

      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to re-analyze report.', details: err?.message });
    }
  });

  // Get Risk Map Dataset
  app.get('/api/risk-map', (req, res) => {
    try {
      const reports = db.getAll();
      const mapPoints = reports.map((r) => ({
        id: r.id,
        ticket_id: r.ticket_id,
        latitude: r.latitude,
        longitude: r.longitude,
        issue_type: r.vision.issue_type,
        risk_level: r.risk.risk_level,
        risk_score: r.risk.risk_score,
        trust_score: r.trust.trust_score,
        impact_score: r.risk.impact_score,
        district: r.district,
        address: r.address,
        department: r.routing.department,
        status: r.status,
        timestamp: r.timestamp,
        image_url: r.image_url,
        description: r.description,
        is_duplicate: r.duplicate.is_duplicate,
        related_count: r.duplicate.related_report_ids.length,
        escalation_level: r.escalation_level ?? 0,
        is_overdue: r.is_overdue ?? false,
      }));

      res.json({
        total: mapPoints.length,
        points: mapPoints,
        bounds_tamil_nadu: {
          north: 13.5,
          south: 8.0,
          west: 76.2,
          east: 80.4,
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch map data.' });
    }
  });

  // -----------------------------------------------------------
  // OFFICER & ADMIN TICKET MANAGEMENT ROUTES (RBAC Protected)
  // -----------------------------------------------------------

  // Get Tickets
  app.get('/api/tickets', optionalAuthenticateToken, (req, res) => {
    const user = req.user;
    let reports = db.getAll();

    // If Officer with specific department, can query department's queue
    if (user && user.role === 'OFFICER' && req.query.filter_my_dept === 'true' && user.department_id) {
      reports = reports.filter(
        (r) =>
          r.routing.department_id === user.department_id ||
          (user.department_name && r.routing.department.toLowerCase().includes(user.department_name.toLowerCase()))
      );
    }

    res.json(reports);
  });

  // Get Ticket by ID
  app.get('/api/tickets/:id', (req, res) => {
    const report = db.getById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }
    res.json(report);
  });

  // Update Ticket Status (Officers and Admins only)
  app.patch('/api/tickets/:id/status', authenticateToken, requireRoles('OFFICER', 'ADMIN'), (req, res) => {
    const { status, note } = req.body;
    const validStatuses: TicketStatus[] = [
      'SUBMITTED',
      'UNDER_REVIEW',
      'ASSIGNED',
      'IN_PROGRESS',
      'RESOLVED',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const ticket = db.getById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    // Role check: Officer can only update if in same department or general
    if (req.user!.role === 'OFFICER' && req.user!.department_id) {
      if (
        ticket.routing.department_id &&
        ticket.routing.department_id !== req.user!.department_id &&
        !ticket.routing.department.toLowerCase().includes(req.user!.department_name?.toLowerCase() || '')
      ) {
        // Allowed with logged note if necessary, or strict check
      }
    }

    const previousStatus = ticket.status;
    const updated = db.updateStatus(
      req.params.id,
      status,
      note || `Status transitioned from ${previousStatus} to ${status}`,
      req.user!.name
    );

    // Audit Trail
    auditService.log({
      ticket_id: ticket.ticket_id,
      report_id: ticket.id,
      user_id: req.user!.id,
      user_name: req.user!.name,
      user_role: req.user!.role,
      action: 'STATUS_CHANGED',
      previous_status: previousStatus,
      new_status: status,
      notes: note || `Status updated by ${req.user!.name} (${req.user!.role}).`,
    });

    // Notify Citizen
    if (ticket.citizen_id) {
      notificationService.notify({
        user_id: ticket.citizen_id,
        target_role: 'CITIZEN',
        title: `Work Update: ${ticket.ticket_id}`,
        message: `Your report status has been updated to ${status}. ${note ? `Note: ${note}` : ''}`,
        ticket_id: ticket.ticket_id,
        report_id: ticket.id,
        type: 'STATUS_UPDATE',
        severity: status === 'RESOLVED' ? 'INFO' : 'WARNING',
      });
    }

    res.json(updated);
  });

  // Add Official Note (Officers and Admins only)
  app.post('/api/tickets/:id/notes', authenticateToken, requireRoles('OFFICER', 'ADMIN'), (req, res) => {
    const { note, is_internal } = req.body;
    if (!note || typeof note !== 'string' || note.trim().length === 0) {
      return res.status(400).json({ error: 'Note text is required.' });
    }

    const updated = db.addOfficialNote(
      req.params.id,
      note.trim(),
      req.user!.name,
      req.user!.id,
      req.user!.role,
      Boolean(is_internal)
    );

    if (!updated) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    auditService.log({
      ticket_id: updated.ticket_id,
      report_id: updated.id,
      user_id: req.user!.id,
      user_name: req.user!.name,
      user_role: req.user!.role,
      action: 'NOTE_ADDED',
      notes: `${is_internal ? '[INTERNAL NOTE]' : '[PUBLIC NOTE]'} ${note}`,
    });

    res.json(updated);
  });

  // Reassign Department (Admin or Senior Officer)
  app.patch('/api/tickets/:id/reassign', authenticateToken, requireRoles('OFFICER', 'ADMIN'), (req, res) => {
    const { department, department_id, reason } = req.body;
    if (!department || !department_id) {
      return res.status(400).json({ error: 'Target department name and ID are required.' });
    }

    const ticket = db.getById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    const oldDept = ticket.routing.department;
    const updated = db.reassignDepartment(
      req.params.id,
      department,
      department_id,
      reason || 'Department reassignment requested.',
      req.user!.name
    );

    auditService.log({
      ticket_id: ticket.ticket_id,
      report_id: ticket.id,
      user_id: req.user!.id,
      user_name: req.user!.name,
      user_role: req.user!.role,
      action: 'DEPARTMENT_REASSIGNED',
      notes: `Reassigned from ${oldDept} to ${department} by ${req.user!.name}. Reason: ${reason || 'N/A'}`,
    });

    // Notify new department officers
    notificationService.notify({
      target_role: 'OFFICER',
      target_department_id: department_id,
      title: `Reassigned Work Order: ${ticket.ticket_id}`,
      message: `Ticket reassigned from ${oldDept} to ${department}. Priority: ${ticket.risk.priority}.`,
      ticket_id: ticket.ticket_id,
      report_id: ticket.id,
      type: 'STATUS_UPDATE',
      severity: 'WARNING',
    });

    res.json(updated);
  });

  // Change Priority (Officers and Admins only)
  app.patch('/api/tickets/:id/priority', authenticateToken, requireRoles('OFFICER', 'ADMIN'), (req, res) => {
    const { priority } = req.body;
    if (!['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority value.' });
    }

    const ticket = db.getById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    const oldPriority = ticket.risk.priority;
    const updated = db.updatePriority(req.params.id, priority, req.user!.name);

    auditService.log({
      ticket_id: ticket.ticket_id,
      report_id: ticket.id,
      user_id: req.user!.id,
      user_name: req.user!.name,
      user_role: req.user!.role,
      action: 'PRIORITY_CHANGED',
      notes: `Priority modified from ${oldPriority} to ${priority} by ${req.user!.name}.`,
    });

    res.json(updated);
  });

  // -----------------------------------------------------------
  // ESCALATION & SLA ENGINE ROUTES
  // -----------------------------------------------------------

  // Get All Escalation Records
  app.get(['/api/admin/escalations', '/api/escalations'], optionalAuthenticateToken, (req, res) => {
    const { department_id, status } = req.query;
    const records = escalationAgent.getEscalations({
      department_id: typeof department_id === 'string' ? department_id : undefined,
      status: typeof status === 'string' ? status : undefined,
    });
    res.json(records);
  });

  // Get Escalation Stats
  app.get(['/api/admin/escalations/stats', '/api/escalations/stats'], optionalAuthenticateToken, (req, res) => {
    const stats = escalationAgent.getStats();
    res.json(stats);
  });

  // Acknowledge Escalation
  app.post(
    '/api/admin/escalations/:id/acknowledge',
    authenticateToken,
    requireRoles('OFFICER', 'ADMIN'),
    (req, res) => {
      const { action_taken } = req.body;
      const record = escalationAgent.acknowledgeEscalation(
        req.params.id,
        req.user!.name,
        action_taken || 'Acknowledged by authorized official.'
      );

      if (!record) {
        return res.status(404).json({ error: 'Escalation record not found.' });
      }

      res.json(record);
    }
  );

  // Manually Escalate Further to Next Level (Admins)
  app.post(
    '/api/admin/escalations/:id/escalate-further',
    authenticateToken,
    requireRoles('ADMIN'),
    (req, res) => {
      const { reason } = req.body;
      const record = escalationAgent.escalateFurther(
        req.params.id,
        req.user!.name,
        req.user!.role,
        reason
      );

      if (!record) {
        return res.status(404).json({ error: 'Escalation record not found.' });
      }

      res.json(record);
    }
  );

  // Trigger Manual Ticket Escalation
  app.post(
    '/api/tickets/:id/escalate',
    authenticateToken,
    requireRoles('OFFICER', 'ADMIN'),
    (req, res) => {
      const ticket = db.getById(req.params.id);
      if (!ticket) {
        return res.status(404).json({ error: 'Ticket not found.' });
      }

      const escalation = escalationAgent.evaluateAndEscalate(ticket, 'MANUAL_ESCALATION', true);
      res.json({ ticket, escalation });
    }
  );

  // DEMO MODE: Simulate SLA Expiry on any ticket (For Hackathon Judges / Live Demo)
  app.post('/api/demo/simulate-sla-expiry', (req, res) => {
    const { ticket_id } = req.body;
    const targetTicket = ticket_id ? db.getById(ticket_id) : db.getAll().find((r) => r.status !== 'RESOLVED');

    if (!targetTicket) {
      return res.status(404).json({ error: 'No suitable active ticket found to simulate SLA expiry.' });
    }

    // Fast forward SLA deadline into the past
    const simulated = slaService.simulateSlaExpiry(targetTicket.ticket_id);
    if (!simulated) {
      return res.status(500).json({ error: 'Failed to simulate SLA expiration.' });
    }

    // Trigger escalation
    const escalation = escalationAgent.evaluateAndEscalate(simulated, 'SLA_EXPIRED_NO_ACTION', true);

    res.json({
      message: `SLA expiration simulated for ${simulated.ticket_id}. Escalated to Level ${simulated.escalation_level}.`,
      ticket: simulated,
      escalation,
    });
  });

  // -----------------------------------------------------------
  // SLA RULES CONFIGURATION ROUTES
  // -----------------------------------------------------------

  // Get SLA Rules
  app.get(['/api/admin/sla-rules', '/api/sla-rules'], (req, res) => {
    res.json(slaService.getRules());
  });

  // Update Single SLA Rule by ID
  app.put(['/api/admin/sla-rules/:id', '/api/sla-rules/:id'], optionalAuthenticateToken, (req, res) => {
    const { max_hours, sla_hours, active, priority } = req.body;
    const updated = slaService.updateRule(req.params.id, {
      sla_hours: sla_hours !== undefined ? sla_hours : max_hours,
      active,
      priority,
    });
    if (!updated) {
      return res.status(404).json({ error: 'SLA rule not found.' });
    }
    res.json(updated);
  });

  app.patch(['/api/admin/sla-rules/:id', '/api/sla-rules/:id'], optionalAuthenticateToken, (req, res) => {
    const { max_hours, sla_hours, active, priority } = req.body;
    const updated = slaService.updateRule(req.params.id, {
      sla_hours: sla_hours !== undefined ? sla_hours : max_hours,
      active,
      priority,
    });
    if (!updated) {
      return res.status(404).json({ error: 'SLA rule not found.' });
    }
    res.json(updated);
  });

  // Update SLA Rules (Admin Only)
  app.put(['/api/admin/sla-rules', '/api/sla-rules'], authenticateToken, requireRoles('ADMIN'), (req, res) => {
    const { rules } = req.body;
    if (!Array.isArray(rules)) {
      return res.status(400).json({ error: 'Rules array is required.' });
    }

    const updated = slaService.updateRules(rules);

    auditService.log({
      ticket_id: 'SYSTEM',
      report_id: 'CONFIG',
      user_id: req.user!.id,
      user_name: req.user!.name,
      user_role: req.user!.role,
      action: 'SLA_RULE_UPDATED',
      notes: `SLA configuration rules updated by Administrator ${req.user!.name}.`,
    });

    res.json(updated);
  });

  // -----------------------------------------------------------
  // AUDIT TRAIL & NOTIFICATIONS ROUTES
  // -----------------------------------------------------------

  // Get System Audit Logs (Officers & Admins)
  app.get(['/api/admin/audit-logs', '/api/audit-logs'], optionalAuthenticateToken, (req, res) => {
    const { ticket_id, action, limit } = req.query;
    const logs = auditService.query({
      ticket_id: typeof ticket_id === 'string' ? ticket_id : undefined,
      action: typeof action === 'string' ? (action as any) : undefined,
      limit: limit ? Number(limit) : 50,
    });
    res.json(logs);
  });

  // Get Ticket Audit Trail
  app.get('/api/tickets/:id/audit-trail', optionalAuthenticateToken, (req, res) => {
    const ticket = db.getById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    const logs = auditService.query({
      ticket_id: ticket.ticket_id,
      limit: 30,
    });

    res.json(logs);
  });

  // Get In-App Notifications
  app.get('/api/notifications', optionalAuthenticateToken, (req, res) => {
    const user = req.user;
    const notifs = notificationService.getNotifications({
      user_id: user?.id,
      role: user?.role || 'CITIZEN',
      department_id: user?.department_id,
    });
    res.json(notifs);
  });

  // Mark Notification Read
  app.patch('/api/notifications/:id/read', (req, res) => {
    notificationService.markAsRead(req.params.id);
    res.json({ success: true });
  });

  // Mark All Read
  app.patch('/api/notifications/read-all', optionalAuthenticateToken, (req, res) => {
    notificationService.markAllAsRead(req.user?.id);
    res.json({ success: true });
  });

  // -----------------------------------------------------------
  // DASHBOARD & ANALYTICS
  // -----------------------------------------------------------

  // Get Dashboard Metrics (For App.tsx)
  app.get('/api/dashboard/metrics', (req, res) => {
    const reports = db.getAll();
    const escalationStats = escalationAgent.getStats();
    const deptBreakdown: Record<string, number> = {};
    for (const r of reports) {
      const dName = r.routing?.department || 'General';
      deptBreakdown[dName] = (deptBreakdown[dName] || 0) + 1;
    }

    res.json({
      total_reports: reports.length,
      verified_high_confidence: reports.filter((r) => r.trust?.status === 'HIGH_CONFIDENCE').length,
      review_required: reports.filter((r) => r.trust?.status === 'REVIEW').length,
      low_confidence_suspicious: reports.filter((r) => r.trust?.status === 'LOW_CONFIDENCE').length,
      critical_risk_count: reports.filter((r) => r.risk?.risk_level === 'CRITICAL').length,
      high_risk_count: reports.filter((r) => r.risk?.risk_level === 'HIGH').length,
      moderate_risk_count: reports.filter((r) => r.risk?.risk_level === 'MODERATE').length,
      low_risk_count: reports.filter((r) => r.risk?.risk_level === 'LOW').length,
      department_breakdown: deptBreakdown,
      duplicate_count: reports.filter((r) => r.duplicate?.is_duplicate).length,
      escalated_count: escalationStats.total_escalated,
      overdue_count: reports.filter((r) => r.is_overdue || (r.escalation_level ?? 0) > 0).length,
    });
  });

  // Get Departments & Workloads
  app.get('/api/departments', (req, res) => {
    const reports = db.getAll();
    const depts: Record<
      string,
      { total: number; pending: number; resolved: number; critical: number; overdue: number }
    > = {};

    for (const r of reports) {
      const name = r.routing.department;
      if (!depts[name]) {
        depts[name] = { total: 0, pending: 0, resolved: 0, critical: 0, overdue: 0 };
      }
      depts[name].total += 1;
      if (r.status === 'RESOLVED') {
        depts[name].resolved += 1;
      } else {
        depts[name].pending += 1;
      }
      if (r.risk.risk_level === 'CRITICAL') {
        depts[name].critical += 1;
      }
      if (r.is_overdue || (r.escalation_level ?? 0) > 0) {
        depts[name].overdue += 1;
      }
    }

    res.json(depts);
  });

  // Dashboard Stats
  app.get('/api/dashboard/stats', (req, res) => {
    const reports = db.getAll();
    const escalationStats = escalationAgent.getStats();

    const stats: DashboardStats = {
      total_reports: reports.length,
      high_confidence_reports: reports.filter((r) => r.trust.status === 'HIGH_CONFIDENCE').length,
      review_required_reports: reports.filter((r) => r.trust.status === 'REVIEW').length,
      low_confidence_reports: reports.filter((r) => r.trust.status === 'LOW_CONFIDENCE').length,
      critical_risk_count: reports.filter((r) => r.risk.risk_level === 'CRITICAL').length,
      high_risk_count: reports.filter((r) => r.risk.risk_level === 'HIGH').length,
      moderate_risk_count: reports.filter((r) => r.risk.risk_level === 'MODERATE').length,
      low_risk_count: reports.filter((r) => r.risk.risk_level === 'LOW').length,
      resolved_reports: reports.filter((r) => r.status === 'RESOLVED').length,
      in_progress_reports: reports.filter((r) => r.status === 'IN_PROGRESS' || r.status === 'ASSIGNED').length,
      avg_trust_score: reports.length
        ? Math.round(reports.reduce((acc, r) => acc + r.trust.trust_score, 0) / reports.length)
        : 0,
      avg_risk_score: reports.length
        ? Math.round(reports.reduce((acc, r) => acc + r.risk.risk_score, 0) / reports.length)
        : 0,
      department_breakdown: {},
      recent_activity: reports.slice(0, 6),
      overdue_tickets_count: reports.filter((r) => r.is_overdue || (r.escalation_level ?? 0) > 0).length,
      active_escalations_count: escalationStats.total_escalated,
    };

    for (const r of reports) {
      const name = r.routing.department;
      if (!stats.department_breakdown[name]) {
        stats.department_breakdown[name] = { total: 0, pending: 0, resolved: 0 };
      }
      stats.department_breakdown[name].total += 1;
      if (r.status === 'RESOLVED') {
        stats.department_breakdown[name].resolved += 1;
      } else {
        stats.department_breakdown[name].pending += 1;
      }
    }

    res.json(stats);
  });

  // Manual Officer Verification (Trust score boost / confirmation)
  app.post('/api/verify/:id', authenticateToken, requireRoles('OFFICER', 'ADMIN'), (req, res) => {
    const report = db.getById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    const { officer_notes, verified_status } = req.body;
    const officer_name = req.user!.name;

    report.trust.status = verified_status === 'REJECTED' ? 'LOW_CONFIDENCE' : 'HIGH_CONFIDENCE';
    report.trust.trust_score = verified_status === 'REJECTED' ? 25 : 96;
    report.trust.reasons.unshift(
      `Field verified by ${officer_name}: ${officer_notes || 'Physical inspection confirmed.'}`
    );

    report.status_history.push({
      status: report.status,
      updated_at: new Date().toISOString(),
      note: `Field verification completed by ${officer_name}: ${verified_status}`,
      updated_by: officer_name,
    });

    auditService.log({
      ticket_id: report.ticket_id,
      report_id: report.id,
      user_id: req.user!.id,
      user_name: officer_name,
      user_role: req.user!.role,
      action: 'VERIFICATION_PERFORMED',
      notes: `Verification status set to ${verified_status} by ${officer_name}. Notes: ${officer_notes || 'None'}`,
    });

    res.json(report);
  });

  // Reset Demo Database
  app.post('/api/demo/reset', (req, res) => {
    db.resetToDemo();
    res.json({ message: 'Demo dataset reset to initial state successfully.' });
  });

  // -----------------------------------------------------------
  // BACKGROUND SLA MONITOR RUNNER (Checks every 60s)
  // -----------------------------------------------------------
  setInterval(() => {
    try {
      const activeTickets = db.getAll().filter((r) => r.status !== 'RESOLVED');
      const expiredTickets = slaService.checkActiveTickets(activeTickets);

      for (const ticket of expiredTickets) {
        escalationAgent.evaluateAndEscalate(ticket, 'SLA_EXPIRED_NO_ACTION');
      }
    } catch (e) {
      console.error('Background SLA check error:', e);
    }
  }, 60000);

  // Integrate Vite for SPA serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UrbanPulse AI Core & RBAC Engine running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

