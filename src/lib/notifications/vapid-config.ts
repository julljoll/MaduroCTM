import webpush from "web-push";

const publicKey =
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
  "BMjHGd_ISYZZAx2X4IzlW_zSX3K5Kb4fW-LbM4-YJsuQe1-kEC0veILL5bPf54FZTsA7ldvHrb0Dv61DzN53XTs";
const privateKey =
  process.env.VAPID_PRIVATE_KEY ||
  "m98oFfvksvnA-Chs3WTEWGwRdVQRaqArGh_0V6VWLag";
const subject =
  process.env.VAPID_SUBJECT || "mailto:admin@quibor-electricidad.app";

try {
  webpush.setVapidDetails(subject, publicKey, privateKey);
} catch (err: any) {
  console.warn("[VAPID] Configuración WebPush:", err?.message || err);
}

export { webpush, publicKey, privateKey, subject };
