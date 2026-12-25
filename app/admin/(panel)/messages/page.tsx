import { prisma } from "@/lib/prisma";
import { MessagesPanel } from "./MessagesPanel";

export const dynamic = "force-dynamic";

type AdminMessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  read: boolean;
  createdAt: string;
};

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const unreadOnly = sp.filter === "unread";

  const [messages, unreadCount] = await Promise.all([
    prisma.contactMessage.findMany({
      where: unreadOnly ? { read: false } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.contactMessage.count({ where: { read: false } }),
  ]);

  const rows: AdminMessageRow[] = messages.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    phone: m.phone,
    subject: m.subject,
    message: m.message,
    read: m.read,
    createdAt: m.createdAt.toISOString(),
  }));

  return <MessagesPanel rows={rows} unreadCount={unreadCount} unreadOnly={unreadOnly} />;
}
