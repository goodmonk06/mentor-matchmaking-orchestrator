import { calculateCompatibilityScore } from '../scoring'
import { MentorData, MenteeData } from '../types'

describe('Matching Engine - Capacity Enforcement', () => {
  const createMockMentor = (capacity: number, currentCount: number): MentorData => ({
    id: 'mentor-1',
    memberId: 'member-1',
    headline: 'Senior Software Engineer',
    bioMarkdown: 'Experienced engineer',
    expertiseTags: ['React', 'TypeScript'],
    capacity,
    availability: {},
    currentMenteeCount: currentCount
  })

  const createMockMentee = (): MenteeData => ({
    id: 'mentee-1',
    memberId: 'member-2',
    goalsMarkdown: 'Learn React',
    interestTags: ['React', 'TypeScript'],
    preferredMentorTraits: {}
  })

  it('should allow matching when mentor has available capacity', () => {
    const mentor = createMockMentor(3, 0)
    const mentee = createMockMentee()

    const score = calculateCompatibilityScore(mentor, mentee)

    expect(score.totalScore).toBeGreaterThan(0)
  })

  it('should allow matching when mentor has 1 spot remaining', () => {
    const mentor = createMockMentor(3, 2)
    const mentee = createMockMentee()

    const score = calculateCompatibilityScore(mentor, mentee)

    expect(score.totalScore).toBeGreaterThan(0)
  })

  it('should block matching when mentor is at capacity', () => {
    const mentor = createMockMentor(3, 3)
    const mentee = createMockMentee()

    const score = calculateCompatibilityScore(mentor, mentee)

    expect(score.totalScore).toBe(0)
    expect(score.criteria.breakdown.capacityExceeded).toBe(1)
  })

  it('should block matching when mentor exceeds capacity', () => {
    const mentor = createMockMentor(2, 5)
    const mentee = createMockMentee()

    const score = calculateCompatibilityScore(mentor, mentee)

    expect(score.totalScore).toBe(0)
  })

  it('should handle capacity of 1 correctly', () => {
    const mentor1 = createMockMentor(1, 0)
    const mentor2 = createMockMentor(1, 1)
    const mentee = createMockMentee()

    const score1 = calculateCompatibilityScore(mentor1, mentee)
    const score2 = calculateCompatibilityScore(mentor2, mentee)

    expect(score1.totalScore).toBeGreaterThan(0)
    expect(score2.totalScore).toBe(0)
  })

  it('should handle high capacity mentors', () => {
    const mentor = createMockMentor(20, 15)
    const mentee = createMockMentee()

    const score = calculateCompatibilityScore(mentor, mentee)

    expect(score.totalScore).toBeGreaterThan(0)
  })

  it('should correctly identify capacity status in multiple scenarios', () => {
    const testCases = [
      { capacity: 5, current: 0, shouldMatch: true },
      { capacity: 5, current: 4, shouldMatch: true },
      { capacity: 5, current: 5, shouldMatch: false },
      { capacity: 1, current: 0, shouldMatch: true },
      { capacity: 1, current: 1, shouldMatch: false },
      { capacity: 10, current: 9, shouldMatch: true },
      { capacity: 10, current: 10, shouldMatch: false },
    ]

    const mentee = createMockMentee()

    testCases.forEach(({ capacity, current, shouldMatch }) => {
      const mentor = createMockMentor(capacity, current)
      const score = calculateCompatibilityScore(mentor, mentee)

      if (shouldMatch) {
        expect(score.totalScore).toBeGreaterThan(0)
      } else {
        expect(score.totalScore).toBe(0)
      }
    })
  })
})
