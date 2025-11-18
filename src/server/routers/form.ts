import { z } from 'zod'
import { createTRPCRouter, publicProcedure } from '../trpc'
import { prisma } from '@/lib/prisma'
import { FormStatus } from '@prisma/client'

// Question schema for validation
const questionSchema = z.object({
  id: z.string(),
  type: z.enum(['text', 'textarea', 'radio', 'checkbox', 'select', 'rating', 'email', 'number']),
  label: z.string(),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(), // For radio, checkbox, select
  placeholder: z.string().optional(),
})

const formConfigSchema = z.object({
  questions: z.array(questionSchema),
})

export const formRouter = createTRPCRouter({
  // Get all forms for a user (for now, we'll use a hardcoded user)
  list: publicProcedure.query(async () => {
    // For simplicity, we'll return all forms. In production, filter by ownerId
    const forms = await prisma.form.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: { responses: true },
        },
      },
    })
    return forms
  }),

  // Get a single form by ID (for editing)
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const form = await prisma.form.findUnique({
        where: { id: input.id },
        include: {
          _count: {
            select: { responses: true },
          },
        },
      })
      return form
    }),

  // Get a form by publicId (for public access)
  getByPublicId: publicProcedure
    .input(z.object({ publicId: z.string() }))
    .query(async ({ input }) => {
      const form = await prisma.form.findUnique({
        where: { publicId: input.publicId },
      })

      // Only return published forms for public access
      if (form && form.status !== FormStatus.PUBLISHED) {
        throw new Error('Form not found or not published')
      }

      return form
    }),

  // Create a new form
  create: publicProcedure
    .input(
      z.object({
        title: z.string().min(1, 'Title is required'),
        description: z.string().optional(),
        ownerId: z.string().default('default-user'), // Simplified for now
      })
    )
    .mutation(async ({ input }) => {
      // Ensure user exists
      let user = await prisma.user.findUnique({
        where: { id: input.ownerId },
      })

      if (!user) {
        // Create default user if doesn't exist
        user = await prisma.user.create({
          data: {
            id: input.ownerId,
            email: 'demo@example.com',
            name: 'Demo User',
          },
        })
      }

      const form = await prisma.form.create({
        data: {
          title: input.title,
          description: input.description,
          ownerId: user.id,
          status: FormStatus.DRAFT,
          configJson: { questions: [] }, // Empty form initially
        },
      })

      return form
    }),

  // Update a form
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        configJson: formConfigSchema.optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input

      const form = await prisma.form.update({
        where: { id },
        data,
      })

      return form
    }),

  // Publish/unpublish a form
  updateStatus: publicProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.nativeEnum(FormStatus),
      })
    )
    .mutation(async ({ input }) => {
      const form = await prisma.form.update({
        where: { id: input.id },
        data: { status: input.status },
      })

      return form
    }),

  // Delete a form
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await prisma.form.delete({
        where: { id: input.id },
      })

      return { success: true }
    }),
})
