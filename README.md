# Mentor Matchmaking Orchestrator

メンターとメンバー、先輩と新人などをAIでマッチングする「導き役マッチング」オーケストレーター。

A comprehensive mentor-mentee matchmaking system built with Next.js, TypeScript, PostgreSQL, and Prisma. This system uses intelligent rule-based scoring with optional AI enhancement to create optimal mentor-mentee pairings.

## Features

- **Profile Management**: Create and manage mentor and mentee profiles with rich attributes
- **Intelligent Matching**: Rule-based compatibility scoring using tag overlap, trait alignment, and availability matching
- **Cohort System**: Organize matches into cohorts (e.g., "Spring 2026 Mentoring Round")
- **Candidate Review**: Review and approve/reject match candidates before finalizing
- **Capacity Management**: Automatic enforcement of mentor capacity limits
- **Modern UI**: Clean, responsive interface built with Tailwind CSS
- **Full-Stack TypeScript**: Type-safe from database to UI

## Architecture

### Domain Model

#### MentorProfile
- Core attributes: memberId, headline, bioMarkdown
- Skills: expertiseTagsJson (array of expertise areas)
- Availability: capacity (max mentees), availabilityJson
- Timestamps: createdAt, updatedAt

#### MenteeProfile
- Core attributes: memberId, goalsMarkdown
- Interests: interestTagsJson (array of interest areas)
- Preferences: preferredMentorTraitsJson
- Timestamps: createdAt, updatedAt

#### MatchCohort
- Organization: communityId, name, descriptionMarkdown
- Status: 'draft' → 'matching' → 'finalized'
- Relations: candidates[], finalMatches[]

#### MatchCandidate
- Pairing: mentorId, menteeId, cohortId
- Scoring: compatibilityScore (0-1), criteriaJson
- Status: 'pending' → 'accepted' | 'rejected'

#### MatchFinal
- Confirmed matches: mentorId, menteeId, cohortId
- One mentee per cohort constraint enforced

### Matching Engine

The matching engine is modular and upgradable, located in `src/lib/matching/`:

#### Scoring Algorithm

1. **Tag Overlap (50% weight)**: Jaccard similarity between mentor expertise and mentee interests
2. **Trait Alignment (30% weight)**: Matching of mentee preferences with mentor characteristics
3. **Availability Match (20% weight)**: Compatibility of schedules and time zones

#### Capacity Enforcement

- Mentors have a maximum capacity (default: 3 mentees)
- System prevents over-assignment during candidate generation
- Validation on match acceptance ensures capacity isn't exceeded

#### Extensibility

The matching engine is designed to be enhanced with AI ranking:

```typescript
// Future: AI-based re-ranking
const aiScore = await rankWithAI(mentor, mentee)
const finalScore = (ruleBasedScore * 0.7) + (aiScore * 0.3)
```

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **UI**: Tailwind CSS
- **Testing**: Jest
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+
- Docker (for PostgreSQL)
- npm or yarn

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd mentor-matchmaking-orchestrator
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` if needed (default PostgreSQL settings should work).

4. **Start PostgreSQL**

```bash
npm run docker:up
```

5. **Initialize database**

```bash
npm run setup
```

This will:
- Generate Prisma client
- Push schema to database
- Seed with example data

6. **Start development server**

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Usage

### 1. Profile Management

Navigate to `/mentors` or `/mentees` to create profiles:

**Creating a Mentor:**
```bash
POST /api/mentors
{
  "memberId": "user-123",
  "headline": "Senior Software Engineer at Tech Co",
  "bioMarkdown": "10+ years experience...",
  "expertiseTags": ["React", "TypeScript", "System Design"],
  "capacity": 3,
  "availability": { "timezone": "PST", "hours": "10-20/week" }
}
```

**Creating a Mentee:**
```bash
POST /api/mentees
{
  "memberId": "user-456",
  "goalsMarkdown": "Learn React and advance my career...",
  "interestTags": ["React", "TypeScript", "Career Growth"],
  "preferredMentorTraits": { "experienceLevel": "Senior" }
}
```

### 2. Matching Flow

#### Step 1: Create Cohort

Navigate to `/cohorts` and create a new cohort:

```bash
POST /api/cohorts
{
  "name": "Spring 2026 Mentoring Round",
  "descriptionMarkdown": "First cohort focused on engineering growth"
}
```

#### Step 2: Generate Candidates

Click "Generate Candidates" or call:

```bash
POST /api/cohorts/:cohortId/generate-candidates
{
  "minScore": 0.3,
  "maxCandidatesPerMentee": 5
}
```

This creates MatchCandidate records scored by compatibility.

#### Step 3: Review Candidates

Navigate to `/cohorts/:id` to see ranked candidates with:
- Compatibility scores
- Tag overlap visualization
- Mentor/mentee details

#### Step 4: Accept/Reject

For each candidate:
- **Accept**: Creates MatchFinal, updates capacity
- **Reject**: Marks candidate as rejected

```bash
POST /api/candidates/:id/accept
POST /api/candidates/:id/reject
```

#### Step 5: Finalize Cohort

When satisfied with matches, finalize the cohort:

```bash
POST /api/cohorts/:id/finalize
```

## API Reference

### Mentors

- `GET /api/mentors` - List all mentors
- `POST /api/mentors` - Create mentor profile

### Mentees

- `GET /api/mentees` - List all mentees
- `POST /api/mentees` - Create mentee profile

### Cohorts

- `GET /api/cohorts` - List all cohorts
- `POST /api/cohorts` - Create new cohort
- `GET /api/cohorts/:id` - Get cohort with candidates
- `POST /api/cohorts/:id/generate-candidates` - Generate match candidates
- `POST /api/cohorts/:id/finalize` - Finalize cohort

### Candidates

- `POST /api/candidates/:id/accept` - Accept candidate match
- `POST /api/candidates/:id/reject` - Reject candidate match

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Test Coverage

- ✅ Matching engine scoring logic
- ✅ Capacity enforcement
- ✅ Tag overlap calculations
- ✅ Edge cases (empty arrays, case sensitivity)

## Integration Points

### Member Soul Profile Registry

This system is designed to integrate with `member-soul-profile-registry`:

```typescript
// Future integration
interface MemberSoulProfile {
  memberId: string
  personality: Record<string, any>
  skills: string[]
  values: string[]
  communicationStyle: string
}

// Enhanced matching with soul profiles
const soulProfile = await fetchSoulProfile(memberId)
const enhancedScore = calculateWithSoulProfile(mentor, mentee, soulProfile)
```

Integration points:
- Import member profiles automatically
- Use personality data for trait alignment
- Leverage communication style preferences

### Org Knowledge Graph Hub

Integration with `org-knowledge-graph-hub` for organizational context:

```typescript
// Future integration
interface OrgContext {
  teams: string[]
  projects: string[]
  skillGraph: SkillRelationships
}

// Context-aware matching
const orgContext = await fetchOrgContext(communityId)
const contextualScore = calculateWithOrgContext(mentor, mentee, orgContext)
```

Integration points:
- Use team structures for matching
- Leverage skill taxonomy from knowledge graph
- Consider project needs in matching

## Database Schema

```prisma
model MentorProfile {
  id                String   @id @default(cuid())
  memberId          String   @unique
  headline          String
  bioMarkdown       String
  expertiseTagsJson String   @db.Json
  capacity          Int      @default(3)
  availabilityJson  String   @db.Json
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

model MenteeProfile {
  id                      String   @id @default(cuid())
  memberId                String   @unique
  goalsMarkdown           String
  interestTagsJson        String   @db.Json
  preferredMentorTraitsJson String @db.Json
  createdAt               DateTime @default(now())
  updatedAt               DateTime @updatedAt
}

model MatchCohort {
  id                  String   @id @default(cuid())
  communityId         String?
  name                String
  descriptionMarkdown String
  status              String   @default("draft")
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}

model MatchCandidate {
  id                 String   @id @default(cuid())
  cohortId           String
  mentorId           String
  menteeId           String
  compatibilityScore Float
  criteriaJson       String   @db.Json
  status             String   @default("pending")
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
}

model MatchFinal {
  id        String   @id @default(cuid())
  cohortId  String
  mentorId  String
  menteeId  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run docker:up` - Start PostgreSQL
- `npm run docker:down` - Stop PostgreSQL
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Create migration
- `npm run db:generate` - Generate Prisma client
- `npm run db:seed` - Seed database
- `npm run db:studio` - Open Prisma Studio
- `npm run setup` - Full setup (install, generate, push, seed)

## Development

### Project Structure

```
mentor-matchmaking-orchestrator/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts            # Seed data
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── api/          # API routes
│   │   ├── cohorts/      # Cohort pages
│   │   ├── mentors/      # Mentor pages
│   │   ├── mentees/      # Mentee pages
│   │   └── layout.tsx    # Root layout
│   └── lib/
│       ├── matching/     # Matching engine
│       │   ├── types.ts
│       │   ├── scoring.ts
│       │   ├── engine.ts
│       │   └── __tests__/
│       └── prisma.ts     # Prisma client
├── docker-compose.yml    # PostgreSQL setup
├── package.json
└── README.md
```

### Adding Features

#### Custom Matching Criteria

Extend the scoring algorithm in `src/lib/matching/scoring.ts`:

```typescript
export function calculateCustomScore(
  mentor: MentorData,
  mentee: MenteeData
): number {
  // Add your custom logic
  return score
}
```

#### AI-Based Ranking

Add AI provider integration:

```typescript
import { OpenAI } from 'openai'

export async function rankWithAI(
  mentor: MentorData,
  mentee: MenteeData
): Promise<number> {
  const client = new OpenAI({ apiKey: process.env.AI_PROVIDER_KEY })

  const prompt = `
    Rate compatibility (0-1) between:
    Mentor: ${mentor.bioMarkdown}
    Mentee: ${mentee.goalsMarkdown}
  `

  // Call AI model and return score
}
```

## Deployment

### Environment Variables

Required for production:

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
NEXT_PUBLIC_APP_URL="https://your-domain.com"

# Optional: AI features
AI_PROVIDER_KEY="your-api-key"
AI_MODEL="gpt-4"
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Configure PostgreSQL database (e.g., Supabase, Neon, Railway) and set `DATABASE_URL`.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file

## Roadmap

- [ ] AI-powered match re-ranking
- [ ] Integration with member-soul-profile-registry
- [ ] Integration with org-knowledge-graph-hub
- [ ] Mentor/mentee messaging system
- [ ] Match history and analytics
- [ ] Email notifications
- [ ] Calendar integration
- [ ] Multi-language support
- [ ] Mobile app

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/your-org/mentor-matchmaking-orchestrator/issues)
- Documentation: [Wiki](https://github.com/your-org/mentor-matchmaking-orchestrator/wiki)

---

Built with ❤️ for building better mentoring relationships.
