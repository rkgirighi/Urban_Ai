"""
SQLAlchemy Database Models for UrbanPulse AI
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True)
    phone = Column(String(50), nullable=True)
    role = Column(String(50), default="citizen") # citizen, officer, admin
    created_at = Column(DateTime, default=datetime.utcnow)

    reports = relationship("Report", back_populates="user")


class Department(Base):
    __tablename__ = "departments"

    id = Column(String(50), primary_key=True)
    name = Column(String(255), nullable=False)
    jurisdiction = Column(String(255), nullable=False)
    email = Column(String(255), nullable=True)
    sla_hours = Column(Integer, default=48)

    tickets = relationship("Ticket", back_populates="department")


class Report(Base):
    __tablename__ = "reports"

    id = Column(String(50), primary_key=True, index=True) # e.g. REP-TN-1001
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    image_url = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    address = Column(String(500), nullable=True)
    district = Column(String(100), default="Tamil Nadu")
    timestamp = Column(DateTime, default=datetime.utcnow)
    status = Column(String(50), default="SUBMITTED") # SUBMITTED, UNDER_REVIEW, ASSIGNED, IN_PROGRESS, RESOLVED
    is_demo = Column(Boolean, default=False)

    user = relationship("User", back_populates="reports")
    issue = relationship("Issue", back_populates="report", uselist=False)
    verification = relationship("VerificationResult", back_populates="report", uselist=False)


class Issue(Base):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String(50), ForeignKey("reports.id"), unique=True)
    issue_type = Column(String(50), nullable=False) # POTHOLE, GARBAGE, BROKEN_STREETLIGHT, ROAD_DAMAGE, WATER_LEAKAGE, DAMAGED_TRAFFIC_SIGN
    confidence = Column(Float, nullable=False)
    severity = Column(Float, nullable=False)
    detections_json = Column(Text, nullable=True)

    report = relationship("Report", back_populates="issue")
    risk_score = relationship("RiskScore", back_populates="issue", uselist=False)
    ticket = relationship("Ticket", back_populates="issue", uselist=False)


class VerificationResult(Base):
    __tablename__ = "verification_results"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String(50), ForeignKey("reports.id"), unique=True)
    trust_score = Column(Integer, nullable=False) # 0-100
    location_confidence = Column(Float, nullable=False)
    duplicate_status = Column(Boolean, default=False)
    related_report_ids = Column(Text, nullable=True)
    verification_status = Column(String(50), default="HIGH_CONFIDENCE") # HIGH_CONFIDENCE, REVIEW, LOW_CONFIDENCE
    reasons_json = Column(Text, nullable=True)

    report = relationship("Report", back_populates="verification")


class RiskScore(Base):
    __tablename__ = "risk_scores"

    id = Column(Integer, primary_key=True, index=True)
    issue_id = Column(Integer, ForeignKey("issues.id"), unique=True)
    severity_score = Column(Integer, nullable=False) # 0-100
    impact_score = Column(Integer, nullable=False) # 0-100
    risk_score = Column(Integer, nullable=False) # 0-100
    risk_level = Column(String(50), nullable=False) # LOW, MODERATE, HIGH, CRITICAL
    contributing_factors_json = Column(Text, nullable=True)

    issue = relationship("Issue", back_populates="risk_score")


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(String(50), primary_key=True, index=True) # UP-000123
    issue_id = Column(Integer, ForeignKey("issues.id"), unique=True)
    department_id = Column(String(50), ForeignKey("departments.id"))
    priority = Column(String(50), default="MEDIUM") # LOW, MEDIUM, HIGH, CRITICAL
    status = Column(String(50), default="SUBMITTED")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    issue = relationship("Issue", back_populates="ticket")
    department = relationship("Department", back_populates="tickets")
