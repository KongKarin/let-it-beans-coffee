import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const prismaClientSingleton = () => {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

export const prismaRaw = globalThis.prismaGlobal ?? prismaClientSingleton()

// Helper to configure soft delete checks on queries
function applySoftDelete(args: any) {
  if (args.where && 'deletedAt' in args.where) {
    return args;
  }
  args.where = { deletedAt: null, ...args.where };
  return args;
}

export const prisma = prismaRaw.$extends({
  query: {
    product: {
      async findMany({ args, query }) {
        return query(applySoftDelete(args));
      },
      async findFirst({ args, query }) {
        return query(applySoftDelete(args));
      },
      async findUnique({ args, query }) {
        return query(applySoftDelete(args));
      },
      async count({ args, query }) {
        return query(applySoftDelete(args));
      },
    },
    order: {
      async findMany({ args, query }) {
        return query(applySoftDelete(args));
      },
      async findFirst({ args, query }) {
        return query(applySoftDelete(args));
      },
      async findUnique({ args, query }) {
        return query(applySoftDelete(args));
      },
      async count({ args, query }) {
        return query(applySoftDelete(args));
      },
    }
  }
});

export default prisma;

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prismaRaw;
