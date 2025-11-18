'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Cohort {
  id: string
  name: string
  descriptionMarkdown: string
  status: string
  createdAt: string
  stats: {
    totalCandidates: number
    pendingCandidates: number
    acceptedCandidates: number
    finalMatches: number
  }
}

export default function CohortsPage() {
  const [cohorts, setCohorts] = useState<Cohort[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    descriptionMarkdown: ''
  })

  useEffect(() => {
    loadCohorts()
  }, [])

  async function loadCohorts() {
    try {
      const res = await fetch('/api/cohorts')
      const data = await res.json()
      setCohorts(data.cohorts)
    } catch (error) {
      console.error('Error loading cohorts:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateCohort(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch('/api/cohorts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        setFormData({ name: '', descriptionMarkdown: '' })
        setShowCreateForm(false)
        loadCohorts()
      }
    } catch (error) {
      console.error('Error creating cohort:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      draft: 'bg-gray-200 text-gray-800',
      matching: 'bg-blue-200 text-blue-800',
      finalized: 'bg-green-200 text-green-800'
    }
    return colors[status as keyof typeof colors] || colors.draft
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Matching Cohorts</h1>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showCreateForm ? 'Cancel' : 'Create New Cohort'}
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-semibold mb-4">Create New Cohort</h2>
          <form onSubmit={handleCreateCohort} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g., Spring 2026 Mentoring Round"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={formData.descriptionMarkdown}
                onChange={(e) => setFormData({ ...formData, descriptionMarkdown: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                rows={4}
                placeholder="Describe this matching cohort..."
                required
              />
            </div>
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Create Cohort
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {cohorts.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No cohorts yet. Create one to get started!
          </div>
        ) : (
          cohorts.map((cohort) => (
            <div
              key={cohort.id}
              className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <Link href={`/cohorts/${cohort.id}`}>
                    <h2 className="text-2xl font-semibold hover:text-blue-600">
                      {cohort.name}
                    </h2>
                  </Link>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Created {new Date(cohort.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusBadge(cohort.status)}`}>
                  {cohort.status}
                </span>
              </div>

              <p className="text-slate-700 dark:text-slate-300 mb-4">
                {cohort.descriptionMarkdown}
              </p>

              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Total Candidates</div>
                  <div className="text-2xl font-semibold">{cohort.stats.totalCandidates}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Pending</div>
                  <div className="text-2xl font-semibold text-blue-600">
                    {cohort.stats.pendingCandidates}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Accepted</div>
                  <div className="text-2xl font-semibold text-green-600">
                    {cohort.stats.acceptedCandidates}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Final Matches</div>
                  <div className="text-2xl font-semibold text-purple-600">
                    {cohort.stats.finalMatches}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <Link
                  href={`/cohorts/${cohort.id}`}
                  className="text-blue-600 hover:underline"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
