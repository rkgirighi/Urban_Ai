import { CivicReport, IssueType, RiskLevel } from '../../src/types';

// Pre-seeded realistic Tamil Nadu Civic Reports (Explicitly DEMO DATA)
export const initialDemoReports: CivicReport[] = [
  {
    id: 'REP-TN-1001',
    ticket_id: 'UP-000101',
    citizen_id: 'USR-CIT-001',
    image_url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
    description: 'Deep 4-foot pothole near Anna Nagar East Metro station and Government Higher Secondary School. Heavy two-wheeler skidding risk during rains.',
    latitude: 13.0850,
    longitude: 80.2180,
    address: '2nd Avenue, Near Anna Nagar East Metro & Govt School, Chennai',
    district: 'Chennai',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    citizen_name: 'Karthik Subramanian',
    citizen_contact: '+91 98401 23456',
    assigned_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    sla_hours: 72,
    sla_deadline: new Date(Date.now() + 3600000 * 68).toISOString(),
    escalation_level: 0,
    is_overdue: false,
    last_meaningful_action_at: new Date(Date.now() - 3600000 * 1).toISOString(),
    official_notes: [
      {
        id: 'NOTE-001',
        author: 'Er. R. Sundaram',
        author_id: 'USR-OFF-001',
        role: 'OFFICER',
        note: 'Cold-mix asphalt patch unit dispatched. Barricading installed.',
        created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
        is_internal: false,
      },
    ],
    vision: {
      issue_type: 'POTHOLE',
      confidence: 0.94,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'pothole',
          confidence: 0.94,
          bounding_box: { x: 22, y: 35, width: 56, height: 48 },
        },
      ],
      raw_description: 'Severe surface crater with exposed aggregate and water pooling on arterial road.',
    },
    trust: {
      trust_score: 93,
      status: 'HIGH_CONFIDENCE',
      reasons: [
        'Detected pothole visual signature closely matches citizen description',
        'Reported GPS coordinates verified along 2nd Avenue urban road network',
        'Zero duplicate image hash reuse detected',
        'Camera metadata and timestamps align with submission window',
      ],
      signals: {
        visual_match: true,
        description_alignment_score: 95,
        location_plausibility: true,
        image_reuse_flag: false,
        metadata_present: true,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'Anna Nagar East, Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 2,
        hospitals: 1,
        bus_stops: 3,
        major_roads: 1,
        railway_stations: 1,
        residential_density: 'HIGH',
      },
      road_context: 'Major Arterial Road (Dual Carriageway)',
      distance_to_nearest_school_m: 65,
      distance_to_nearest_hospital_m: 210,
      distance_to_nearest_bus_stop_m: 90,
      nearby_report_count: 5,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: false,
      related_report_ids: ['REP-TN-1004'],
      similarity_score: 0.88,
      notes: 'Parent primary report for Anna Nagar 2nd Avenue cluster (2 supporting reports)',
    },
    risk: {
      severity_score: 84,
      impact_score: 95,
      risk_score: 92,
      risk_level: 'CRITICAL',
      priority: 'CRITICAL',
      contributing_factors: [
        '+ High physical cavity severity (84/100) with edge fracture',
        '+ Immediate proximity to Anna Nagar Govt School entrance (<70m)',
        '+ Situated on a high-traffic urban transit corridor with bus stop within 90m',
        '+ Multiple citizen complaints logged in 500m radius during past 48h',
      ],
      recommended_sla_hours: 12,
    },
    routing: {
      department: 'Road Maintenance',
      department_id: 'DEPT-ROAD-CHN',
      sub_division: 'Zone 8 (Anna Nagar) Highways & Bridges Wing',
      assigned_officer: 'Er. R. Sundaram (Assistant Executive Engineer)',
      reason: 'Asphalt cavity on main public road requires immediate cold-mix/hot-mix patch work.',
    },
    status: 'IN_PROGRESS',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        note: 'Report submitted via UrbanPulse Citizen Portal.',
        updated_by: 'System Pipeline',
      },
      {
        status: 'UNDER_REVIEW',
        updated_at: new Date(Date.now() - 3600000 * 3).toISOString(),
        note: 'AI risk score 92 (Critical). Auto-escalated to Zone 8 field engineer.',
        updated_by: 'Automated Dispatch Agent',
      },
      {
        status: 'ASSIGNED',
        updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        note: 'Assigned to Quick Response Asphalt Repair Unit Team #4.',
        updated_by: 'Control Room Admin',
      },
      {
        status: 'IN_PROGRESS',
        updated_at: new Date(Date.now() - 3600000 * 1).toISOString(),
        note: 'Repair crew deployed on site with safety barricades.',
        updated_by: 'Er. R. Sundaram',
      },
    ],
    is_demo: true,
  },
  {
    id: 'REP-TN-1002',
    ticket_id: 'UP-000102',
    citizen_id: 'USR-CIT-002',
    image_url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    description: 'Overflowing municipal solid waste dumpster spreading onto pedestrian footpath near Gandhipuram bus terminal. Stray animals scattering garbage.',
    latitude: 11.0168,
    longitude: 76.9558,
    address: 'Cross Cut Road, Near Gandhipuram Bus Stand, Coimbatore',
    district: 'Coimbatore',
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
    citizen_name: 'Priya Ananth',
    citizen_contact: '+91 94432 88710',
    assigned_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    sla_hours: 24,
    sla_deadline: new Date(Date.now() + 3600000 * 16).toISOString(),
    escalation_level: 0,
    is_overdue: false,
    vision: {
      issue_type: 'GARBAGE',
      confidence: 0.96,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'garbage',
          confidence: 0.96,
          bounding_box: { x: 15, y: 20, width: 70, height: 60 },
        },
      ],
      raw_description: 'Uncollected organic and plastic waste overflowing onto asphalt pavement.',
    },
    trust: {
      trust_score: 95,
      status: 'HIGH_CONFIDENCE',
      reasons: [
        'Detected solid waste buildup corroborates description with 96% vision confidence',
        'Location matches commercial hub at Gandhipuram Cross Cut Road',
        'No deceptive imagery indicators detected',
      ],
      signals: {
        visual_match: true,
        description_alignment_score: 96,
        location_plausibility: true,
        image_reuse_flag: false,
        metadata_present: true,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'Gandhipuram, Coimbatore',
      district: 'Coimbatore',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 1,
        hospitals: 2,
        bus_stops: 5,
        major_roads: 2,
        railway_stations: 0,
        residential_density: 'HIGH',
      },
      road_context: 'Commercial Shopping Avenue & Transit Hub',
      distance_to_nearest_school_m: 140,
      distance_to_nearest_hospital_m: 180,
      distance_to_nearest_bus_stop_m: 35,
      nearby_report_count: 3,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: false,
      related_report_ids: [],
      similarity_score: 0.22,
    },
    risk: {
      severity_score: 72,
      impact_score: 86,
      risk_score: 81,
      risk_level: 'CRITICAL',
      priority: 'CRITICAL',
      contributing_factors: [
        '+ High public footfall area adjacent to major bus station (35m)',
        '+ Biological and public health risk near multiple eateries and commercial stalls',
        '+ Footpath blockage forcing pedestrians onto active motor lanes',
      ],
      recommended_sla_hours: 8,
    },
    routing: {
      department: 'Sanitation & Solid Waste',
      department_id: 'DEPT-SAN-CBE',
      sub_division: 'Central Zone Sanitation Division',
      assigned_officer: 'S. Murugesan (Sanitary Inspector)',
      reason: 'Dumpster overflow and organic waste obstruction in heavy commercial transit zone.',
    },
    status: 'ASSIGNED',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 8).toISOString(),
        note: 'Report created by citizen.',
        updated_by: 'System Pipeline',
      },
      {
        status: 'ASSIGNED',
        updated_at: new Date(Date.now() - 3600000 * 6).toISOString(),
        note: 'Dispatched to Compactor Truck Route #12.',
        updated_by: 'Sanitation Superindent',
      },
    ],
    is_demo: true,
  },
  {
    id: 'REP-TN-1003',
    ticket_id: 'UP-000103',
    citizen_id: 'USR-CIT-001',
    image_url: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32b?auto=format&fit=crop&w=800&q=80',
    description: 'High pressure drinking water distribution pipeline burst on West Veli Street near Meenakshi Amman Temple. Water flooding the road and low water pressure in nearby houses.',
    latitude: 9.9195,
    longitude: 78.1193,
    address: 'West Veli Street, Near Temple South Gate, Madurai',
    district: 'Madurai',
    timestamp: new Date(Date.now() - 3600000 * 60).toISOString(),
    citizen_name: 'Muthukumar G.',
    citizen_contact: '+91 97890 55432',
    assigned_at: new Date(Date.now() - 3600000 * 60).toISOString(),
    sla_hours: 48,
    sla_deadline: new Date(Date.now() - 3600000 * 12).toISOString(), // Expired 12 hours ago!
    escalation_level: 1, // Escalated to Level 1
    is_overdue: true,
    vision: {
      issue_type: 'WATER_LEAKAGE',
      confidence: 0.91,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'water_leakage',
          confidence: 0.91,
          bounding_box: { x: 30, y: 40, width: 45, height: 50 },
        },
      ],
      raw_description: 'Continuous underground main pipe gush creating surface street flooding.',
    },
    trust: {
      trust_score: 91,
      status: 'HIGH_CONFIDENCE',
      reasons: [
        'Visual water torrent detection matches citizen report',
        'Madurai civic GIS shows TWAD 300mm ductile iron water main under this coordinate',
        'High location credibility score',
      ],
      signals: {
        visual_match: true,
        description_alignment_score: 92,
        location_plausibility: true,
        image_reuse_flag: false,
        metadata_present: true,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'Madurai Heritage Zone, Madurai',
      district: 'Madurai',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 3,
        hospitals: 1,
        bus_stops: 4,
        major_roads: 1,
        residential_density: 'HIGH',
      },
      road_context: 'High-Density Heritage Bazaar Lane',
      distance_to_nearest_school_m: 95,
      distance_to_nearest_hospital_m: 320,
      distance_to_nearest_bus_stop_m: 110,
      nearby_report_count: 2,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: false,
      related_report_ids: [],
      similarity_score: 0.15,
    },
    risk: {
      severity_score: 79,
      impact_score: 88,
      risk_score: 85,
      risk_level: 'CRITICAL',
      priority: 'CRITICAL',
      contributing_factors: [
        '+ Potable water resource loss estimated at 12,000 litres/hr',
        '+ Risk of foundation undermining for adjacent heritage commercial masonry buildings',
        '+ Road sub-base weakening and erosion',
      ],
      recommended_sla_hours: 6,
    },
    routing: {
      department: 'Water Supply & Drainage',
      department_id: 'DEPT-WATER-MDU',
      sub_division: 'Madurai Corporation Metro Water Board (South Zone)',
      assigned_officer: 'Er. K. Alagarsamy (Pipeline Engineer)',
      reason: 'Underground pipeline rupture requiring valve isolation and trench replacement.',
    },
    status: 'SUBMITTED',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 60).toISOString(),
        note: 'Ticket created with priority CRITICAL.',
        updated_by: 'System Pipeline',
      },
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        note: '🚨 Auto-Escalated to LEVEL 1 (Department Head) due to SLA expiration (48h) without recorded field action.',
        updated_by: 'Accountability & SLA Engine',
      },
    ],
    is_demo: true,
  },
  {
    id: 'REP-TN-1004',
    ticket_id: 'UP-000104',
    citizen_id: 'USR-CIT-001',
    image_url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80',
    description: 'Pothole and damaged road near 2nd Avenue Anna Nagar near metro. Dangerous for bikes at night.',
    latitude: 13.0854,
    longitude: 80.2185,
    address: 'Near Anna Nagar 2nd Ave intersection, Chennai',
    district: 'Chennai',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    citizen_name: 'Dinesh Kumar',
    citizen_contact: '+91 99620 11223',
    assigned_at: new Date(Date.now() - 3600000 * 1).toISOString(),
    sla_hours: 72,
    sla_deadline: new Date(Date.now() + 3600000 * 71).toISOString(),
    escalation_level: 0,
    is_overdue: false,
    vision: {
      issue_type: 'POTHOLE',
      confidence: 0.89,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'pothole',
          confidence: 0.89,
          bounding_box: { x: 28, y: 38, width: 44, height: 40 },
        },
      ],
      raw_description: 'Road cavity adjacent to storm drain grating.',
    },
    trust: {
      trust_score: 88,
      status: 'HIGH_CONFIDENCE',
      reasons: [
        'Detected road defect aligns with report text',
        'Coordinates correspond to 60m radius of existing primary incident REP-TN-1001',
      ],
      signals: {
        visual_match: true,
        description_alignment_score: 90,
        location_plausibility: true,
        image_reuse_flag: false,
        metadata_present: true,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'Anna Nagar East, Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 2,
        hospitals: 1,
        bus_stops: 3,
        major_roads: 1,
        residential_density: 'HIGH',
      },
      road_context: 'Major Arterial Road',
      distance_to_nearest_school_m: 80,
      distance_to_nearest_hospital_m: 230,
      distance_to_nearest_bus_stop_m: 105,
      nearby_report_count: 5,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: true,
      related_report_ids: ['REP-TN-1001'],
      similarity_score: 0.91,
      parent_issue_id: 'REP-TN-1001',
      notes: 'Grouped as SUPPORTING REPORT for primary issue UP-000101 (64m distance proximity)',
    },
    risk: {
      severity_score: 78,
      impact_score: 90,
      risk_score: 86,
      risk_level: 'CRITICAL',
      priority: 'CRITICAL',
      contributing_factors: [
        '+ Corroborates active critical incident UP-000101',
        '+ Boosts urgency weight (+15%) via duplicate crowd corroboration',
      ],
      recommended_sla_hours: 12,
    },
    routing: {
      department: 'Road Maintenance',
      department_id: 'DEPT-ROAD-CHN',
      sub_division: 'Zone 8 (Anna Nagar)',
      assigned_officer: 'Er. R. Sundaram',
      reason: 'Supporting complaint grouped into active road repair work order UP-000101.',
    },
    status: 'IN_PROGRESS',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 1).toISOString(),
        note: 'AI detected duplicate cluster with UP-000101. Linked as supporting report.',
        updated_by: 'Duplicate Detection Engine',
      },
      {
        status: 'IN_PROGRESS',
        updated_at: new Date(Date.now() - 3600000 * 1).toISOString(),
        note: 'Consolidated into crew repair schedule.',
        updated_by: 'System Orchestrator',
      },
    ],
    is_demo: true,
  },
  {
    id: 'REP-TN-1005',
    ticket_id: 'UP-000105',
    citizen_id: 'USR-CIT-002',
    image_url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
    description: 'Broken streetlight pole tilting dangerously with exposed electrical wiring dangling near Thillai Nagar 11th Cross walking lane.',
    latitude: 10.8271,
    longitude: 78.6881,
    address: '11th Cross Road, Thillai Nagar, Tiruchirappalli',
    district: 'Tiruchirappalli',
    timestamp: new Date(Date.now() - 3600000 * 14).toISOString(),
    citizen_name: 'Dr. S. Meenakshi',
    citizen_contact: '+91 94870 33211',
    assigned_at: new Date(Date.now() - 3600000 * 14).toISOString(),
    sla_hours: 96,
    sla_deadline: new Date(Date.now() + 3600000 * 82).toISOString(),
    escalation_level: 0,
    is_overdue: false,
    vision: {
      issue_type: 'BROKEN_STREETLIGHT',
      confidence: 0.93,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'broken_streetlight',
          confidence: 0.93,
          bounding_box: { x: 35, y: 15, width: 30, height: 75 },
        },
      ],
      raw_description: 'Damaged luminaire casing and structural tilt of street lamppost.',
    },
    trust: {
      trust_score: 92,
      status: 'HIGH_CONFIDENCE',
      reasons: [
        'Broken luminaire and pole tilt confirmed by computer vision',
        'Residential street location confirmed in Trichy municipality database',
      ],
      signals: {
        visual_match: true,
        description_alignment_score: 94,
        location_plausibility: true,
        image_reuse_flag: false,
        metadata_present: true,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'Thillai Nagar, Tiruchirappalli',
      district: 'Tiruchirappalli',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 1,
        hospitals: 2,
        bus_stops: 2,
        major_roads: 1,
        residential_density: 'HIGH',
      },
      road_context: 'Residential Feeder Street with Evening Walkers',
      distance_to_nearest_school_m: 220,
      distance_to_nearest_hospital_m: 160,
      distance_to_nearest_bus_stop_m: 190,
      nearby_report_count: 1,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: false,
      related_report_ids: [],
      similarity_score: 0.1,
    },
    risk: {
      severity_score: 68,
      impact_score: 72,
      risk_score: 70,
      risk_level: 'HIGH',
      priority: 'HIGH',
      contributing_factors: [
        '+ Electrical hazard (exposed live wire possibility during monsoon)',
        '+ Poor evening visibility creating dark zone in residential street',
        '+ Close to private clinic & pharmacy frequented by elderly citizens (160m)',
      ],
      recommended_sla_hours: 24,
    },
    routing: {
      department: 'Electrical & Street Lighting',
      department_id: 'DEPT-ELEC-TRY',
      sub_division: 'Trichy Municipal Electrical Maintenance Ward 42',
      assigned_officer: 'J. Balakrishnan (Junior Electrical Engineer)',
      reason: 'Hazardous lighting fixture and power cabling requiring line isolation and pole restoration.',
    },
    status: 'UNDER_REVIEW',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 14).toISOString(),
        note: 'Report created.',
        updated_by: 'System Pipeline',
      },
      {
        status: 'UNDER_REVIEW',
        updated_at: new Date(Date.now() - 3600000 * 10).toISOString(),
        note: 'Verified by control room operator.',
        updated_by: 'Admin Dispatcher',
      },
    ],
    is_demo: true,
  },
  {
    id: 'REP-TN-1006',
    ticket_id: 'UP-000106',
    citizen_id: 'USR-CIT-001',
    image_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    description: 'Speed limit and school zone warning sign knocked down and bent on Salem Bypass service lane.',
    latitude: 11.6643,
    longitude: 78.1460,
    address: 'Omalur Main Road / Bypass Junction, Salem',
    district: 'Salem',
    timestamp: new Date(Date.now() - 3600000 * 20).toISOString(),
    citizen_name: 'Anand V.',
    citizen_contact: '+91 98940 99887',
    assigned_at: new Date(Date.now() - 3600000 * 20).toISOString(),
    sla_hours: 48,
    sla_deadline: new Date(Date.now() + 3600000 * 28).toISOString(),
    escalation_level: 0,
    is_overdue: false,
    vision: {
      issue_type: 'DAMAGED_TRAFFIC_SIGN',
      confidence: 0.88,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'damaged_traffic_sign',
          confidence: 0.88,
          bounding_box: { x: 25, y: 30, width: 50, height: 55 },
        },
      ],
      raw_description: 'Reflective regulatory traffic sign board bent 90 degrees.',
    },
    trust: {
      trust_score: 87,
      status: 'HIGH_CONFIDENCE',
      reasons: [
        'Vision model identified damaged traffic sign',
        'Location corresponds to Omalur highway bypass service road',
      ],
      signals: {
        visual_match: true,
        description_alignment_score: 88,
        location_plausibility: true,
        image_reuse_flag: false,
        metadata_present: true,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'Omalur Main Road, Salem',
      district: 'Salem',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 1,
        hospitals: 0,
        bus_stops: 2,
        major_roads: 2,
        residential_density: 'MEDIUM',
      },
      road_context: 'National Highway Service Lane & Secondary Junction',
      distance_to_nearest_school_m: 180,
      distance_to_nearest_hospital_m: 850,
      distance_to_nearest_bus_stop_m: 210,
      nearby_report_count: 1,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: false,
      related_report_ids: [],
      similarity_score: 0.08,
    },
    risk: {
      severity_score: 48,
      impact_score: 52,
      risk_score: 50,
      risk_level: 'MODERATE',
      priority: 'MEDIUM',
      contributing_factors: [
        '+ Speed reduction signage missing near school approach',
        '+ Service road traffic merging onto highway',
      ],
      recommended_sla_hours: 48,
    },
    routing: {
      department: 'Traffic Management & Safety',
      department_id: 'DEPT-TRAF-SLM',
      sub_division: 'Salem City Traffic Engineering Cell',
      assigned_officer: 'Inspector V. Selvaraj',
      reason: 'Damaged regulatory school zone sign requiring steel post replacement.',
    },
    status: 'RESOLVED',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 20).toISOString(),
        note: 'Report submitted.',
        updated_by: 'System Pipeline',
      },
      {
        status: 'ASSIGNED',
        updated_at: new Date(Date.now() - 3600000 * 16).toISOString(),
        note: 'Assigned to Highway Signage fabrication depot.',
        updated_by: 'Traffic Cell Admin',
      },
      {
        status: 'RESOLVED',
        updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        note: 'New retro-reflective sign board installed and verified on site.',
        updated_by: 'Inspector V. Selvaraj',
      },
    ],
    is_demo: true,
  },
  {
    id: 'REP-TN-1007',
    ticket_id: 'UP-000107',
    citizen_id: 'USR-CIT-002',
    image_url: 'https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&w=800&q=80',
    description: 'Minor road surface peeling and small aggregate loosening along residential lane in Vellore Fort area.',
    latitude: 12.9202,
    longitude: 79.1325,
    address: 'Fort Round Road, Near Vellore Fort, Vellore',
    district: 'Vellore',
    timestamp: new Date(Date.now() - 3600000 * 30).toISOString(),
    citizen_name: 'A. Ramanathan',
    citizen_contact: '+91 93451 44556',
    assigned_at: new Date(Date.now() - 3600000 * 30).toISOString(),
    sla_hours: 120,
    sla_deadline: new Date(Date.now() + 3600000 * 90).toISOString(),
    escalation_level: 0,
    is_overdue: false,
    vision: {
      issue_type: 'ROAD_DAMAGE',
      confidence: 0.82,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'road_damage',
          confidence: 0.82,
          bounding_box: { x: 30, y: 40, width: 40, height: 35 },
        },
      ],
      raw_description: 'Mild bitumen wear and surface crack pattern.',
    },
    trust: {
      trust_score: 84,
      status: 'HIGH_CONFIDENCE',
      reasons: [
        'Minor asphalt crack matches description',
        'Valid geographic position',
      ],
      signals: {
        visual_match: true,
        description_alignment_score: 86,
        location_plausibility: true,
        image_reuse_flag: false,
        metadata_present: true,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'Fort Round Road, Vellore',
      district: 'Vellore',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 0,
        hospitals: 0,
        bus_stops: 1,
        major_roads: 0,
        residential_density: 'LOW',
      },
      road_context: 'Low-Volume Heritage Access Loop',
      distance_to_nearest_school_m: 450,
      distance_to_nearest_hospital_m: 900,
      distance_to_nearest_bus_stop_m: 350,
      nearby_report_count: 0,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: false,
      related_report_ids: [],
      similarity_score: 0.05,
    },
    risk: {
      severity_score: 22,
      impact_score: 20,
      risk_score: 21,
      risk_level: 'LOW',
      priority: 'LOW',
      contributing_factors: [
        '+ Low traffic pedestrian perimeter road',
        '+ No critical public assets (schools/hospitals) within 400m',
        '+ Early-stage surface wear without vehicle axle impact risk',
      ],
      recommended_sla_hours: 120,
    },
    routing: {
      department: 'Road Maintenance',
      department_id: 'DEPT-ROAD-VEL',
      sub_division: 'Vellore Corporation Ward 18',
      assigned_officer: 'Er. C. Natarajan',
      reason: 'Minor asphalt surface sealing scheduled under routine quarterly maintenance.',
    },
    status: 'SUBMITTED',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 30).toISOString(),
        note: 'Logged in routine maintenance register.',
        updated_by: 'System Pipeline',
      },
    ],
    is_demo: true,
  },
  {
    id: 'REP-TN-1008',
    ticket_id: 'UP-000108',
    citizen_id: 'USR-CIT-001',
    image_url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
    description: 'Suspicious test submission: Generic indoor stock image uploaded claiming to be a huge road sinkhole in Tirunelveli.',
    latitude: 8.7139,
    longitude: 77.7567,
    address: 'High Ground Road, Tirunelveli',
    district: 'Tirunelveli',
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
    citizen_name: 'Anonymous Reporter',
    citizen_contact: '',
    assigned_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    sla_hours: 72,
    sla_deadline: new Date(Date.now() + 3600000 * 66).toISOString(),
    escalation_level: 0,
    is_overdue: false,
    vision: {
      issue_type: 'ROAD_DAMAGE',
      confidence: 0.31,
      model_source: 'GEMINI_VISION',
      detections: [
        {
          class: 'unclear_artifact',
          confidence: 0.31,
          bounding_box: { x: 10, y: 10, width: 80, height: 80 },
        },
      ],
      raw_description: 'Visual evidence does not clearly indicate road infrastructure defect.',
    },
    trust: {
      trust_score: 34,
      status: 'LOW_CONFIDENCE',
      reasons: [
        'Image does not display recognizable civic damage (Low vision confidence: 31%)',
        'Significant discrepancy between text description ("huge sinkhole") and uploaded photo',
        'Duplicate image signature detected in training/stock datasets',
        'Marked as Suspicious Report — Manual Officer Field Verification Required',
      ],
      signals: {
        visual_match: false,
        description_alignment_score: 25,
        location_plausibility: true,
        image_reuse_flag: true,
        metadata_present: false,
      },
    },
    geo_context: {
      radius_meters: 500,
      location_name: 'High Ground, Tirunelveli',
      district: 'Tirunelveli',
      state: 'Tamil Nadu',
      nearby_features: {
        schools: 1,
        hospitals: 1,
        bus_stops: 1,
        major_roads: 1,
        residential_density: 'MEDIUM',
      },
      road_context: 'District Road',
      distance_to_nearest_school_m: 290,
      distance_to_nearest_hospital_m: 350,
      distance_to_nearest_bus_stop_m: 240,
      nearby_report_count: 0,
      is_verified_road_coordinate: true,
    },
    duplicate: {
      is_duplicate: false,
      related_report_ids: [],
      similarity_score: 0.12,
    },
    risk: {
      severity_score: 30,
      impact_score: 35,
      risk_score: 32,
      risk_level: 'MODERATE',
      priority: 'MEDIUM',
      contributing_factors: [
        '+ Report trust score is Low (34/100); verification required before resource dispatch',
        '+ Flagged for human control desk review',
      ],
      recommended_sla_hours: 72,
    },
    routing: {
      department: 'General Civic Affairs',
      department_id: 'DEPT-GEN-TNV',
      sub_division: 'Civic Grievance Verification Cell',
      assigned_officer: 'Duty Verification Officer',
      reason: 'Low trust score and visual anomaly require manual citizen follow-up.',
    },
    status: 'UNDER_REVIEW',
    status_history: [
      {
        status: 'SUBMITTED',
        updated_at: new Date(Date.now() - 3600000 * 6).toISOString(),
        note: 'Report submitted.',
        updated_by: 'System Pipeline',
      },
      {
        status: 'UNDER_REVIEW',
        updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        note: 'Flagged as LOW_CONFIDENCE (Trust Score 34). Placed in Manual Verification Queue.',
        updated_by: 'Trust Agent Engine',
      },
    ],
    is_demo: true,
  },
];

// In-Memory Database Store
class ReportDatabase {
  private reports: CivicReport[] = [];

  constructor() {
    this.resetToDemo();
  }

  public resetToDemo(): void {
    // Deep clone demo reports
    this.reports = JSON.parse(JSON.stringify(initialDemoReports));
  }

  public getAll(): CivicReport[] {
    return [...this.reports].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  public getById(id: string): CivicReport | undefined {
    return this.reports.find((r) => r.id === id || r.ticket_id === id);
  }

  public getByCitizen(citizenIdOrEmail: string): CivicReport[] {
    return this.reports
      .filter((r) => r.citizen_id === citizenIdOrEmail || r.citizen_contact?.includes(citizenIdOrEmail))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public getByDepartment(departmentId: string): CivicReport[] {
    return this.reports
      .filter((r) => r.routing.department_id === departmentId || r.routing.department.toLowerCase().includes(departmentId.toLowerCase()))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public add(report: CivicReport): CivicReport {
    this.reports.unshift(report);
    return report;
  }

  public updateStatus(
    id: string,
    newStatus: CivicReport['status'],
    note: string,
    updatedBy: string
  ): CivicReport | null {
    const report = this.getById(id);
    if (!report) return null;

    report.status = newStatus;
    report.last_meaningful_action_at = new Date().toISOString();

    if (newStatus === 'RESOLVED') {
      report.is_overdue = false;
      report.escalation_level = 0;
    }

    report.status_history.push({
      status: newStatus,
      updated_at: new Date().toISOString(),
      note,
      updated_by: updatedBy,
    });
    return report;
  }

  public addOfficialNote(
    id: string,
    note: string,
    author: string,
    authorId: string,
    role: string,
    isInternal: boolean = false
  ): CivicReport | null {
    const report = this.getById(id);
    if (!report) return null;

    if (!report.official_notes) {
      report.official_notes = [];
    }

    report.official_notes.push({
      id: `NOTE-${Date.now().toString().slice(-4)}`,
      author,
      author_id: authorId,
      role,
      note,
      created_at: new Date().toISOString(),
      is_internal: isInternal,
    });

    report.last_meaningful_action_at = new Date().toISOString();
    return report;
  }

  public reassignDepartment(
    id: string,
    newDept: CivicReport['routing']['department'],
    newDeptId: string,
    reason: string,
    updatedBy: string
  ): CivicReport | null {
    const report = this.getById(id);
    if (!report) return null;

    const oldDept = report.routing.department;
    report.routing.department = newDept;
    report.routing.department_id = newDeptId;
    report.routing.reason = reason;

    report.status_history.push({
      status: report.status,
      updated_at: new Date().toISOString(),
      note: `Department reassigned from ${oldDept} to ${newDept} by ${updatedBy}. Reason: ${reason}`,
      updated_by: updatedBy,
    });

    return report;
  }

  public updatePriority(
    id: string,
    newPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
    updatedBy: string
  ): CivicReport | null {
    const report = this.getById(id);
    if (!report) return null;

    const oldPriority = report.risk.priority;
    report.risk.priority = newPriority;
    report.risk.risk_level = newPriority === 'MEDIUM' ? 'MODERATE' : newPriority;

    report.status_history.push({
      status: report.status,
      updated_at: new Date().toISOString(),
      note: `Priority changed from ${oldPriority} to ${newPriority} by ${updatedBy}.`,
      updated_by: updatedBy,
    });

    return report;
  }

  public getNextTicketNumber(): string {
    const count = this.reports.length + 101;
    return `UP-${String(count).padStart(6, '0')}`;
  }
}

export const db = new ReportDatabase();

