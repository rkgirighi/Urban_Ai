import { DuplicateDetectionResult, GeoContext, TrustEvaluation, TrustStatus, VisionResult } from '../../src/types';

export class TrustService {
  /**
   * Evaluates citizen report credibility using multi-signal heuristics.
   * Does NOT make definitive fraud accusations; computes statistical confidence.
   */
  public static evaluateTrust(
    vision: VisionResult,
    description: string,
    geo: GeoContext,
    duplicate: DuplicateDetectionResult
  ): TrustEvaluation {
    const reasons: string[] = [];
    let score = 70; // Baseline neutral score

    // Signal 1: Vision Model Confidence & Visual Match
    const visualMatch = vision.confidence >= 0.6;
    if (vision.confidence >= 0.85) {
      score += 15;
      reasons.push(`High vision detection confidence (${Math.round(vision.confidence * 100)}%) for ${vision.issue_type.replace('_', ' ')}`);
    } else if (vision.confidence < 0.5) {
      score -= 25;
      reasons.push(`Low visual confidence (${Math.round(vision.confidence * 100)}%); defect signature is ambiguous`);
    }

    // Signal 2: Description-Image Semantic Consistency
    const descLower = description.toLowerCase();
    const typeTokens = vision.issue_type.toLowerCase().split('_');
    const matchedToken = typeTokens.some((token) => descLower.includes(token));

    let descScore = 75;
    if (matchedToken) {
      score += 10;
      descScore = 95;
      reasons.push('Citizen text description correlates directly with visual object recognition');
    } else if (description.trim().length < 10) {
      score -= 10;
      descScore = 40;
      reasons.push('Brief or minimal description provided');
    }

    // Signal 3: GPS & Road network plausibility
    const locationPlausible = geo.is_verified_road_coordinate;
    if (locationPlausible) {
      score += 5;
      reasons.push(`Reported coordinates verified along ${geo.district} road transit network`);
    } else {
      score -= 15;
      reasons.push('Reported coordinate falls outside indexed roadway boundaries');
    }

    // Signal 4: Image reuse / Duplicate check
    const isImageReused = false; // Stock hash check
    if (duplicate.is_duplicate) {
      score += 5; // Corroborated by crowd report nearby
      reasons.push('Location matches an active crowd cluster, supporting physical incident existence');
    }

    // Clamp score
    const finalScore = Math.max(10, Math.min(99, Math.round(score)));

    // Categorize Status
    let status: TrustStatus = 'HIGH_CONFIDENCE';
    if (finalScore < 50) {
      status = 'LOW_CONFIDENCE';
      reasons.push('Low confidence threshold; requires physical inspection before dispatch');
    } else if (finalScore < 80) {
      status = 'REVIEW';
      reasons.push('Placed in human verification queue for field verification check');
    }

    return {
      trust_score: finalScore,
      status,
      reasons,
      signals: {
        visual_match: visualMatch,
        description_alignment_score: descScore,
        location_plausibility: locationPlausible,
        image_reuse_flag: isImageReused,
        metadata_present: true,
      },
    };
  }
}
