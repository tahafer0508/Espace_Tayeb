import Link from "next/link";

/**
 * Global not-found boundary (the /_not-found route).
 */
export default function GlobalNotFound() {
  return (
    <html lang="fr" dir="ltr">
      <body
        className="min-h-screen bg-gray-50 text-dark antialiased font-sans flex items-center justify-center p-6"
      >
        <div className="max-w-md text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-3xl mb-5">
            <i className="fa-solid fa-box-open"></i>
          </div>
          <h1 className="text-3xl font-black text-dark mb-2">404 — Page introuvable</h1>
          <p className="text-gray-500 mb-8">
            La page que vous cherchez n&apos;existe pas ou a été déplacée.
          </p>
          <Link
            href="/ar"
            className="inline-block bg-primary hover:bg-primary-dark text-white font-bold px-6 py-3 rounded-full transition"
          >
            <i className="fa-solid fa-house mr-2"></i> Retour à l&apos;accueil
          </Link>
        </div>
      </body>
    </html>
  );
}
