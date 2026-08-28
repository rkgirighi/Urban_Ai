import { DuplicateDetectionResult, GeoContext, IssueType, RiskEvaluation, RiskLevel, VisionResult } from '../../src/types';

export class RiskService {
  /**
   * Evaluates Risk and Impact scores with transparent factor breakdown.
   */
  public static calculateRisk(
    vision: VisionResult,
    geo: GeoContext,
    duplicate: DuplicateDetectionResult
  ): RiskEvaluation {
    const factors: string[] = [];

    // 1. Base Severity by Issue Type & Vision Confidence
    let baseSeverity = 50;
    switch (vision.issue_type) {
      case 'POTHOLE':
        baseSeverity = 75;
        factors.push('+ High vehicular accident & two-wheeler skid hazard (Asphalt pothole)');
        break;
      case 'WATER_LEAKAGE':
        baseSeverity = 70;
        factors.push('+ Potable water loss and underground road foundation wash-away hazard');
        break;
      case 'BROKEN_STREETLIGHT':
        baseSeverity = 60;
        factors.push('+ Electrical safety risk & night visibility compromise');
        break;
      case 'GARBAGE':
        baseSeverity = 65;
        factors.push('+ Public hygiene hazard & pedestrian walkway obstruction');
        break;
      case 'DAMAGED_TRAFFIC_SIGN':
        baseSeverity = 45;
        factors.push('+ Traffic safety warning sign impairment');
        break;
      case 'ROAD_DAMAGE':
        baseSeverity = 40;
        factors.push('+ Pavement cracking and surface aggregate wear');
        break;
    }

    // Adjust severity by vision confidence
    const severity_score = Math.round(
      Math.min(95, Math.max(15, baseSeverity * (0.8 + vision.confidence * 0.2)))
    );

    // 2. Impact Calculation (Public Exposure & Vulnerability)
    let impactPoints = 30; // Baseline

    if (geo.nearby_features.schools > 0) {
      const schoolPts = geo.nearby_features.schools * 15;
      impactPoints += schoolPts;
      factors.push(`+ Vulnerable pedestrian zone: ${geo.nearby_features.schools} school(s) located within 500m radius`);
    }

    if (geo.nearby_features.hospitals > 0) {
      const hospPts = geo.nearby_features.hospitals * 12;
      impactPoints += hospPts;
      factors.push(`+ Emergency route: ${geo.nearby_features.hospitals} healthcare facility/hospital nearby`);
    }

    if (geo.nearby_features.bus_stops >= 2) {
      impactPoints += 15;
      factors.push(`+ High transit density: ${geo.nearby_features.bus_stops} bus stops within 500m radius`);
    }

    if (geo.nearby_features.major_roads > 0) {
      impactPoints += 10;
      factors.push(`+ High-traffic arterial corridor: ${geo.road_context}`);
    }

    if (duplicate.related_report_ids.length > 0 || duplicate.is_duplicate) {
      const crowdBonus = Math.min(20, (duplicate.related_report_ids.length + 1) * 6);
      impactPoints += crowdBonus;
      factors.push(`+ High citizen complaint volume (${duplicate.related_report_ids.length + 1} related reports in cluster)`);
    }

    const impact_score = Math.round(Math.min(98, Math.max(15, impactPoints)));

    // 3. Combined Risk Score (Weighted: 45% Severity, 55% Public Impact)
    const rawRisk = severity_score * 0.45 + impact_score * 0.55;
    const risk_score = Math.round(Math.min(99, Math.max(10, rawRisk)));

    // Determine Risk Level & Priority
    let risk_level: RiskLevel = 'MODERATE';
    let priority: RiskEvaluation['priority'] = 'MEDIUM';
    let slaHours = 48;

    if (risk_score >= 76) {
      risk_level = 'CRITICAL';
      priority = 'CRITICAL';
      slaHours = 12;
    } else if (risk_score >= 51) {
      risk_level = 'HIGH';
      priority = 'HIGH';
      slaHours = 24;
    } else if (risk_score >= 26) {
      risk_level = 'MODERATE';
      priority = 'MEDIUM';
      slaHours = 48;
    } else {
      risk_level = 'LOW';
      priority = 'LOW';
      slaHours = 96;
    }

    return {
      severity_score,
      impact_score,
      risk_score,
      risk_level,
      priority,
      contributing_factors: factors,
      recommended_sla_hours: slaHours,
    };
  }
}
