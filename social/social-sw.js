// Service worker du tableau de bord : affiche les alertes du robot (vidéo échouée, compte déconnecté,
// resto qui n'a pas répondu ; nouvelle demande de contact dans un espace client) même quand l'onglet est fermé.
// Enregistré par src/lib/social-push.ts.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "LinkedIA", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "LinkedIA";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      tag: data.tag || undefined,
      icon: data.icon || "brand/icon-192.png",
      badge: data.icon || "brand/icon-192.png",
      data: { url: data.url || "./#/reseaux" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./#/reseaux", self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.startsWith(self.registration.scope)) {
          c.navigate(target);
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
