import { DepartmentName, DepartmentRouting, GeoContext, IssueType } from '../../src/types';

export class RoutingService {
  /**
   * Deterministically routes issue to relevant civic agency with jurisdictional context.
   */
  public static routeDepartment(issueType: IssueType, geo: GeoContext): DepartmentRouting {
    const district = geo.district || 'Tamil Nadu';

    switch (issueType) {
      case 'POTHOLE':
      case 'ROAD_DAMAGE':
        return {
          department: 'Road Maintenance',
          department_id: `DEPT-ROAD-${district.substring(0, 3).toUpperCase()}`,
          sub_division: `${district} Highways & Municipal Road Infrastructure Cell`,
          assigned_officer: 'Assistant Executive Engineer (Roads)',
          reason: `Road surface repair, cavity patching, and asphalt restoration assigned to ${district} Highways division.`,
        };

      case 'GARBAGE':
        return {
          department: 'Sanitation & Solid Waste',
          department_id: `DEPT-SAN-${district.substring(0, 3).toUpperCase()}`,
          sub_division: `${district} Municipal Solid Waste & Health Sanitation Wing`,
          assigned_officer: 'Sanitary Inspector',
          reason: 'Solid waste clearance, compactor vehicle dispatch, and dumpster sanitization.',
        };

      case 'BROKEN_STREETLIGHT':
        return {
          department: 'Electrical & Street Lighting',
          department_id: `DEPT-ELEC-${district.substring(0, 3).toUpperCase()}`,
          sub_division: `${district} Urban Electrical & Luminaire Maintenance Section`,
          assigned_officer: 'Junior Electrical Engineer',
          reason: 'Streetlight luminaire replacement, pole stabilizing, and public lighting safety inspection.',
        };

      case 'WATER_LEAKAGE':
        return {
          department: 'Water Supply & Drainage',
          department_id: `DEPT-WATER-${district.substring(0, 3).toUpperCase()}`,
          sub_division: `${district} Metro Water & Underground Drainage Board`,
          assigned_officer: 'Pipeline & Valve Operations Engineer',
          reason: 'Water main rupture isolation, trench repair, and potable water distribution maintenance.',
        };

      case 'DAMAGED_TRAFFIC_SIGN':
        return {
          department: 'Traffic Management & Safety',
          department_id: `DEPT-TRAF-${district.substring(0, 3).toUpperCase()}`,
          sub_division: `${district} Traffic Engineering & Road Safety Cell`,
          assigned_officer: 'Traffic Safety Inspector',
          reason: 'Regulatory traffic signage fabrication and pole re-erection for motorist safety.',
        };

      default:
        return {
          department: 'General Civic Affairs',
          department_id: `DEPT-GEN-${district.substring(0, 3).toUpperCase()}`,
          sub_division: 'Civic Grievance Redressal Cell',
          assigned_officer: 'Duty Grievance Officer',
          reason: 'General civic complaint triage and manual agency assignment.',
        };
    }
  }
}
