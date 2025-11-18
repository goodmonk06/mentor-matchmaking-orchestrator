# Changelog

All notable changes to the Mentor Matchmaking Orchestrator will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added - Phase 3 (Deep Expansion)

#### Domain Model Expansion
- **MentorSession**: Track individual mentoring sessions with scheduling, completion, and cancellation
- **SessionFeedback**: Post-session ratings (1-5 stars) and qualitative feedback
- **MentorAvailability**: Time-slot based availability management
- **MatchHistory**: Complete audit trail of match state changes
- **GoalProgress**: Track mentee goal achievement over time
- **CommunicationPreference**: Channel and style preferences for mentors/mentees
- **MatchMetrics**: Quality metrics and health scores for mentor-mentee pairs
- Added `isActive`, `metadataJson` fields to MentorProfile and MenteeProfile
- Added `status`, `startDate`, `endDate` to MatchFinal for lifecycle management

#### Infrastructure & Architecture
- **Error Handling**: Centralized error handling with custom error types (ValidationError, NotFoundError, ConflictError, etc.)
- **Logging**: Structured JSON logging with contextual information and log levels
- **Metrics**: Comprehensive metrics abstraction with counters, gauges, histograms, and timings
- **Event System**: Domain event bus with strongly-typed events for all major actions
- **Adapter System**: Plugin architecture for notifications, calendars, AI, and analytics

#### Services & APIs

**Session Management**:
- `POST /api/sessions` - Create new mentoring sessions
- `GET /api/sessions?matchId=xxx` - List sessions for a match
- `GET /api/sessions/:id` - Get session details
- `PATCH /api/sessions/:id` - Update session
- `POST /api/sessions/:id/complete` - Mark session as completed
- `POST /api/sessions/:id/cancel` - Cancel session

**Feedback & Ratings**:
- `POST /api/feedback` - Submit session feedback
- `GET /api/feedback?sessionId=xxx` - Get feedback for session
- `GET /api/feedback?mentorId=xxx` - Get mentor feedback
- `GET /api/feedback?mentorId=xxx&stats=true` - Get mentor feedback statistics

#### Adapters & Extensions
- **Notification Adapters**: Email, SMS, Push, Slack (with console and no-op implementations)
- **Calendar Adapters**: Event creation, updating, deletion (with in-memory implementation)
- **AI Adapters**: Match ranking, session agenda generation, notes summarization (with mock implementation)
- **Adapter Registry**: Central management for all adapters with hot-swapping capability

#### Developer Experience
- Enhanced Docker setup with full-stack compose (app + postgres + redis)
- Separate dev compose for local development
- Dockerfile with multi-stage build
- Enhanced scripts: `typecheck`, `format`, `docker:logs`, `docker:shell`, `db:reset`
- Comprehensive .env.example with all configuration options

#### Documentation
- `docs/PHASE3_OVERVIEW.md`: Complete Phase 3 implementation plan
- Enhanced README (upcoming)
- API documentation (upcoming)
- Integration recipes (upcoming)

### Changed

#### Breaking Changes
- **Database Schema**: Significant schema changes require migration
  - Run `npm run db:push` or `npm run db:migrate` to update
  - Existing MentorProfile and MenteeProfile records will need isActive and metadataJson fields
  - Existing MatchFinal records will need status, startDate fields

#### Improvements
- Matching engine now emits events for observability
- All API routes use centralized error formatting
- Enhanced type safety across all services
- Better separation of concerns with service layer

### Migration Guide

If upgrading from Phase 1/2:

1. **Update Environment Variables**:
   ```bash
   cp .env.example .env
   # Review and set appropriate values
   ```

2. **Update Database Schema**:
   ```bash
   npm run db:push
   # or for production:
   npm run db:migrate:deploy
   ```

3. **Re-seed Database** (development only):
   ```bash
   npm run db:reset
   npm run db:seed
   ```

4. **Update Docker Setup**:
   ```bash
   npm run docker:down
   npm run docker:up
   ```

### Future Enhancements (Phase 4+)
- Analytics dashboard with cohort-level insights
- Real-time notifications via WebSockets
- Advanced AI-powered matching with multiple algorithms
- Mobile app for mentors/mentees
- Group mentoring support
- Integration with learning management systems

---

## [0.1.0] - 2024-11-18

### Added - Phase 1 & 2 (Foundation)

#### Core Features
- **Mentor Profiles**: Rich profiles with expertise tags, capacity, availability
- **Mentee Profiles**: Goal-oriented profiles with interests and preferences
- **Match Cohorts**: Organizational structure for matching rounds
- **Match Candidates**: AI-scored potential matches with compatibility analysis
- **Final Matches**: Confirmed mentor-mentee pairings

#### Matching Engine
- Rule-based compatibility scoring
- Jaccard similarity for skill matching (50% weight)
- Trait alignment scoring (30% weight)
- Availability matching (20% weight)
- Capacity enforcement to prevent mentor overload

#### UI & UX
- Next.js 14 with App Router
- Tailwind CSS for modern, responsive design
- Mentor management pages
- Mentee management pages
- Cohort management and review workflow
- Candidate review with accept/reject actions

#### Infrastructure
- PostgreSQL database with Prisma ORM
- Docker Compose for local development
- Comprehensive seed data with realistic examples
- Jest test suite for matching logic

#### APIs
- `GET/POST /api/mentors` - Mentor CRUD
- `GET/POST /api/mentees` - Mentee CRUD
- `GET/POST /api/cohorts` - Cohort management
- `POST /api/cohorts/:id/generate-candidates` - Generate matches
- `POST /api/candidates/:id/accept` - Accept match
- `POST /api/candidates/:id/reject` - Reject match

### Documentation
- Comprehensive README with getting started guide
- Architecture documentation
- API examples
- Docker setup instructions

[Unreleased]: https://github.com/your-org/mentor-matchmaking-orchestrator/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/mentor-matchmaking-orchestrator/releases/tag/v0.1.0
