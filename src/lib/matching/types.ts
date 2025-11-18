// Types for the matching engine

export interface MentorData {
  id: string
  memberId: string
  headline: string
  bioMarkdown: string
  expertiseTags: string[]
  capacity: number
  availability: Record<string, any>
  currentMenteeCount: number
}

export interface MenteeData {
  id: string
  memberId: string
  goalsMarkdown: string
  interestTags: string[]
  preferredMentorTraits: Record<string, any>
}

export interface MatchScore {
  mentorId: string
  menteeId: string
  totalScore: number // 0-1 normalized score
  criteria: {
    tagOverlap: number
    availabilityMatch: number
    traitAlignment: number
    breakdown: Record<string, number>
  }
}

export interface MatchingOptions {
  minScore?: number // Minimum compatibility score (default: 0.3)
  maxCandidatesPerMentee?: number // Maximum candidates to generate per mentee (default: 5)
  useAIRanking?: boolean // Future: use AI for re-ranking
}
