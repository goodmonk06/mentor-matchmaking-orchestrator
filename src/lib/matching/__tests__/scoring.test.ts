import { calculateTagOverlapScore, calculateCompatibilityScore } from '../scoring'
import { MentorData, MenteeData } from '../types'

describe('Matching Engine - Scoring', () => {
  describe('calculateTagOverlapScore', () => {
    it('should return 1 for identical tags', () => {
      const tags1 = ['React', 'TypeScript', 'Node.js']
      const tags2 = ['React', 'TypeScript', 'Node.js']
      const score = calculateTagOverlapScore(tags1, tags2)
      expect(score).toBe(1)
    })

    it('should return 0.5 for 50% overlap', () => {
      const tags1 = ['React', 'TypeScript']
      const tags2 = ['React', 'Python']
      const score = calculateTagOverlapScore(tags1, tags2)
      expect(score).toBeCloseTo(0.333, 2) // Jaccard: 1 intersection / 3 union
    })

    it('should return 0 for no overlap', () => {
      const tags1 = ['React', 'TypeScript']
      const tags2 = ['Python', 'Django']
      const score = calculateTagOverlapScore(tags1, tags2)
      expect(score).toBe(0)
    })

    it('should be case insensitive', () => {
      const tags1 = ['React', 'TYPESCRIPT']
      const tags2 = ['react', 'typescript']
      const score = calculateTagOverlapScore(tags1, tags2)
      expect(score).toBe(1)
    })

    it('should handle empty arrays', () => {
      const tags1: string[] = []
      const tags2 = ['React']
      const score = calculateTagOverlapScore(tags1, tags2)
      expect(score).toBe(0)
    })
  })

  describe('calculateCompatibilityScore', () => {
    const createMockMentor = (overrides?: Partial<MentorData>): MentorData => ({
      id: 'mentor-1',
      memberId: 'member-1',
      headline: 'Senior Software Engineer',
      bioMarkdown: 'Experienced engineer with 10 years',
      expertiseTags: ['React', 'TypeScript', 'Node.js'],
      capacity: 3,
      availability: {},
      currentMenteeCount: 0,
      ...overrides
    })

    const createMockMentee = (overrides?: Partial<MenteeData>): MenteeData => ({
      id: 'mentee-1',
      memberId: 'member-2',
      goalsMarkdown: 'Learn React and TypeScript',
      interestTags: ['React', 'TypeScript'],
      preferredMentorTraits: {},
      ...overrides
    })

    it('should calculate compatibility score for matching tags', () => {
      const mentor = createMockMentor()
      const mentee = createMockMentee()

      const score = calculateCompatibilityScore(mentor, mentee)

      expect(score.mentorId).toBe('mentor-1')
      expect(score.menteeId).toBe('mentee-1')
      expect(score.totalScore).toBeGreaterThan(0)
      expect(score.criteria.tagOverlap).toBeGreaterThan(0)
    })

    it('should return 0 score when mentor is at capacity', () => {
      const mentor = createMockMentor({
        capacity: 2,
        currentMenteeCount: 2
      })
      const mentee = createMockMentee()

      const score = calculateCompatibilityScore(mentor, mentee)

      expect(score.totalScore).toBe(0)
      expect(score.criteria.breakdown.capacityExceeded).toBe(1)
    })

    it('should calculate higher score for better tag overlap', () => {
      const mentor = createMockMentor({
        expertiseTags: ['React', 'TypeScript', 'Node.js', 'AWS']
      })

      const mentee1 = createMockMentee({
        interestTags: ['React', 'TypeScript', 'Node.js']
      })

      const mentee2 = createMockMentee({
        interestTags: ['Python', 'Django']
      })

      const score1 = calculateCompatibilityScore(mentor, mentee1)
      const score2 = calculateCompatibilityScore(mentor, mentee2)

      expect(score1.totalScore).toBeGreaterThan(score2.totalScore)
    })

    it('should include all scoring criteria', () => {
      const mentor = createMockMentor()
      const mentee = createMockMentee()

      const score = calculateCompatibilityScore(mentor, mentee)

      expect(score.criteria).toHaveProperty('tagOverlap')
      expect(score.criteria).toHaveProperty('availabilityMatch')
      expect(score.criteria).toHaveProperty('traitAlignment')
      expect(score.criteria).toHaveProperty('breakdown')
    })
  })
})
