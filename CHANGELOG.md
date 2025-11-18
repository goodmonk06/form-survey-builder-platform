# Changelog

All notable changes to the Form/Survey Builder Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - Phase 3

### Added
- **Domain Model Expansion**
  - FormCategory model with hierarchical categories
  - FormTemplate model for reusable form templates
  - FormVersion model for version control and history
  - FormShare model for collaboration and sharing
  - FormSettings model for advanced form configuration
  - ResponseNote model for internal notes on responses
  - User roles (USER, ADMIN, SUPER_ADMIN)

- **Extensibility & Integration**
  - INotificationAdapter interface with console and HTTP implementations
  - IStorageAdapter interface for file uploads (local, S3)
  - IAnalyticsAdapter interface for tracking events
  - Domain event system with typed events (FormCreated, ResponseSubmitted, etc.)
  - Event emitter with handler registry
  - Default event handlers for notifications and analytics

- **Infrastructure**
  - Structured logger with log levels and contextual logging
  - Metrics system (counters, gauges, histograms)
  - Test factories for all entities
  - Prometheus metrics export format

- **Developer Experience**
  - Comprehensive Phase 3 overview documentation
  - Test factories for easier test writing
  - Adapter pattern for swappable implementations

### Changed
- Form model enhanced with categoryId, templateId, tags, viewCount, submitCount
- Response model enhanced with isStarred, isFlagged, score
- User model enhanced with avatar and role fields

### Database
- New migration: 20250118100000_phase3_expansion
- 6 new tables: FormCategory, FormTemplate, FormVersion, FormShare, FormSettings, ResponseNote
- 2 new enums: UserRole, FormShareRole
- Multiple new indexes for performance

## [0.1.0] - Phase 2

### Added
- Complete form builder with 8 question types
- Public form submission with validation
- Analytics dashboard with charts (Recharts)
- Docker deployment setup
- Comprehensive test suite (Vitest)
- Database migrations (Prisma)
- Seed data with demo forms
- tRPC API with end-to-end type safety
- Error handling and validation
- Documentation and README

### Infrastructure
- Multi-stage Dockerfile
- docker-compose.yml for full stack
- Database management scripts
- CI/CD ready configuration

## [0.0.1] - Initial Release

### Added
- Basic project scaffolding
- Next.js 14 with App Router
- TypeScript configuration
- Tailwind CSS setup
- PostgreSQL database
- Prisma ORM setup
