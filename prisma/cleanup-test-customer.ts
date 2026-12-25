import { prisma } from "../lib/prisma";

async function main() {
  const customer = await prisma.customer.findUnique({ where: { phone: "0611111111" } });
  if (!customer) {
    console.log("Aucun client test trouvé — rien à faire.");
    return;
  }
  const sessions = await prisma.session.deleteMany({ where: { customerId: customer.id } });
  await prisma.order.deleteMany({ where: { customerId: customer.id } });
  await prisma.customer.delete({ where: { id: customer.id } });
  console.log(`Client test supprimé (sessions: ${sessions.count}).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
