// Main matching engine orchestrator

import { prisma } from '../prisma'
import { MentorData, MenteeData, MatchScore, MatchingOptions } from './types'
import { calculateCompatibilityScore } from './scoring'

/**
 * Generate match candidates for a specific cohort
 */
export async function generateMatchCandidatesForCohort(
  cohortId: string,
  options: MatchingOptions = {}
): Promise<{ created: number; skipped: number }> {
  const {
    minScore = 0.3,
    maxCandidatesPerMentee = 5,
  } = options

  // Fetch cohort to ensure it exists
  const cohort = await prisma.matchCohort.findUnique({
    where: { id: cohortId }
  })

  if (!cohort) {
    throw new Error(`Cohort ${cohortId} not found`)
  }

  // Fetch all mentors with their current mentee counts
  const mentors = await prisma.mentorProfile.findMany({
    include: {
      finalMatchesAsMentor: {
        where: { cohortId }
      }
    }
  })

  // Fetch all mentees (not yet matched in this cohort)
  const mentees = await prisma.menteeProfile.findMany({
    where: {
      finalMatchesAsMentee: {
        none: { cohortId }
      }
    }
  })

  // Transform to matching engine data format
  const mentorData: MentorData[] = mentors.map(m => ({
    id: m.id,
    memberId: m.memberId,
    headline: m.headline,
    bioMarkdown: m.bioMarkdown,
    expertiseTags: JSON.parse(m.expertiseTagsJson) as string[],
    capacity: m.capacity,
    availability: JSON.parse(m.availabilityJson) as Record<string, any>,
    currentMenteeCount: m.finalMatchesAsMentor.length
  }))

  const menteeData: MenteeData[] = mentees.map(m => ({
    id: m.id,
    memberId: m.memberId,
    goalsMarkdown: m.goalsMarkdown,
    interestTags: JSON.parse(m.interestTagsJson) as string[],
    preferredMentorTraits: JSON.parse(m.preferredMentorTraitsJson) as Record<string, any>
  }))

  // Calculate all possible matches
  const allScores: MatchScore[] = []

  for (const mentee of menteeData) {
    for (const mentor of mentorData) {
      const score = calculateCompatibilityScore(mentor, mentee)
      if (score.totalScore >= minScore) {
        allScores.push(score)
      }
    }
  }

  // Group by mentee and take top N candidates per mentee
  const candidatesByMentee = new Map<string, MatchScore[]>()

  for (const score of allScores) {
    if (!candidatesByMentee.has(score.menteeId)) {
      candidatesByMentee.set(score.menteeId, [])
    }
    candidatesByMentee.get(score.menteeId)!.push(score)
  }

  // Sort and limit candidates per mentee
  let created = 0
  let skipped = 0

  for (const [menteeId, scores] of candidatesByMentee) {
    const topCandidates = scores
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, maxCandidatesPerMentee)

    // Create match candidates in DB
    for (const score of topCandidates) {
      try {
        await prisma.matchCandidate.create({
          data: {
            cohortId,
            mentorId: score.mentorId,
            menteeId: score.menteeId,
            compatibilityScore: score.totalScore,
            criteriaJson: JSON.stringify(score.criteria),
            status: 'pending'
          }
        })
        created++
      } catch (error) {
        // Likely duplicate, skip
        skipped++
      }
    }
  }

  // Update cohort status
  await prisma.matchCohort.update({
    where: { id: cohortId },
    data: { status: 'matching' }
  })

  return { created, skipped }
}

/**
 * Accept a match candidate and create a final match
 */
export async function acceptMatchCandidate(candidateId: string): Promise<void> {
  const candidate = await prisma.matchCandidate.findUnique({
    where: { id: candidateId },
    include: {
      mentor: {
        include: {
          finalMatchesAsMentor: {
            where: { cohortId: '' } // Will be filtered below
          }
        }
      }
    }
  })

  if (!candidate) {
    throw new Error(`Candidate ${candidateId} not found`)
  }

  if (candidate.status !== 'pending') {
    throw new Error(`Candidate ${candidateId} is not pending`)
  }

  // Check if mentee already has a final match in this cohort
  const existingMatch = await prisma.matchFinal.findUnique({
    where: {
      cohortId_menteeId: {
        cohortId: candidate.cohortId,
        menteeId: candidate.menteeId
      }
    }
  })

  if (existingMatch) {
    throw new Error('Mentee already has a final match in this cohort')
  }

  // Check mentor capacity
  const mentorMatchCount = await prisma.matchFinal.count({
    where: {
      cohortId: candidate.cohortId,
      mentorId: candidate.mentorId
    }
  })

  if (mentorMatchCount >= candidate.mentor.capacity) {
    throw new Error('Mentor has reached capacity')
  }

  // Create final match
  await prisma.matchFinal.create({
    data: {
      cohortId: candidate.cohortId,
      mentorId: candidate.mentorId,
      menteeId: candidate.menteeId
    }
  })

  // Update candidate status
  await prisma.matchCandidate.update({
    where: { id: candidateId },
    data: { status: 'accepted' }
  })
}

/**
 * Reject a match candidate
 */
export async function rejectMatchCandidate(candidateId: string): Promise<void> {
  const candidate = await prisma.matchCandidate.findUnique({
    where: { id: candidateId }
  })

  if (!candidate) {
    throw new Error(`Candidate ${candidateId} not found`)
  }

  if (candidate.status !== 'pending') {
    throw new Error(`Candidate ${candidateId} is not pending`)
  }

  await prisma.matchCandidate.update({
    where: { id: candidateId },
    data: { status: 'rejected' }
  })
}
