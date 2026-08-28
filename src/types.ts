export type IssueType =
  | 'POTHOLE'
  | 'GARBAGE'
  | 'BROKEN_STREETLIGHT'
  | 'ROAD_DAMAGE'
  | 'WATER_LEAKAGE'
  | 'DAMAGED_TRAFFIC_SIGN';

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type TrustStatus = 'HIGH_CONFIDENCE' | 'REVIEW' | 'LOW_CONFIDENCE';

export type TicketStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED';

export type UserRole = 'CITIZEN' | 'OFFICER' | 'ADMIN';

export type EscalationLevel = 0 | 1 | 2 | 3;
// 0: Department Officer
// 1: Department Head (Executive Engineer / Zonal Head)
// 2: District / City Authority (District Collector / Municipal Commissioner)
// 3: State-Level Monitoring (CM Grievance Monitoring Cell)

export type EscalationStatus = 'TRIGGERED' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department_id?: string;
  department_name?: string;
  district?: string;
  phone?: string;
  created_at: string;
  updated_at?: string;
}

export type UserSession = User;

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SlaRule {
  id: string;
  issue_type: IssueType;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  sla_hours: number;
  active: boolean;
}

export interface EscalationRecord {
  id: string;
  ticket_id: string;
  report_id: string;
  previous_level: number;
  new_level: number;
  reason: string;
  triggered_at: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
  status: EscalationStatus;
  department_id: string;
  department_name?: string;
  issue_type: IssueType;
  risk_score: number;
  priority: string;
  time_overdue_hours?: number;
  action_taken?: string;
  notes?: string;
}

export interface AuditLog {
  id: string;
  ticket_id: string;
  report_id?: string;
  user_id?: string;
  user_name?: string;
  user_role?: UserRole | 'SYSTEM';
  action:
    | 'REPORT_CREATED'
    | 'AI_ANALYSIS_COMPLETED'
    | 'DEPARTMENT_ASSIGNED'
    | 'DEPARTMENT_REASSIGNED'
    | 'TICKET_ACKNOWLEDGED'
    | 'STATUS_CHANGED'
    | 'SLA_STARTED'
    | 'SLA_EXPIRED'
    | 'ESCALATION_TRIGGERED'
    | 'ESCALATION_ACKNOWLEDGED'
    | 'ESCALATION_FURTHER'
    | 'PRIORITY_CHANGED'
    | 'OFFICER_NOTE_ADDED'
    | 'NOTE_ADDED'
    | 'SLA_RULE_UPDATED'
    | 'VERIFICATION_PERFORMED'
    | 'TICKET_RESOLVED';
  previous_status?: string;
  new_status?: string;
  timestamp: string;
  notes?: string;
}

export interface InAppNotification {
  id: string;
  user_id?: string;
  target_role?: UserRole | 'ALL';
  target_department_id?: string;
  title: string;
  message: string;
  ticket_id: string;
  report_id: string;
  type: 'ESCALATION' | 'STATUS_UPDATE' | 'NEW_REPORT' | 'SLA_WARNING';
  created_at: string;
  read: boolean;
  is_read?: boolean;
  severity?: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface OfficialNote {
  id: string;
  author: string;
  author_id?: string;
  role: string;
  note: string;
  created_at: string;
  is_internal: boolean;
}

export type DepartmentName =
  | 'Road Maintenance'
  | 'Sanitation & Solid Waste'
  | 'Electrical & Street Lighting'
  | 'Water Supply & Drainage'
  | 'Traffic Management & Safety'
  | 'General Civic Affairs';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface VisionDetection {
  class: string;
  confidence: number;
  bounding_box?: BoundingBox;
}

export interface VisionResult {
  issue_type: IssueType;
  confidence: number;
  detections: VisionDetection[];
  raw_description?: string;
  model_source: 'GEMINI_VISION' | 'YOLO_ADAPTER' | 'HEURISTIC_CV';
}

export interface NearbyFeatures {
  schools: number;
  hospitals: number;
  bus_stops: number;
  major_roads: number;
  railway_stations?: number;
  residential_density: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface GeoContext {
  radius_meters: number;
  location_name: string;
  district: string;
  state: string;
  nearby_features: NearbyFeatures;
  road_context: string;
  distance_to_nearest_school_m?: number;
  distance_to_nearest_hospital_m?: number;
  distance_to_nearest_bus_stop_m?: number;
  nearby_report_count: number;
  is_verified_road_coordinate: boolean;
}

export interface DuplicateDetectionResult {
  is_duplicate: boolean;
  related_report_ids: string[];
  similarity_score: number;
  parent_issue_id?: string;
  notes?: string;
}

export interface TrustEvaluation {
  trust_score: number; // 0 - 100
  status: TrustStatus;
  reasons: string[];
  signals: {
    visual_match: boolean;
    description_alignment_score: number; // 0-100
    location_plausibility: boolean;
    image_reuse_flag: boolean;
    metadata_present: boolean;
  };
}

export interface RiskEvaluation {
  severity_score: number; // 0 - 100
  impact_score: number; // 0 - 100
  risk_score: number; // 0 - 100
  risk_level: RiskLevel;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  contributing_factors: string[];
  recommended_sla_hours: number;
}

export interface DepartmentRouting {
  department: DepartmentName;
  department_id: string;
  sub_division?: string;
  assigned_officer?: string;
  reason: string;
}

export interface CivicReport {
  id: string; // e.g. "REP-849201"
  ticket_id: string; // e.g. "UP-000123"
  image_url: string;
  description: string;
  latitude: number;
  longitude: number;
  address?: string;
  district: string;
  timestamp: string;
  citizen_name?: string;
  citizen_contact?: string;
  citizen_id?: string;

  // SLA & Escalation parameters
  assigned_at?: string;
  sla_hours?: number;
  sla_deadline?: string;
  escalation_level?: number; // 0, 1, 2, 3
  is_overdue?: boolean;
  last_meaningful_action_at?: string;
  official_notes?: OfficialNote[];

  // Analysis results
  vision: VisionResult;
  trust: TrustEvaluation;
  geo_context: GeoContext;
  duplicate: DuplicateDetectionResult;
  risk: RiskEvaluation;
  routing: DepartmentRouting;

  status: TicketStatus;
  status_history: Array<{
    status: TicketStatus;
    updated_at: string;
    note: string;
    updated_by: string;
  }>;
  is_demo: boolean;
}

export interface DashboardMetrics {
  total_reports: number;
  verified_high_confidence: number;
  review_required: number;
  low_confidence_suspicious: number;
  critical_risk_count: number;
  high_risk_count: number;
  moderate_risk_count: number;
  low_risk_count: number;
  department_breakdown: Record<string, number>;
  duplicate_count: number;
  escalated_count?: number;
  overdue_count?: number;
}

export interface DashboardStats {
  total_reports: number;
  high_confidence_reports: number;
  review_required_reports: number;
  low_confidence_reports: number;
  critical_risk_count: number;
  high_risk_count: number;
  moderate_risk_count: number;
  low_risk_count: number;
  resolved_reports: number;
  in_progress_reports: number;
  avg_trust_score: number;
  avg_risk_score: number;
  escalated_reports?: number;
  overdue_reports?: number;
  overdue_tickets_count?: number;
  active_escalations_count?: number;
  department_breakdown: Record<string, { total: number; pending: number; resolved: number }>;
  recent_activity: CivicReport[];
}

export interface CreateReportPayload {
  image_url: string;
  description: string;
  latitude: number;
  longitude: number;
  address?: string;
  district?: string;
  citizen_name?: string;
  citizen_contact?: string;
  citizen_id?: string;
}
