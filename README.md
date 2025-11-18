# Form/Survey Builder Platform

A production-ready SaaS platform for creating, distributing, and analyzing forms, surveys, and quizzes. Built with modern web technologies and designed for scalability.

## Overview

This platform enables users to:
- **Build forms** visually with multiple question types (text, email, radio, checkbox, rating, etc.)
- **Publish forms** with unique public URLs
- **Collect responses** with automatic validation and metadata tracking
- **Analyze results** through interactive charts and statistics

The system is built on a robust tech stack with end-to-end type safety, comprehensive testing, and containerized deployment.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Backend**: tRPC 10 (type-safe API), Next.js API Routes
- **Database**: PostgreSQL 16, Prisma ORM 5
- **Charts**: Recharts 2
- **Testing**: Vitest with coverage reporting
- **Deployment**: Docker & Docker Compose
- **Type Safety**: End-to-end TypeScript with Zod validation

## Domain Model

### Core Entities

**User**
- Owns multiple forms
- Simple authentication model (extensible for NextAuth.js or Clerk)

**Form**
- `id`: Unique identifier (cuid)
- `publicId`: Public-facing URL identifier
- `ownerId`: References User
- `title`, `description`: Form metadata
- `status`: `DRAFT` | `PUBLISHED`
- `configJson`: Flexible JSON schema for questions
- Supports 8 question types: text, textarea, email, number, radio, checkbox, select, rating

**Response**
- `id`: Unique identifier
- `formId`: References Form
- `answersJson`: Flexible storage for user answers
- `metaJson`: Captures userAgent, referer for analytics
- `submittedAt`: Timestamp for analytics

### Relationships

```
User (1) ───< (N) Form
Form (1) ───< (N) Response
```

## Getting Started

### Requirements

- **Node.js** 20+
- **Docker** & **Docker Compose** (recommended)
- **PostgreSQL** 16 (if not using Docker)

### Option 1: Docker (Recommended)

1. **Clone and setup**
   ```bash
   git clone <repository-url>
   cd form-survey-builder-platform
   cp .env.example .env
   ```

2. **Start all services**
   ```bash
   docker compose up
   ```

   This will:
   - Start PostgreSQL on port 5432
   - Run database migrations
   - Seed demo data
   - Start the app on http://localhost:3000

3. **Access the application**
   - Main app: http://localhost:3000
   - Forms dashboard: http://localhost:3000/forms
   - Demo forms (see seeded data output)

### Option 2: Local Development

1. **Setup environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database connection
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start PostgreSQL** (if using Docker for DB only)
   ```bash
   docker compose -f docker-compose.dev.yml up
   ```

4. **Run migrations**
   ```bash
   npm run db:migrate:dev
   ```

5. **Seed demo data**
   ```bash
   npm run db:seed
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

7. **Access at** http://localhost:3000

### Database Management Scripts

```bash
# Run migrations in production
npm run db:migrate

# Run migrations in development (interactive)
npm run db:migrate:dev

# Push schema changes without migration
npm run db:push

# Seed the database
npm run db:seed

# Open Prisma Studio (GUI for database)
npm run db:studio

# Reset database (WARNING: deletes all data)
npm run db:reset
```

### Testing

```bash
# Run all tests
npm test

# Watch mode for development
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Example Flow: End-to-End Vertical Slice

This platform implements a complete CRUD flow for forms with public submission and analytics:

### 1. Create a Form

**Route:** `/forms/new`

- Enter form title and description
- System creates a form with:
  - Unique `id` (cuid)
  - Unique `publicId` for sharing
  - Initial status: `DRAFT`
  - Empty questions array

**API:** `form.create`

```typescript
const form = await trpc.form.create.mutate({
  title: 'Customer Feedback Survey',
  description: 'Help us improve',
  ownerId: 'default-user',
})
```

### 2. Build the Form

**Route:** `/forms/[id]/edit`

- Add questions with drag-to-reorder interface
- Configure each question:
  - Type (text, email, radio, checkbox, etc.)
  - Label and placeholder
  - Required/optional
  - Options (for select/radio/checkbox)
- Save form configuration
- Publish when ready

**API:** `form.update`, `form.updateStatus`

```typescript
await trpc.form.update.mutate({
  id: formId,
  configJson: {
    questions: [
      { id: 'q1', type: 'rating', label: 'How satisfied?', required: true },
      { id: 'q2', type: 'textarea', label: 'Comments?', required: false },
    ],
  },
})

await trpc.form.updateStatus.mutate({
  id: formId,
  status: 'PUBLISHED',
})
```

### 3. Share and Collect Responses

**Route:** `/f/[publicId]` (public form)

- Form renders dynamically from `configJson`
- Client-side validation using Zod schemas
- Captures answers + metadata (userAgent, referer)
- Stores in `Response` table

**API:** `response.submit`

```typescript
await trpc.response.submit.mutate({
  formId: form.id,
  publicId: form.publicId,
  answers: [
    { questionId: 'q1', value: 5 },
    { questionId: 'q2', value: 'Great service!' },
  ],
  meta: {
    userAgent: navigator.userAgent,
    referer: document.referrer,
  },
})
```

### 4. View Analytics

**Route:** `/forms/[id]/results`

- Summary stats (total responses, questions count)
- Per-question analytics:
  - **Radio/Select/Checkbox**: Bar charts + pie charts
  - **Rating/Number**: Average, min, max statistics
  - **Text/Textarea**: List of all responses
- Powered by Recharts for visualization

**API:** `response.getAnalytics`

```typescript
const analytics = await trpc.response.getAnalytics.query({ formId })

// Returns:
{
  totalResponses: 42,
  questions: [
    {
      questionId: 'q1',
      type: 'rating',
      totalResponses: 42,
      average: 4.5,
      min: 3,
      max: 5
    },
    // ...
  ]
}
```

### 5. Manage Forms

**Route:** `/forms`

- List all forms with response counts
- Filter by status (draft/published)
- Quick actions: Edit, View, Results, Delete
- Form status indicators

**API:** `form.list`, `form.delete`

## Seeded Demo Data

After running `npm run db:seed`, you'll have:

### Demo User
- Email: `demo@formbuilder.com`
- ID: `default-user`

### Demo Forms

1. **Customer Satisfaction Survey** (Published)
   - URL: `/f/customer-feedback-2024`
   - 5 questions (rating, radio, checkbox, textarea, email)
   - 5 pre-seeded responses

2. **Tech Conference 2024 Registration** (Published)
   - URL: `/f/tech-conference-2024`
   - 5 questions (text, email, select, checkbox, textarea)
   - 3 pre-seeded responses

3. **Product Knowledge Quiz** (Draft)
   - Not publicly accessible
   - 3 questions for testing

Try accessing the public forms at:
- http://localhost:3000/f/customer-feedback-2024
- http://localhost:3000/f/tech-conference-2024

## Project Structure

```
form-survey-builder-platform/
├── prisma/
│   ├── migrations/           # Database migrations
│   ├── schema.prisma         # Database schema
│   └── seed.ts              # Demo data seeding
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── forms/           # Form management pages
│   │   │   ├── page.tsx     # List forms
│   │   │   ├── new/         # Create form
│   │   │   └── [id]/
│   │   │       ├── edit/    # Form builder
│   │   │       └── results/ # Analytics
│   │   ├── f/[publicId]/    # Public form submission
│   │   └── api/trpc/        # tRPC endpoint
│   ├── lib/
│   │   ├── prisma.ts        # Prisma client
│   │   ├── validation.ts    # Zod schemas + validators
│   │   ├── analytics.ts     # Analytics calculations
│   │   ├── errors.ts        # Error handling
│   │   └── trpc/            # tRPC client setup
│   └── server/
│       ├── trpc.ts          # tRPC configuration
│       └── routers/
│           ├── form.ts      # Form CRUD operations
│           └── response.ts  # Response + analytics
├── docker-compose.yml       # Production deployment
├── docker-compose.dev.yml   # Development database
├── Dockerfile               # Multi-stage build
├── vitest.config.ts         # Test configuration
└── package.json             # Scripts and dependencies
```

## API Routes

All routes are type-safe through tRPC at `/api/trpc`:

### Form Router

- `form.list` - Get all forms
- `form.getById` - Get form by ID (with response count)
- `form.getByPublicId` - Get published form by public ID
- `form.create` - Create new form
- `form.update` - Update form details/questions
- `form.updateStatus` - Publish/unpublish
- `form.delete` - Delete form (cascades responses)

### Response Router

- `response.submit` - Submit form response
- `response.list` - Get all responses for a form
- `response.getAnalytics` - Get analytics with charts

## Use Cases

### 1. Customer Feedback Surveys
Collect satisfaction scores, NPS ratings, and open feedback from customers.

### 2. Event Registration
Manage attendee information, meal preferences, session selections, and special requirements.

### 3. Quizzes & Assessments
Create knowledge tests with multiple choice and rating questions. Track completion rates.

### 4. Market Research
Gather demographic data, product preferences, and brand awareness insights.

### 5. Employee Engagement
Anonymous feedback collection, satisfaction ratings, and suggestion boxes.

### 6. Lead Generation
Capture prospect information with contact details, budget ranges, and service interests.

### 7. Pre-Matching Questionnaires
Collect compatibility data for dating apps, mentorship programs, or team matching.

## Testing

The platform includes comprehensive tests for:

- **Validation logic**: Form configuration, question options, answer validation
- **Analytics calculations**: Distribution charts, averages, most common answers
- **Error handling**: Custom error classes and proper HTTP status codes

Run tests:
```bash
npm test                 # Run once
npm run test:watch       # Watch mode
npm run test:coverage    # Generate coverage report
```

## Deployment

### Using Docker Compose (Production)

```bash
# Build and start all services
docker compose up -d

# View logs
docker compose logs -f app

# Stop services
docker compose down
```

The `docker-compose.yml` automatically:
1. Starts PostgreSQL with health checks
2. Runs database migrations
3. Seeds demo data
4. Starts the Next.js app

### Environment Variables

Required in production:

```env
DATABASE_URL="postgresql://user:pass@host:5432/db?schema=public"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NODE_ENV="production"
```

## Future Extensions

### Phase 3: Authentication & Multi-tenancy
- [ ] NextAuth.js integration
- [ ] User registration and login
- [ ] Team collaboration
- [ ] Role-based access control

### Phase 4: Advanced Features
- [ ] Conditional logic (show/hide questions)
- [ ] Multi-step forms with progress tracking
- [ ] File uploads
- [ ] Email notifications on submission
- [ ] Webhook integrations
- [ ] Response export (CSV, Excel, JSON)

### Phase 5: Templates & Customization
- [ ] Pre-built form templates
- [ ] Custom branding/themes
- [ ] White-label options
- [ ] Custom domains

### Phase 6: Analytics & Integration
- [ ] Integration with experiment-funnel-analytics
- [ ] A/B testing for forms
- [ ] Conversion funnel tracking
- [ ] Cohort analysis
- [ ] Attribution modeling

### Phase 7: Enterprise Features
- [ ] Payment integration for paid forms
- [ ] Advanced validation rules
- [ ] CAPTCHA integration
- [ ] GDPR compliance tools
- [ ] SSO integration

## Integration with Experiment-Funnel-Analytics

This platform is designed to integrate seamlessly with experiment-funnel-analytics:

- **Form views** as funnel entry points
- **Question progression** as funnel steps
- **Submissions** as conversion events
- **A/B test** different form designs
- **Cohort analysis** of respondents
- **Attribution tracking** for traffic sources

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Ensure all tests pass (`npm test`)
5. Submit a pull request

## License

MIT License - See LICENSE file for details

---

**Built with ❤️ using Next.js, tRPC, Prisma, and TypeScript**

For issues or questions, please open a GitHub issue.
