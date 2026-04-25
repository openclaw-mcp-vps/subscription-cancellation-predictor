import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

const grantSchema = z.object({
  email: z.string().email(),
  grantedAt: z.string(),
  source: z.enum(["stripe-webhook", "admin", "manual"]),
  reference: z.string().optional()
});

const grantsSchema = z.array(grantSchema);

export type AccessGrant = z.infer<typeof grantSchema>;

const accessFile = path.join(process.cwd(), "data", "access-grants.json");

async function ensureStoreFile() {
  await mkdir(path.dirname(accessFile), { recursive: true });

  try {
    await readFile(accessFile, "utf8");
  } catch {
    await writeFile(accessFile, "[]", "utf8");
  }
}

async function readGrants(): Promise<AccessGrant[]> {
  await ensureStoreFile();
  const raw = await readFile(accessFile, "utf8");

  try {
    const parsed = JSON.parse(raw) as unknown;
    const result = grantsSchema.safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

async function writeGrants(grants: AccessGrant[]) {
  await ensureStoreFile();
  await writeFile(accessFile, JSON.stringify(grants, null, 2), "utf8");
}

export async function listAccessGrants(): Promise<AccessGrant[]> {
  return readGrants();
}

export async function hasAccessGrant(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const grants = await readGrants();
  return grants.some((grant) => grant.email === normalized);
}

export async function grantAccess(email: string, source: AccessGrant["source"], reference?: string) {
  const normalized = email.trim().toLowerCase();
  const grants = await readGrants();

  if (grants.some((grant) => grant.email === normalized)) {
    return;
  }

  grants.push({
    email: normalized,
    grantedAt: new Date().toISOString(),
    source,
    reference
  });

  await writeGrants(grants);
}
