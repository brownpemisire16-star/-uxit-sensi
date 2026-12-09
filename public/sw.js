self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }

  const title = data.title || "UXIT SENSI";
  const options = {
    body: data.body || "A new payment proof needs your review.",
    icon: "/icon.svg",
    tag: "uxit-payment-proof",
    renotify: true,
    data: {
      url: data.url || "/admin#payments",
    },
  };

  event.waitUntil(
    self.registration.showNotification(title, options),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const target = new URL(
    event.notification.data?.url || "/admin#payments",
    self.location.origin,
  ).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(
      async (windowClients) => {
        for (const client of windowClients) {
          if (client.url.startsWith(self.location.origin)) {
            await client.navigate(target);
            return client.focus();
          }
        }

        return clients.openWindow(target);
      },
    ),
  );
});
