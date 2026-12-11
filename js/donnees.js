// Wirdî · Invocations du matin et du soir : textes dans adhkar.json (mis en cache par le service worker)
export const DATA = await fetch(new URL("../adhkar.json", import.meta.url)).then(r => { if (!r.ok) throw new Error("adhkar.json " + r.status); return r.json(); });
