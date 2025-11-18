// Rule-based scoring engine for mentor-mentee matching

import { MentorData, MenteeData, MatchScore } from './types'

/**
 * Calculate Jaccard similarity coefficient between two sets
 */
function jaccardSimilarity(set1: string[], set2: string[]): number {
  if (set1.length === 0 && set2.length === 0) return 0

  const s1 = new Set(set1.map(s => s.toLowerCase()))
  const s2 = new Set(set2.map(s => s.toLowerCase()))

  const intersection = new Set([...s1].filter(x => s2.has(x)))
  const union = new Set([...s1, ...s2])

  if (union.size === 0) return 0
  return intersection.size / union.size
}

/**
 * Calculate tag overlap score between mentor expertise and mentee interests
 */
export function calculateTagOverlapScore(
  mentorExpertise: string[],
  menteeInterests: string[]
): number {
  return jaccardSimilarity(mentorExpertise, menteeInterests)
}

/**
 * Calculate trait alignment score based on mentee preferences
 */
export function calculateTraitAlignmentScore(
  mentor: MentorData,
  menteePreferences: Record<string, any>
): number {
  let score = 0
  let weightSum = 0

  // Example trait matching - can be extended
  if (menteePreferences.experienceLevel) {
    weightSum += 1
    // Simple keyword matching in headline/bio
    const experienceKeywords = menteePreferences.experienceLevel.toLowerCase()
    const mentorText = `${mentor.headline} ${mentor.bioMarkdown}`.toLowerCase()
    if (mentorText.includes(experienceKeywords)) {
      score += 1
    }
  }

  if (menteePreferences.communicationStyle) {
    weightSum += 0.5
    const styleKeywords = menteePreferences.communicationStyle.toLowerCase()
    const mentorText = `${mentor.headline} ${mentor.bioMarkdown}`.toLowerCase()
    if (mentorText.includes(styleKeywords)) {
      score += 0.5
    }
  }

  return weightSum > 0 ? score / weightSum : 0.5 // Default to neutral if no preferences
}

/**
 * Calculate availability match score
 */
export function calculateAvailabilityScore(
  mentorAvailability: Record<string, any>,
  menteePreferences: Record<string, any>
): number {
  // Simple availability matching - can be made more sophisticated
  // For now, return a neutral score
  // In production, you'd match time zones, schedules, etc.
  return 0.7
}

/**
 * Calculate overall compatibility score for a mentor-mentee pair
 */
export function calculateCompatibilityScore(
  mentor: MentorData,
  mentee: MenteeData
): MatchScore {
  // Check if mentor has capacity
  if (mentor.currentMenteeCount >= mentor.capacity) {
    return {
      mentorId: mentor.id,
      menteeId: mentee.id,
      totalScore: 0,
      criteria: {
        tagOverlap: 0,
        availabilityMatch: 0,
        traitAlignment: 0,
        breakdown: { capacityExceeded: 1 }
      }
    }
  }

  // Calculate individual scores
  const tagOverlap = calculateTagOverlapScore(mentor.expertiseTags, mentee.interestTags)
  const traitAlignment = calculateTraitAlignmentScore(mentor, mentee.preferredMentorTraits)
  const availabilityMatch = calculateAvailabilityScore(mentor.availability, mentee.preferredMentorTraits)

  // Weighted combination (can be tuned)
  const weights = {
    tagOverlap: 0.5,
    traitAlignment: 0.3,
    availabilityMatch: 0.2
  }

  const totalScore =
    tagOverlap * weights.tagOverlap +
    traitAlignment * weights.traitAlignment +
    availabilityMatch * weights.availabilityMatch

  return {
    mentorId: mentor.id,
    menteeId: mentee.id,
    totalScore,
    criteria: {
      tagOverlap,
      availabilityMatch,
      traitAlignment,
      breakdown: {
        tagOverlap: tagOverlap * weights.tagOverlap,
        traitAlignment: traitAlignment * weights.traitAlignment,
        availabilityMatch: availabilityMatch * weights.availabilityMatch
      }
    }
  }
}
