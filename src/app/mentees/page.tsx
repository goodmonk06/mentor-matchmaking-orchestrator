'use client'

import { useEffect, useState } from 'react'

interface Mentee {
  id: string
  memberId: string
  goalsMarkdown: string
  interestTags: string[]
  preferredMentorTraits: Record<string, any>
  createdAt: string
  matches: any[]
}

export default function MenteesPage() {
  const [mentees, setMentees] = useState<Mentee[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    memberId: '',
    goalsMarkdown: '',
    interestTags: '',
    preferredExperience: ''
  })

  useEffect(() => {
    loadMentees()
  }, [])

  async function loadMentees() {
    try {
      const res = await fetch('/api/mentees')
      const data = await res.json()
      setMentees(data.mentees)
    } catch (error) {
      console.error('Error loading mentees:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateMentee(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch('/api/mentees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: formData.memberId,
          goalsMarkdown: formData.goalsMarkdown,
          interestTags: formData.interestTags.split(',').map(t => t.trim()).filter(Boolean),
          preferredMentorTraits: {
            experienceLevel: formData.preferredExperience
          }
        })
      })

      if (res.ok) {
        setFormData({ memberId: '', goalsMarkdown: '', interestTags: '', preferredExperience: '' })
        setShowCreateForm(false)
        loadMentees()
      }
    } catch (error) {
      console.error('Error creating mentee:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Mentees</h1>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showCreateForm ? 'Cancel' : 'Add Mentee'}
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-semibold mb-4">Add New Mentee</h2>
          <form onSubmit={handleCreateMentee} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Member ID</label>
              <input
                type="text"
                value={formData.memberId}
                onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g., user-456"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Goals (Markdown)</label>
              <textarea
                value={formData.goalsMarkdown}
                onChange={(e) => setFormData({ ...formData, goalsMarkdown: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                rows={4}
                placeholder="What do you hope to achieve with a mentor?"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Interest Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formData.interestTags}
                onChange={(e) => setFormData({ ...formData, interestTags: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g., Web Development, React, Career Growth"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Preferred Mentor Experience Level
              </label>
              <input
                type="text"
                value={formData.preferredExperience}
                onChange={(e) => setFormData({ ...formData, preferredExperience: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g., Senior, Lead, Principal"
              />
            </div>
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Add Mentee
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mentees.length === 0 ? (
          <div className="col-span-full text-center py-8 text-slate-500">
            No mentees yet. Add one to get started!
          </div>
        ) : (
          mentees.map((mentee) => (
            <div
              key={mentee.id}
              className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h2 className="text-xl font-semibold">Member {mentee.memberId}</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    ID: {mentee.memberId}
                  </p>
                </div>
                {mentee.matches.length > 0 && (
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                    {mentee.matches.length} match{mentee.matches.length > 1 ? 'es' : ''}
                  </span>
                )}
              </div>

              <div className="mb-4">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Goals:</div>
                <p className="text-slate-700 dark:text-slate-300 text-sm">
                  {mentee.goalsMarkdown.substring(0, 150)}
                  {mentee.goalsMarkdown.length > 150 ? '...' : ''}
                </p>
              </div>

              <div className="mb-4">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-2">
                  Interests:
                </div>
                <div className="flex flex-wrap gap-2">
                  {mentee.interestTags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-sm text-slate-400">
                Added {new Date(mentee.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
