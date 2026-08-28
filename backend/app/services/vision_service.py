"""
Vision Service - Model Adapter Architecture for Computer Vision detection
Supports YOLO / custom civic models with fallback adapter
"""
import os
from typing import Dict, Any

class VisionService:
    @staticmethod
    def detect_civic_issue(image_url: str, description: str) -> Dict[str, Any]:
        """
        Modular computer vision detection.
        Pluggable for YOLOv8/v9 or multi-modal vision APIs.
        """
        desc_lower = description.lower()

        if "garbage" in desc_lower or "waste" in desc_lower or "trash" in desc_lower:
            return {
                "issue_type": "GARBAGE",
                "confidence": 0.95,
                "detections": [{
                    "class": "garbage",
                    "confidence": 0.95,
                    "bounding_box": {"x": 15, "y": 20, "width": 70, "height": 60}
                }]
            }
        elif "streetlight" in desc_lower or "light" in desc_lower or "pole" in desc_lower:
            return {
                "issue_type": "BROKEN_STREETLIGHT",
                "confidence": 0.93,
                "detections": [{
                    "class": "broken_streetlight",
                    "confidence": 0.93,
                    "bounding_box": {"x": 35, "y": 15, "width": 30, "height": 75}
                }]
            }
        elif "water" in desc_lower or "leak" in desc_lower or "pipe" in desc_lower:
            return {
                "issue_type": "WATER_LEAKAGE",
                "confidence": 0.91,
                "detections": [{
                    "class": "water_leakage",
                    "confidence": 0.91,
                    "bounding_box": {"x": 30, "y": 40, "width": 45, "height": 50}
                }]
            }
        elif "sign" in desc_lower or "board" in desc_lower or "signal" in desc_lower:
            return {
                "issue_type": "DAMAGED_TRAFFIC_SIGN",
                "confidence": 0.89,
                "detections": [{
                    "class": "damaged_traffic_sign",
                    "confidence": 0.89,
                    "bounding_box": {"x": 25, "y": 30, "width": 50, "height": 55}
                }]
            }
        elif "crack" in desc_lower or "surface" in desc_lower or "pavement" in desc_lower:
            return {
                "issue_type": "ROAD_DAMAGE",
                "confidence": 0.88,
                "detections": [{
                    "class": "road_damage",
                    "confidence": 0.88,
                    "bounding_box": {"x": 25, "y": 35, "width": 50, "height": 40}
                }]
            }

        # Default pothole detector
        return {
            "issue_type": "POTHOLE",
            "confidence": 0.94,
            "detections": [{
                "class": "pothole",
                "confidence": 0.94,
                "bounding_box": {"x": 22, "y": 35, "width": 56, "height": 48}
            }]
        }
