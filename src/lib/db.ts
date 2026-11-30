import { PrismaClient } from '@prisma/client'

// Force re-instantiation when schema changes
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Clear cached client to pick up new models after schema changes
if (globalForPrisma.prisma) {
  try { globalForPrisma.prisma.$disconnect() } catch {}
  globalForPrisma.prisma = undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db