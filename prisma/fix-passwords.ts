import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/services/auth.service";
import { randomBytes } from "node:crypto";

/**
 * Script de nettoyage :
 * 1. Identifie les clients dont le mot de passe n'est pas haché (ne contient pas de ':')
 * 2. Réinitialise leur mot de passe par défaut ("Tayeb2026!") ou les supprime pour forcer une réinscription.
 *    Ici: on réinitialise à un mot de passe connu pour permettre de se reconnecter.
 */
async function main() {
  const customers = await prisma.customer.findMany({
    where: { password: { not: null } },
  });

  let fixed = 0;
  for (const c of customers) {
    // Si le mot de passe ne contient pas ':', il n'est pas au format "salt:hash"
    if (!c.password!.includes(":")) {
      console.log(`Client trouvé avec mot de passe en clair : ${c.phone}`);
      const newPassword = "Tayeb2026!"; // Mot de passe par défaut à communiquer au client
      const salt = randomBytes(16).toString("hex");
      const hash = hashPassword(newPassword, salt);

      await prisma.customer.update({
        where: { id: c.id },
        data: { password: hash },
      });
      fixed++;
      console.log(`-> Mot de passe réinitialisé à: ${newPassword}`);
    }
  }
  console.log(`Nettoyage terminé : ${fixed} comptes mis à jour.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
