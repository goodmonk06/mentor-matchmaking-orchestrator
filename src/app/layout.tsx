import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Mentor Matchmaking Orchestrator',
  description: 'AI-powered mentor-mentee matching system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-slate-800 text-white p-4">
          <div className="container mx-auto flex gap-6">
            <a href="/" className="font-bold text-xl">Mentor Matchmaking</a>
            <div className="flex gap-4 ml-auto">
              <a href="/mentors" className="hover:text-slate-300">Mentors</a>
              <a href="/mentees" className="hover:text-slate-300">Mentees</a>
              <a href="/cohorts" className="hover:text-slate-300">Cohorts</a>
            </div>
          </div>
        </nav>
        <main className="container mx-auto p-6">
          {children}
        </main>
      </body>
    </html>
  )
}
