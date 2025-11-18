// AI adapter interface for matching enhancement

export interface AIMatchingRequest {
  mentorBio: string
  menteeBio: string
  mentorExpertise: string[]
  menteeInterests: string[]
  additionalContext?: Record<string, any>
}

export interface AIMatchingResult {
  compatibilityScore: number // 0-1
  reasoning?: string
  suggestedFocusAreas?: string[]
}

export interface IAIAdapter {
  rankMatch(request: AIMatchingRequest): Promise<AIMatchingResult>
  generateSessionAgenda(sessionContext: {
    mentorBio: string
    menteeBio: string
    menteeGoals: string
    sessionNumber: number
  }): Promise<string[]>
  summarizeSessionNotes(notes: string): Promise<string>
}

/**
 * No-op AI adapter (default)
 */
export class NoOpAIAdapter implements IAIAdapter {
  async rankMatch(request: AIMatchingRequest): Promise<AIMatchingResult> {
    console.log('[NoOpAI] Match ranking would be performed')
    // Return a neutral score
    return {
      compatibilityScore: 0.5,
      reasoning: 'AI adapter not configured'
    }
  }

  async generateSessionAgenda(sessionContext: any): Promise<string[]> {
    console.log('[NoOpAI] Session agenda would be generated')
    return [
      'Introductions and check-in',
      'Review previous action items',
      'Main discussion',
      'Next steps and action items'
    ]
  }

  async summarizeSessionNotes(notes: string): Promise<string> {
    console.log('[NoOpAI] Session notes would be summarized')
    return notes.substring(0, 200) + '...'
  }
}

/**
 * Mock AI adapter (returns random but realistic values for testing)
 */
export class MockAIAdapter implements IAIAdapter {
  async rankMatch(request: AIMatchingRequest): Promise<AIMatchingResult> {
    // Calculate a score based on tag overlap (simple mock logic)
    const expertiseSet = new Set(request.mentorExpertise.map(e => e.toLowerCase()))
    const interestSet = new Set(request.menteeInterests.map(i => i.toLowerCase()))
    const overlap = [...expertiseSet].filter(e => interestSet.has(e)).length
    const union = new Set([...expertiseSet, ...interestSet]).size

    const baseScore = union > 0 ? overlap / union : 0
    // Add some randomness
    const score = Math.min(1, Math.max(0, baseScore + (Math.random() * 0.2 - 0.1)))

    const commonAreas = [...expertiseSet].filter(e => interestSet.has(e))

    return {
      compatibilityScore: score,
      reasoning: score > 0.7
        ? 'Strong alignment in expertise and interests with complementary skills'
        : score > 0.4
        ? 'Moderate alignment with some overlapping areas of interest'
        : 'Limited overlap but potential for growth in new areas',
      suggestedFocusAreas: commonAreas.length > 0
        ? commonAreas
        : request.menteeInterests.slice(0, 3)
    }
  }

  async generateSessionAgenda(sessionContext: any): Promise<string[]> {
    const { sessionNumber } = sessionContext

    if (sessionNumber === 1) {
      return [
        'Get to know each other - backgrounds and experiences',
        'Discuss mentee goals and expectations',
        'Establish communication preferences and meeting cadence',
        'Identify initial focus areas',
        'Set action items for next session'
      ]
    }

    return [
      'Check-in and recent developments',
      'Review progress on previous action items',
      'Deep dive into current challenge or goal',
      'Brainstorm solutions and approaches',
      'Define concrete next steps'
    ]
  }

  async summarizeSessionNotes(notes: string): Promise<string> {
    // Mock summarization - just take first few sentences
    const sentences = notes.split(/[.!?]+/).filter(s => s.trim().length > 0)
    const summary = sentences.slice(0, 3).join('. ') + '.'
    return summary.length > 300 ? summary.substring(0, 297) + '...' : summary
  }
}
