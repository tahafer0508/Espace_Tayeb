import { prisma } from "@/lib/prisma";
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";

export function hashPassword(password: string, salt: string): string {
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export type SessionInfo = {
  token: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    city: string | null;
    address: string | null;
    createdAt: Date;
    hasPassword: boolean;
  };
};

export async function registerCustomer(input: {
  name: string;
  phone: string;
  password?: string;
  city?: string;
  address?: string;
}): Promise<{ customer: SessionInfo["customer"] }> {
  const passwordHash = input.password
    ? hashPassword(input.password, randomBytes(16).toString("hex"))
    : undefined;

  const customer = await prisma.customer.upsert({
    where: { phone: input.phone },
    update: {
      name: input.name,
      ...(input.city ? { city: input.city } : {}),
      ...(input.address ? { address: input.address } : {}),
      ...(passwordHash ? { password: passwordHash } : {}),
    },
    create: {
      name: input.name,
      phone: input.phone,
      city: input.city,
      address: input.address,
      ...(passwordHash ? { password: passwordHash } : {}),
    },
  });
  return {
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      city: customer.city,
      address: customer.address,
      createdAt: customer.createdAt,
      hasPassword: Boolean(customer.password),
    },
  };
}

export async function createSession(customerId: string, hours = 72) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + hours * 3600_000);
  await prisma.session.create({
    data: { token, customerId, expiresAt },
  });
  return { token, expiresAt };
}

export async function getCustomerByToken(token: string | null | undefined) {
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { token },
    include: { customer: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return {
    token,
    customer: {
      id: session.customer.id,
      name: session.customer.name,
      phone: session.customer.phone,
      city: session.customer.city,
      address: session.customer.address,
      createdAt: session.customer.createdAt,
      hasPassword: Boolean(session.customer.password),
    },
  };
}

export async function destroySession(token: string) {
  await prisma.session.deleteMany({ where: { token } });
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  // Format: salt:hash
  if (!stored || !stored.includes(":")) return false;
  const [salt, hash] = stored.split(":");
  const actual = scryptSync(password, salt, 64).toString("hex");
  return timingSafeEqual(Buffer.from(actual), Buffer.from(hash));
}
