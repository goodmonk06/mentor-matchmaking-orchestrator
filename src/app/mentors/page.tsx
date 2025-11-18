'use client'

import { useEffect, useState } from 'react'

interface Mentor {
  id: string
  memberId: string
  headline: string
  bioMarkdown: string
  expertiseTags: string[]
  capacity: number
  availability: Record<string, any>
  currentMenteeCount: number
  createdAt: string
}

export default function MentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    memberId: '',
    headline: '',
    bioMarkdown: '',
    expertiseTags: '',
    capacity: 3
  })

  useEffect(() => {
    loadMentors()
  }, [])

  async function loadMentors() {
    try {
      const res = await fetch('/api/mentors')
      const data = await res.json()
      setMentors(data.mentors)
    } catch (error) {
      console.error('Error loading mentors:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateMentor(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch('/api/mentors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          expertiseTags: formData.expertiseTags.split(',').map(t => t.trim()).filter(Boolean)
        })
      })

      if (res.ok) {
        setFormData({ memberId: '', headline: '', bioMarkdown: '', expertiseTags: '', capacity: 3 })
        setShowCreateForm(false)
        loadMentors()
      }
    } catch (error) {
      console.error('Error creating mentor:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Mentors</h1>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showCreateForm ? 'Cancel' : 'Add Mentor'}
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-semibold mb-4">Add New Mentor</h2>
          <form onSubmit={handleCreateMentor} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Member ID</label>
              <input
                type="text"
                value={formData.memberId}
                onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g., user-123"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Headline</label>
              <input
                type="text"
                value={formData.headline}
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g., Senior Software Engineer at Tech Co"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Bio (Markdown)</label>
              <textarea
                value={formData.bioMarkdown}
                onChange={(e) => setFormData({ ...formData, bioMarkdown: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                rows={4}
                placeholder="Tell us about your experience..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Expertise Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formData.expertiseTags}
                onChange={(e) => setFormData({ ...formData, expertiseTags: e.target.value })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g., TypeScript, React, Node.js"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Capacity (max mentees)</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                className="w-full border rounded px-3 py-2 dark:bg-slate-700 dark:border-slate-600"
                min={1}
                max={20}
                required
              />
            </div>
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Add Mentor
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mentors.length === 0 ? (
          <div className="col-span-full text-center py-8 text-slate-500">
            No mentors yet. Add one to get started!
          </div>
        ) : (
          mentors.map((mentor) => (
            <div
              key={mentor.id}
              className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow"
            >
              <h2 className="text-xl font-semibold mb-2">{mentor.headline}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                Member ID: {mentor.memberId}
              </p>

              <p className="text-slate-700 dark:text-slate-300 mb-4 text-sm">
                {mentor.bioMarkdown.substring(0, 150)}
                {mentor.bioMarkdown.length > 150 ? '...' : ''}
              </p>

              <div className="mb-4">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-2">
                  Expertise:
                </div>
                <div className="flex flex-wrap gap-2">
                  {mentor.expertiseTags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center text-sm">
                <div>
                  <span className="text-slate-500">Capacity:</span>{' '}
                  <span className="font-semibold">
                    {mentor.currentMenteeCount} / {mentor.capacity}
                  </span>
                </div>
                <div className="text-slate-400">
                  Added {new Date(mentor.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
