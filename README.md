# Form/Survey Builder Platform

A modern, full-stack SaaS platform for building forms, surveys, and quizzes. Built with Next.js, tRPC, Prisma, and PostgreSQL.

## Features

- **Visual Form Builder**: Create forms with multiple question types
- **Public Forms**: Share forms via unique URLs
- **Response Collection**: Automatically collect and store submissions
- **Analytics Dashboard**: View insights with interactive charts
- **Multiple Question Types**: Text, textarea, email, number, radio, checkbox, dropdown, and rating
- **Form Status Management**: Draft and publish workflows
- **Real-time Validation**: Client-side form validation
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Backend**: tRPC, Prisma ORM
- **Database**: PostgreSQL
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Type Safety**: End-to-end type safety with tRPC and TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd form-survey-builder-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up your environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your PostgreSQL connection string:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/formbuilder?schema=public"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. Run database migrations:
```bash
npx prisma migrate dev --name init
```

5. Generate Prisma client:
```bash
npx prisma generate
```

6. Start the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── src/
│   ├── app/                    # Next.js app router pages
│   │   ├── forms/             # Form management pages
│   │   │   ├── page.tsx       # List all forms
│   │   │   ├── new/           # Create new form
│   │   │   └── [id]/
│   │   │       ├── edit/      # Form builder
│   │   │       └── results/   # Analytics dashboard
│   │   ├── f/                 # Public form pages
│   │   │   └── [publicId]/    # Public form submission
│   │   └── api/               # API routes
│   │       └── trpc/          # tRPC endpoints
│   ├── lib/                   # Utility libraries
│   │   ├── prisma.ts          # Prisma client
│   │   └── trpc/              # tRPC client setup
│   └── server/                # Server-side code
│       ├── trpc.ts            # tRPC configuration
│       └── routers/           # tRPC routers
│           ├── form.ts        # Form operations
│           └── response.ts    # Response operations
├── prisma/
│   └── schema.prisma          # Database schema
└── package.json
```

## Database Schema

### User
- Manages form owners
- Simple implementation (can be extended with authentication)

### Form
- `id`: Unique identifier
- `publicId`: Public URL identifier
- `ownerId`: Reference to user
- `title`: Form title
- `description`: Optional description
- `status`: DRAFT or PUBLISHED
- `configJson`: JSON structure containing questions and configuration

### Response
- `id`: Unique identifier
- `formId`: Reference to form
- `answersJson`: JSON structure containing user answers
- `metaJson`: Metadata (user agent, referrer, etc.)
- `submittedAt`: Timestamp

## Use Cases

### 1. Customer Feedback Survey
Collect feedback from customers about your product or service:
- Rating questions for satisfaction scores
- Multiple choice for specific feature feedback
- Text areas for detailed comments
- Email collection for follow-up

### 2. Event Registration Forms
Manage event attendees:
- Contact information collection
- Dietary preferences (checkbox)
- Session selection (radio buttons)
- Special requirements (textarea)

### 3. Quiz or Assessment
Create educational quizzes:
- Multiple choice questions
- Rating scales for self-assessment
- Track completion rates in analytics

### 4. Market Research
Gather market insights:
- Demographic questions
- Product preference surveys
- Brand awareness studies
- Purchase intent measurement

### 5. Employee Engagement Surveys
Internal HR surveys:
- Anonymous feedback collection
- Team satisfaction ratings
- Suggestion boxes
- Training needs assessment

### 6. Lead Generation Forms
Capture potential customer information:
- Contact details
- Budget ranges (dropdown)
- Service interests (checkbox)
- Project timelines (select)

### 7. Pre-Matching Questionnaire
Collect information before matching users (dating, mentorship, etc.):
- Preference questions
- Compatibility ratings
- Interest areas (multiple choice)
- Open-ended questions

## API Routes

The platform uses tRPC for type-safe API calls:

### Form Router (`/api/trpc/form.*`)
- `list` - Get all forms
- `getById` - Get form by ID
- `getByPublicId` - Get published form by public ID
- `create` - Create new form
- `update` - Update form details and questions
- `updateStatus` - Publish/unpublish form
- `delete` - Delete form

### Response Router (`/api/trpc/response.*`)
- `submit` - Submit form response
- `list` - Get all responses for a form
- `getAnalytics` - Get analytics data with charts

## Analytics Features

The platform provides comprehensive analytics:

- **Total Responses**: Count of all submissions
- **Distribution Charts**: Bar and pie charts for multiple choice questions
- **Statistical Analysis**: Average, min, max for numeric/rating questions
- **Text Responses**: List all text-based answers
- **Response Timeline**: Track submissions over time

## Future Enhancements

### Integration with Experiment-Funnel-Analytics

This platform is designed to integrate with experiment-funnel-analytics for advanced tracking:

1. **Conversion Tracking**: Track form completion rates as funnel steps
2. **A/B Testing**: Test different form designs and question orders
3. **Attribution**: Connect form submissions to traffic sources
4. **Cohort Analysis**: Analyze responses by user segments
5. **Funnel Visualization**: See where users drop off in multi-step forms

### Planned Features

- [ ] User authentication (NextAuth.js)
- [ ] Multi-step forms
- [ ] Conditional logic (show/hide questions based on answers)
- [ ] File uploads
- [ ] Email notifications
- [ ] Response export (CSV, Excel)
- [ ] Form templates
- [ ] Custom branding/themes
- [ ] Webhooks for integrations
- [ ] Payment integration for paid forms
- [ ] Form collaboration (multiple editors)
- [ ] Response validation rules
- [ ] CAPTCHA integration
- [ ] Custom domains

## Development

### Running Prisma Studio
View and edit your database:
```bash
npx prisma studio
```

### Database Migrations
Create a new migration:
```bash
npx prisma migrate dev --name <migration-name>
```

### Type Checking
```bash
npm run build
```

### Linting
```bash
npm run lint
```

## Deployment

### Database Setup
1. Create a PostgreSQL database
2. Update `DATABASE_URL` in your environment variables
3. Run migrations: `npx prisma migrate deploy`

### Environment Variables
Required for production:
- `DATABASE_URL`: PostgreSQL connection string
- `NEXT_PUBLIC_APP_URL`: Your deployed app URL

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Built with ❤️ using Next.js, tRPC, and Prisma
