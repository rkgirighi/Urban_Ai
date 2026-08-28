import { CivicReport, CreateReportPayload } from '../../src/types';
import { db } from '../data/store';
import { DuplicateService } from '../services/duplicate_service';
import { GeoService } from '../services/geo_service';
import { RiskService } from '../services/risk_service';
import { RoutingService } from '../services/routing_service';
import { TrustService } from '../services/trust_service';
import { VisionService } from '../services/vision_service';
import { slaService } from '../services/sla_service';
import { auditService } from '../services/audit_service';
import { notificationService } from '../services/notification_service';

export class PipelineOrchestrator {
  /**
   * Executes the full automated Civic Intelligence Agent Pipeline:
   * Vision -> Duplicate & Proximity -> Geo 500m Context -> Trust Score -> Risk & Impact -> Department Routing -> SLA Config -> Ticket Creation
   */
  public static async processReport(payload: CreateReportPayload): Promise<CivicReport> {
    const existingReports = db.getAll();

    // 1. Vision Agent: Detect civic issue & bounding boxes
    const vision = await VisionService.analyzeImage(payload.image_url, payload.description);

    // 2. Duplicate Agent: Check proximity + semantic similarity against database
    const duplicate = DuplicateService.detectDuplicate(
      payload.description,
      payload.latitude,
      payload.longitude,
      vision.issue_type,
      existingReports
    );

    // 3. Geo Agent: 500m Context Analysis
    const nearbyReportCount = existingReports.filter(
      (r) =>
        DuplicateService.calculateDistanceMeters(
          payload.latitude,
          payload.longitude,
          r.latitude,
          r.longitude
        ) <= 500
    ).length;

    const geo = GeoService.analyzeRadiusContext(
      payload.latitude,
      payload.longitude,
      nearbyReportCount,
      500
    );

    // 4. Trust Agent: Multi-signal Trust Score (0-100)
    const trust = TrustService.evaluateTrust(vision, payload.description, geo, duplicate);

    // 5. Risk Agent: Explainable Risk & Impact Score (0-100)
    const risk = RiskService.calculateRisk(vision, geo, duplicate);

    // 6. Routing Agent: Identify responsible government agency
    const routing = RoutingService.routeDepartment(vision.issue_type, geo);

    // 7. Ticket Agent: Construct complete structured civic ticket
    const ticketId = db.getNextTicketNumber();
    const reportId = `REP-TN-${Date.now().toString().slice(-4)}`;

    const initialStatus = trust.status === 'LOW_CONFIDENCE' ? 'UNDER_REVIEW' : 'SUBMITTED';

    const newReport: CivicReport = {
      id: reportId,
      ticket_id: ticketId,
      image_url: payload.image_url,
      description: payload.description,
      latitude: payload.latitude,
      longitude: payload.longitude,
      address: payload.address || geo.location_name,
      district: payload.district || geo.district,
      timestamp: new Date().toISOString(),
      citizen_name: payload.citizen_name || 'Verified Citizen',
      citizen_contact: payload.citizen_contact || '',
      citizen_id: payload.citizen_id || 'USR-CIT-001',
      vision,
      trust,
      geo_context: geo,
      duplicate,
      risk,
      routing,
      status: initialStatus,
      status_history: [
        {
          status: initialStatus,
          updated_at: new Date().toISOString(),
          note:
            trust.status === 'LOW_CONFIDENCE'
              ? 'Report flagged for human verification desk due to low trust score.'
              : `Civic issue automatically cataloged with ${risk.risk_level} priority.`,
          updated_by: 'UrbanPulse AI Orchestrator',
        },
      ],
      is_demo: false,
    };

    // Initialize SLA Rules & Deadlines
    slaService.initializeTicketSla(newReport);

    // Record in Audit Trail
    auditService.log({
      ticket_id: newReport.ticket_id,
      report_id: newReport.id,
      user_id: newReport.citizen_id,
      user_name: newReport.citizen_name,
      user_role: 'CITIZEN',
      action: 'REPORT_CREATED',
      new_status: initialStatus,
      notes: `Citizen filed complaint for ${vision.issue_type} in ${newReport.district}.`,
    });

    auditService.log({
      ticket_id: newReport.ticket_id,
      report_id: newReport.id,
      user_name: 'AI Vision & Risk Engine',
      user_role: 'SYSTEM',
      action: 'AI_ANALYSIS_COMPLETED',
      notes: `Issue detected: ${vision.issue_type} (Confidence: ${Math.round(vision.confidence * 100)}%). Trust Score: ${trust.trust_score}/100. Risk Score: ${risk.risk_score}/100 (${risk.risk_level}).`,
    });

    auditService.log({
      ticket_id: newReport.ticket_id,
      report_id: newReport.id,
      user_name: 'Automated Routing Engine',
      user_role: 'SYSTEM',
      action: 'DEPARTMENT_ASSIGNED',
      notes: `Assigned to ${routing.department} (${routing.department_id}). Sub-division: ${routing.sub_division || 'General'}.`,
    });

    // Notify Department Officer
    notificationService.notify({
      target_role: 'OFFICER',
      target_department_id: routing.department_id,
      title: `New Ticket Assigned: ${newReport.ticket_id}`,
      message: `${risk.priority} priority ${vision.issue_type} reported in ${newReport.district}. SLA: ${newReport.sla_hours} hours.`,
      ticket_id: newReport.ticket_id,
      report_id: newReport.id,
      type: 'NEW_REPORT',
      severity: risk.risk_level === 'CRITICAL' ? 'CRITICAL' : 'WARNING',
    });

    // Notify Citizen of Successful Intake
    if (newReport.citizen_id) {
      notificationService.notify({
        user_id: newReport.citizen_id,
        target_role: 'CITIZEN',
        title: `Report Registered: ${newReport.ticket_id}`,
        message: `Your complaint regarding ${vision.issue_type.replace(/_/g, ' ')} has been assigned to ${routing.department}. Expected resolution within ${newReport.sla_hours} hours.`,
        ticket_id: newReport.ticket_id,
        report_id: newReport.id,
        type: 'STATUS_UPDATE',
        severity: 'INFO',
      });
    }

    // Save to Database
    db.add(newReport);

    return newReport;
  }
}

