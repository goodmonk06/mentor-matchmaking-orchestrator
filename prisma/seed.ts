import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clear existing data
  await prisma.matchFinal.deleteMany()
  await prisma.matchCandidate.deleteMany()
  await prisma.matchCohort.deleteMany()
  await prisma.menteeProfile.deleteMany()
  await prisma.mentorProfile.deleteMany()

  // Create mentors
  const mentors = await Promise.all([
    prisma.mentorProfile.create({
      data: {
        memberId: 'mentor-001',
        headline: 'Senior Software Engineer at Google',
        bioMarkdown: `I have 10+ years of experience in full-stack development, specializing in React, Node.js, and cloud architecture. I've mentored 15+ engineers and love helping others grow their careers.`,
        expertiseTagsJson: JSON.stringify(['React', 'TypeScript', 'Node.js', 'AWS', 'System Design']),
        capacity: 3,
        availabilityJson: JSON.stringify({ timezone: 'PST', hours: '10-20/week' })
      }
    }),
    prisma.mentorProfile.create({
      data: {
        memberId: 'mentor-002',
        headline: 'Engineering Manager at Meta',
        bioMarkdown: `Former tech lead turned engineering manager with expertise in team building, career development, and technical leadership. Passionate about helping engineers transition into leadership roles.`,
        expertiseTagsJson: JSON.stringify(['Leadership', 'Career Growth', 'Team Management', 'React', 'JavaScript']),
        capacity: 5,
        availabilityJson: JSON.stringify({ timezone: 'EST', hours: '15-30/week' })
      }
    }),
    prisma.mentorProfile.create({
      data: {
        memberId: 'mentor-003',
        headline: 'Principal Engineer at Stripe',
        bioMarkdown: `Deep expertise in distributed systems, API design, and payment infrastructure. I enjoy teaching complex technical concepts and helping engineers level up their system design skills.`,
        expertiseTagsJson: JSON.stringify(['System Design', 'Distributed Systems', 'API Design', 'Python', 'Go']),
        capacity: 2,
        availabilityJson: JSON.stringify({ timezone: 'PST', hours: '5-10/week' })
      }
    }),
    prisma.mentorProfile.create({
      data: {
        memberId: 'mentor-004',
        headline: 'Product Designer at Airbnb',
        bioMarkdown: `10 years in product design with a focus on user research and design systems. I mentor designers on portfolio building, interview prep, and design thinking.`,
        expertiseTagsJson: JSON.stringify(['UI/UX', 'Design Systems', 'Figma', 'User Research', 'Product Design']),
        capacity: 4,
        availabilityJson: JSON.stringify({ timezone: 'PST', hours: '10-15/week' })
      }
    }),
    prisma.mentorProfile.create({
      data: {
        memberId: 'mentor-005',
        headline: 'ML Engineer at OpenAI',
        bioMarkdown: `Specializing in machine learning, NLP, and LLM applications. I help engineers transition into AI/ML roles and build practical ML systems.`,
        expertiseTagsJson: JSON.stringify(['Machine Learning', 'Python', 'TensorFlow', 'NLP', 'Deep Learning']),
        capacity: 3,
        availabilityJson: JSON.stringify({ timezone: 'PST', hours: '10-20/week' })
      }
    })
  ])

  console.log(`Created ${mentors.length} mentors`)

  // Create mentees
  const mentees = await Promise.all([
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-001',
        goalsMarkdown: `I'm a junior developer looking to improve my React and TypeScript skills. I want to learn best practices for building scalable frontend applications and eventually become a senior engineer.`,
        interestTagsJson: JSON.stringify(['React', 'TypeScript', 'Frontend Development', 'Career Growth']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Senior', communicationStyle: 'hands-on' })
      }
    }),
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-002',
        goalsMarkdown: `Mid-level engineer interested in transitioning to engineering management. I want to learn about leadership, team building, and how to effectively mentor others.`,
        interestTagsJson: JSON.stringify(['Leadership', 'Team Management', 'Career Growth', 'Mentorship']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Manager', communicationStyle: 'strategic' })
      }
    }),
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-003',
        goalsMarkdown: `I'm working on backend systems and want to deepen my understanding of distributed systems, API design, and system scalability. Planning to interview for senior roles soon.`,
        interestTagsJson: JSON.stringify(['System Design', 'Distributed Systems', 'Backend Development', 'API Design']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Principal', communicationStyle: 'technical' })
      }
    }),
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-004',
        goalsMarkdown: `Aspiring product designer looking to build my portfolio and break into product design at a top tech company. Need guidance on design process, tools, and interview preparation.`,
        interestTagsJson: JSON.stringify(['UI/UX', 'Product Design', 'Figma', 'Portfolio Building']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Senior', communicationStyle: 'collaborative' })
      }
    }),
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-005',
        goalsMarkdown: `Software engineer interested in machine learning. I have Python experience but want to learn how to build production ML systems and work with LLMs.`,
        interestTagsJson: JSON.stringify(['Machine Learning', 'Python', 'Deep Learning', 'AI']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Senior', communicationStyle: 'practical' })
      }
    }),
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-006',
        goalsMarkdown: `Early career developer focusing on full-stack development with React and Node.js. Want to learn cloud architecture and deploy production applications.`,
        interestTagsJson: JSON.stringify(['React', 'Node.js', 'AWS', 'Full Stack Development']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Senior', communicationStyle: 'hands-on' })
      }
    }),
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-007',
        goalsMarkdown: `Looking to improve my TypeScript skills and learn system design patterns. Want to prepare for tech interviews at FAANG companies.`,
        interestTagsJson: JSON.stringify(['TypeScript', 'System Design', 'React', 'Interview Prep']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Senior', communicationStyle: 'structured' })
      }
    }),
    prisma.menteeProfile.create({
      data: {
        memberId: 'mentee-008',
        goalsMarkdown: `Designer transitioning to design systems work. I want to learn how to build and maintain design systems at scale.`,
        interestTagsJson: JSON.stringify(['Design Systems', 'UI/UX', 'Figma', 'Component Libraries']),
        preferredMentorTraitsJson: JSON.stringify({ experienceLevel: 'Senior', communicationStyle: 'technical' })
      }
    })
  ])

  console.log(`Created ${mentees.length} mentees`)

  // Create a sample cohort
  const cohort = await prisma.matchCohort.create({
    data: {
      name: 'Spring 2026 Mentoring Round',
      descriptionMarkdown: 'Our first mentoring cohort focused on helping engineers and designers grow in their careers. We\'re matching based on skills, interests, and career goals.',
      status: 'draft'
    }
  })

  console.log(`Created cohort: ${cohort.name}`)

  console.log('Seeding completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
