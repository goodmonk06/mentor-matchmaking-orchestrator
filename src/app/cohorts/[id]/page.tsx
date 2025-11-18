'use client'

import { use, useEffect, useState } from 'react'
import Link from 'next/link'

interface Candidate {
  id: string
  mentorId: string
  menteeId: string
  compatibilityScore: number
  status: string
  criteria: {
    tagOverlap: number
    availabilityMatch: number
    traitAlignment: number
    breakdown: Record<string, number>
  }
  mentor: {
    id: string
    memberId: string
    headline: string
    expertiseTags: string[]
  }
  mentee: {
    id: string
    memberId: string
    goalsMarkdown: string
    interestTags: string[]
  }
}

interface FinalMatch {
  id: string
  mentor: {
    id: string
    memberId: string
    headline: string
  }
  mentee: {
    id: string
    memberId: string
    goalsMarkdown: string
  }
}

interface Cohort {
  id: string
  name: string
  descriptionMarkdown: string
  status: string
  candidates: Candidate[]
  finalMatches: FinalMatch[]
}

export default function CohortDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [cohort, setCohort] = useState<Cohort | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState<'candidates' | 'final'>('candidates')

  useEffect(() => {
    loadCohort()
  }, [id])

  async function loadCohort() {
    try {
      const res = await fetch(`/api/cohorts/${id}`)
      const data = await res.json()
      setCohort(data.cohort)
    } catch (error) {
      console.error('Error loading cohort:', error)
    } finally {
      setLoading(false)
    }
  }

  async function generateCandidates() {
    setGenerating(true)
    try {
      const res = await fetch(`/api/cohorts/${id}/generate-candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minScore: 0.3, maxCandidatesPerMentee: 5 })
      })

      if (res.ok) {
        loadCohort()
      }
    } catch (error) {
      console.error('Error generating candidates:', error)
    } finally {
      setGenerating(false)
    }
  }

  async function handleAccept(candidateId: string) {
    try {
      const res = await fetch(`/api/candidates/${candidateId}/accept`, {
        method: 'POST'
      })

      if (res.ok) {
        loadCohort()
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to accept candidate')
      }
    } catch (error) {
      console.error('Error accepting candidate:', error)
    }
  }

  async function handleReject(candidateId: string) {
    try {
      const res = await fetch(`/api/candidates/${candidateId}/reject`, {
        method: 'POST'
      })

      if (res.ok) {
        loadCohort()
      }
    } catch (error) {
      console.error('Error rejecting candidate:', error)
    }
  }

  async function finalizeCohort() {
    if (!confirm('Are you sure you want to finalize this cohort? This cannot be undone.')) {
      return
    }

    try {
      const res = await fetch(`/api/cohorts/${id}/finalize`, {
        method: 'POST'
      })

      if (res.ok) {
        loadCohort()
      }
    } catch (error) {
      console.error('Error finalizing cohort:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  if (!cohort) {
    return <div className="text-center py-8">Cohort not found</div>
  }

  const pendingCandidates = cohort.candidates.filter(c => c.status === 'pending')

  return (
    <div>
      <div className="mb-6">
        <Link href="/cohorts" className="text-blue-600 hover:underline mb-2 inline-block">
          ← Back to Cohorts
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{cohort.name}</h1>
            <p className="text-slate-600 dark:text-slate-300 mt-2">
              {cohort.descriptionMarkdown}
            </p>
            <div className="mt-2">
              <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded">
                {cohort.status}
              </span>
            </div>
          </div>
          <div className="space-x-2">
            {cohort.status === 'draft' && (
              <button
                onClick={generateCandidates}
                disabled={generating}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
              >
                {generating ? 'Generating...' : 'Generate Candidates'}
              </button>
            )}
            {cohort.status === 'matching' && cohort.finalMatches.length > 0 && (
              <button
                onClick={finalizeCohort}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
              >
                Finalize Cohort
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-slate-300 dark:border-slate-600 mb-6">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('candidates')}
            className={`px-4 py-2 border-b-2 ${
              activeTab === 'candidates'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600'
            }`}
          >
            Candidates ({cohort.candidates.length})
          </button>
          <button
            onClick={() => setActiveTab('final')}
            className={`px-4 py-2 border-b-2 ${
              activeTab === 'final'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600'
            }`}
          >
            Final Matches ({cohort.finalMatches.length})
          </button>
        </div>
      </div>

      {activeTab === 'candidates' && (
        <div className="space-y-4">
          {cohort.candidates.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No candidates yet. Generate some using the button above!
            </div>
          ) : (
            pendingCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-semibold text-lg mb-2">Mentor</h3>
                        <p className="text-slate-600 dark:text-slate-300">
                          {candidate.mentor.headline}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {candidate.mentor.expertiseTags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold text-lg mb-2">Mentee</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm">
                          {candidate.mentee.goalsMarkdown.substring(0, 100)}...
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {candidate.mentee.interestTags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-slate-500">Total Score</div>
                        <div className="text-xl font-bold">
                          {(candidate.compatibilityScore * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Tag Overlap</div>
                        <div className="text-lg font-semibold">
                          {(candidate.criteria.tagOverlap * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Trait Alignment</div>
                        <div className="text-lg font-semibold">
                          {(candidate.criteria.traitAlignment * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Availability</div>
                        <div className="text-lg font-semibold">
                          {(candidate.criteria.availabilityMatch * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {candidate.status === 'pending' && (
                    <div className="ml-6 flex flex-col gap-2">
                      <button
                        onClick={() => handleAccept(candidate.id)}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(candidate.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {candidate.status !== 'pending' && (
                    <div className="ml-6">
                      <span
                        className={`px-3 py-1 rounded text-sm ${
                          candidate.status === 'accepted'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {candidate.status}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'final' && (
        <div className="space-y-4">
          {cohort.finalMatches.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No final matches yet. Accept some candidates first!
            </div>
          ) : (
            cohort.finalMatches.map((match) => (
              <div
                key={match.id}
                className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow"
              >
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Mentor</h3>
                    <p className="text-slate-600 dark:text-slate-300">
                      {match.mentor.headline}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      ID: {match.mentor.memberId}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-2">Mentee</h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm">
                      {match.mentee.goalsMarkdown.substring(0, 150)}...
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      ID: {match.mentee.memberId}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
