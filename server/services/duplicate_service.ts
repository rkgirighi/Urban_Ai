import { CivicReport, DuplicateDetectionResult, IssueType } from '../../src/types';

export class DuplicateService {
  /**
   * Calculates Haversine distance in meters between two GPS coordinates
   */
  public static calculateDistanceMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371e3; // Earth radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  }

  /**
   * Computes Jaccard / Token semantic similarity between two descriptions
   */
  public static calculateTextSimilarity(desc1: string, desc2: string): number {
    const tokenize = (text: string) =>
      new Set(
        text
          .toLowerCase()
          .replace(/[^\w\s]/g, '')
          .split(/\s+/)
          .filter((w) => w.length > 2)
      );

    const set1 = tokenize(desc1);
    const set2 = tokenize(desc2);

    if (set1.size === 0 || set2.size === 0) return 0;

    const intersection = new Set([...set1].filter((x) => set2.has(x)));
    const union = new Set([...set1, ...set2]);

    return intersection.size / union.size;
  }

  /**
   * Evaluates if a new complaint is a duplicate of any existing report
   */
  public static detectDuplicate(
    newDescription: string,
    newLat: number,
    newLon: number,
    newIssueType: IssueType,
    existingReports: CivicReport[]
  ): DuplicateDetectionResult {
    let bestMatch: {
      report: CivicReport;
      distanceMeters: number;
      textSim: number;
      combinedScore: number;
    } | null = null;

    const relatedIds: string[] = [];

    for (const report of existingReports) {
      const distance = this.calculateDistanceMeters(
        newLat,
        newLon,
        report.latitude,
        report.longitude
      );

      // Same issue type and within 500m proximity
      if (distance <= 500 && report.vision.issue_type === newIssueType) {
        relatedIds.push(report.id);
      }

      // Check for immediate duplicate (within 150m + semantic match)
      if (distance <= 150) {
        const textSim = this.calculateTextSimilarity(newDescription, report.description);
        const typeMatchBonus = report.vision.issue_type === newIssueType ? 0.35 : 0;
        const distanceProximityFactor = Math.max(0, 1 - distance / 150) * 0.45;
        const semanticFactor = textSim * 0.2;
        const combined = typeMatchBonus + distanceProximityFactor + semanticFactor;

        if (!bestMatch || combined > bestMatch.combinedScore) {
          bestMatch = {
            report,
            distanceMeters: distance,
            textSim,
            combinedScore: combined,
          };
        }
      }
    }

    if (bestMatch && bestMatch.combinedScore >= 0.65) {
      return {
        is_duplicate: true,
        related_report_ids: [bestMatch.report.id, ...relatedIds.filter((id) => id !== bestMatch!.report.id)],
        similarity_score: Number(bestMatch.combinedScore.toFixed(2)),
        parent_issue_id: bestMatch.report.id,
        notes: `Linked as SUPPORTING REPORT for primary issue ${bestMatch.report.ticket_id} (${bestMatch.distanceMeters}m proximity)`,
      };
    }

    return {
      is_duplicate: false,
      related_report_ids: relatedIds,
      similarity_score: bestMatch ? Number(bestMatch.combinedScore.toFixed(2)) : 0,
      notes: relatedIds.length > 0 ? `${relatedIds.length} related complaints nearby in 500m zone` : undefined,
    };
  }
}
