export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">Welcome to Mentor Matchmaking Orchestrator</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
          <h2 className="text-2xl font-semibold mb-3">Mentors</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            Experienced professionals ready to guide and share knowledge.
          </p>
          <a href="/mentors" className="text-blue-600 hover:underline">
            View Mentors →
          </a>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
          <h2 className="text-2xl font-semibold mb-3">Mentees</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            Members seeking guidance and growth opportunities.
          </p>
          <a href="/mentees" className="text-blue-600 hover:underline">
            View Mentees →
          </a>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
          <h2 className="text-2xl font-semibold mb-3">Cohorts</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            Matching rounds and finalized mentor-mentee pairs.
          </p>
          <a href="/cohorts" className="text-blue-600 hover:underline">
            View Cohorts →
          </a>
        </div>
      </div>

      <div className="bg-blue-50 dark:bg-slate-700 p-6 rounded-lg mt-8">
        <h3 className="text-xl font-semibold mb-2">How it Works</h3>
        <ol className="list-decimal list-inside space-y-2 text-slate-700 dark:text-slate-300">
          <li>Mentors and mentees create profiles with their expertise and goals</li>
          <li>Create a matching cohort (e.g., "Spring 2026 Mentoring Round")</li>
          <li>Generate match candidates using our AI-powered matching engine</li>
          <li>Review and accept/reject candidate matches</li>
          <li>Finalize matches and connect mentors with mentees</li>
        </ol>
      </div>
    </div>
  )
}
