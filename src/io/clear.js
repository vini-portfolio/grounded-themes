// Removes everything this site stores in the browser: localStorage,
// sessionStorage, IndexedDB databases and Cache Storage (the model files).

export async function clearSiteData() {
  const errors = [];
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch (err) {
    errors.push(err);
  }
  try {
    const dbs = (await indexedDB.databases?.()) ?? [];
    await Promise.all(
      dbs
        .filter((d) => d.name)
        .map(
          (d) =>
            new Promise((resolve) => {
              const req = indexedDB.deleteDatabase(d.name);
              req.onsuccess = req.onerror = req.onblocked = () => resolve();
            }),
        ),
    );
  } catch (err) {
    errors.push(err);
  }
  try {
    if ('caches' in globalThis) {
      for (const key of await caches.keys()) await caches.delete(key);
    }
  } catch (err) {
    errors.push(err);
  }
  return { ok: errors.length === 0, errors };
}
