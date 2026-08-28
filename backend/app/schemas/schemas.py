"""
Pydantic Schemas for UrbanPulse AI
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class ReportCreate(BaseModel):
    image_url: str
    description: str
    latitude: float
    longitude: float
    address: Optional[str] = None
    district: Optional[str] = "Tamil Nadu"
    citizen_name: Optional[str] = "Citizen"
    citizen_contact: Optional[str] = ""

class BoundingBoxSchema(BaseModel):
    x: float
    y: float
    width: float
    height: float

class VisionDetectionSchema(BaseModel):
    class_name: str = Field(alias="class")
    confidence: float
    bounding_box: Optional[BoundingBoxSchema] = None

class VisionResultSchema(BaseModel):
    issue_type: str
    confidence: float
    detections: List[VisionDetectionSchema]

class TrustResultSchema(BaseModel):
    trust_score: int
    status: str
    reasons: List[str]

class GeoContextSchema(BaseModel):
    radius_meters: int
    nearby_features: Dict[str, Any]
    district: str
    road_context: str

class DuplicateResultSchema(BaseModel):
    is_duplicate: bool
    related_report_ids: List[str]
    similarity_score: float

class RiskResultSchema(BaseModel):
    severity_score: int
    impact_score: int
    risk_score: int
    risk_level: str
    priority: str
    contributing_factors: List[str]

class TicketStatusUpdate(BaseModel):
    status: str
    note: Optional[str] = None
    updated_by: Optional[str] = "Officer"
