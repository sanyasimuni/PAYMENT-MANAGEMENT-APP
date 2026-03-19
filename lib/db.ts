import { PrismaClient } from "@prisma/client";
import path from "node:path";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolveDatabaseUrl(process.env.DATABASE_URL)
      }
    },
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;

function resolveDatabaseUrl(databaseUrl: string | undefined) {
  if (!databaseUrl) return databaseUrl;
  if (!databaseUrl.startsWith("file:")) return databaseUrl;

  const rawPath = databaseUrl.slice("file:".length);
  const isAbsolute =
    rawPath.startsWith("/") || /^[A-Za-z]:[\\/]/.test(rawPath) || /^[A-Za-z]:\//.test(rawPath) || rawPath.startsWith("//");

  if (isAbsolute) return databaseUrl;

  const absolutePath = path.resolve(process.cwd(), rawPath);
  return `file:${absolutePath.replaceAll("\\\\", "/")}`;
}
