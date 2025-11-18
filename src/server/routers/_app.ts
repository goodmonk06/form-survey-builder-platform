import { createTRPCRouter } from '../trpc'
import { formRouter } from './form'
import { responseRouter } from './response'

export const appRouter = createTRPCRouter({
  form: formRouter,
  response: responseRouter,
})

export type AppRouter = typeof appRouter
