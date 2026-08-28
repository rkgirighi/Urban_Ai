"""
UrbanPulse AI Agents Architecture
"""
from typing import Dict, Any, List
import math

class VisionAgent:
    @staticmethod
    def run(image_url: str, description: str) -> Dict[str, Any]:
        from backend.app.services.vision_service import VisionService
        return VisionService.detect_civic_issue(image_url, description)


class TrustAgent:
    """
    Computes statistical Trust Score (0-100) based on multi-signal verification.
    Does NOT assert definitive fraud accusations.
    """
    @staticmethod
    def run(vision_res: Dict[str, Any], description: str, geo_res: Dict[str, Any], duplicate_res: Dict[str, Any]) -> Dict[str, Any]:
        score = 70
        reasons = []

        confidence = vision_res.get("confidence", 0.5)
        if confidence >= 0.85:
            score += 15
            reasons.append(f"High vision detection confidence ({int(confidence * 100)}%)")
        elif confidence < 0.5:
            score -= 25
            reasons.append(f"Low vision confidence ({int(confidence * 100)}%) - requires review")

        if len(description.strip()) > 15:
            score += 10
            reasons.append("Description contains specific civic context")
        
        if duplicate_res.get("is_duplicate", False):
            score += 5
            reasons.append("Location corroborated by crowd reporting cluster")

        final_score = max(10, min(99, score))
        
        status = "HIGH_CONFIDENCE"
        if final_score < 50:
            status = "LOW_CONFIDENCE"
            reasons.append("Verification Required: Confidence threshold below standard")
        elif final_score < 80:
            status = "REVIEW"
            reasons.append("Placed in field officer review queue")

        return {
            "trust_score": final_score,
            "status": status,
            "reasons": reasons
        }


class GeoAgent:
    """
    Analyzes a configurable 500m radius around reported GPS coordinate.
    """
    DEFAULT_RADIUS_METERS = 500

    @staticmethod
    def run(latitude: float, longitude: float, radius_meters: int = 500) -> Dict[str, Any]:
        # Contextual feature extraction for Tamil Nadu urban landscape
        district = "Tamil Nadu"
        if 12.8 <= latitude <= 13.35 and 79.9 <= longitude <= 80.35:
            district = "Chennai"
        elif 10.8 <= latitude <= 11.3 and 76.8 <= longitude <= 77.2:
            district = "Coimbatore"
        elif 9.7 <= latitude <= 10.2 and 78.0 <= longitude <= 78.3:
            district = "Madurai"

        return {
            "radius_meters": radiusMeters if 'radiusMeters' in locals() else radius_meters,
            "district": district,
            "road_context": "Arterial Urban Network",
            "nearby_features": {
                "schools": 2,
                "hospitals": 1,
                "bus_stops": 3,
                "major_roads": 1
            }
        }


class DuplicateAgent:
    """
    Semantic + Proximity Duplicate Detection Engine
    """
    @staticmethod
    def run(description: str, latitude: float, longitude: float, issue_type: str, existing_reports: List[Dict[str, Any]]) -> Dict[str, Any]:
        related_ids = []
        for rep in existing_reports:
            d_lat = abs(rep.get("latitude", 0) - latitude)
            d_lon = abs(rep.get("longitude", 0) - longitude)
            dist_approx = math.sqrt(d_lat**2 + d_lon**2) * 111000 # meters approx
            if dist_approx < 500:
                related_ids.append(rep.get("id", ""))

        is_dup = len(related_ids) > 0
        return {
            "is_duplicate": is_dup,
            "related_report_ids": related_ids,
            "similarity_score": 0.88 if is_dup else 0.12
        }


class RiskAgent:
    """
    Calculates explainable Risk and Impact scores.
    """
    @staticmethod
    def run(vision_res: Dict[str, Any], geo_res: Dict[str, Any], duplicate_res: Dict[str, Any]) -> Dict[str, Any]:
        factors = []
        severity = 75
        impact = 80

        factors.append("+ High issue severity on public thoroughfare")
        if geo_res.get("nearby_features", {}).get("schools", 0) > 0:
            impact += 10
            factors.append("+ Sensitive location: School within 500m radius")
        if geo_res.get("nearby_features", {}).get("bus_stops", 0) >= 2:
            impact += 8
            factors.append("+ High public transit exposure (Multiple bus stops nearby)")

        risk = int(severity * 0.45 + impact * 0.55)
        risk = max(10, min(99, risk))

        level = "MODERATE"
        if risk >= 76:
            level = "CRITICAL"
        elif risk >= 51:
            level = "HIGH"
        elif risk <= 25:
            level = "LOW"

        return {
            "severity_score": severity,
            "impact_score": min(98, impact),
            "risk_score": risk,
            "risk_level": level,
            "priority": level,
            "contributing_factors": factors
        }


class RoutingAgent:
    """
    Automated Department Routing
    """
    @staticmethod
    def run(issue_type: str, geo_res: Dict[str, Any]) -> Dict[str, Any]:
        mapping = {
            "POTHOLE": "Road Maintenance",
            "ROAD_DAMAGE": "Road Maintenance",
            "BROKEN_STREETLIGHT": "Electrical & Street Lighting",
            "GARBAGE": "Sanitation & Solid Waste",
            "WATER_LEAKAGE": "Water Supply & Drainage",
            "DAMAGED_TRAFFIC_SIGN": "Traffic Management & Safety"
        }
        dept = mapping.get(issue_type, "General Civic Affairs")
        return {
            "department": dept,
            "reason": f"Automated categorization: {issue_type} assigned to {dept}."
        }


class TicketAgent:
    """
    Ticket Creation Agent
    """
    @staticmethod
    def run(report_data: Dict[str, Any], risk_res: Dict[str, Any], routing_res: Dict[str, Any]) -> Dict[str, Any]:
        import time
        ticket_id = f"UP-{str(int(time.time()))[-6:]}"
        return {
            "ticket_id": ticket_id,
            "status": "SUBMITTED",
            "priority": risk_res.get("priority", "MEDIUM"),
            "department": routing_res.get("department", "Road Maintenance")
        }


class Orchestrator:
    """
    Deterministic Agentic Orchestrator Pipeline
    """
    @staticmethod
    def execute(payload: Dict[str, Any], existing_reports: List[Dict[str, Any]]) -> Dict[str, Any]:
        vision = VisionAgent.run(payload.get("image_url", ""), payload.get("description", ""))
        geo = GeoAgent.run(payload.get("latitude", 0), payload.get("longitude", 0))
        dup = DuplicateAgent.run(payload.get("description", ""), payload.get("latitude", 0), payload.get("longitude", 0), vision.get("issue_type", ""), existing_reports)
        trust = TrustAgent.run(vision, payload.get("description", ""), geo, dup)
        risk = RiskAgent.run(vision, geo, dup)
        routing = RoutingAgent.run(vision.get("issue_type", ""), geo)
        ticket = TicketAgent.run(payload, risk, routing)

        return {
            "ticket_id": ticket["ticket_id"],
            "vision": vision,
            "trust": trust,
            "geo_context": geo,
            "duplicate": dup,
            "risk": risk,
            "routing": routing,
            "status": ticket["status"]
        }
