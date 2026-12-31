// Reads lists the templates don't get (categories, sections,
// articles) from the public Help Center API. Answers are kept in the
// visitor's session for a few minutes, so moving between pages doesn't ask
// for the same lists again. Each visitor (and signed-out visitors) gets their
// own cache, because signed-in people can see content others can't.

const PREFIX = "monora-api:";
const CACHE_MS = 10 * 60 * 1000;

// A short, opaque key for the current visitor: no name or email is stored.
// templates/document_head.hbs puts the visitor's role and ID on <html>.
function visitorKey() {
  const source = document.documentElement.getAttribute("data-mn-visitor") || "";
  let hash = 5381;
  for (let i = 0; i < source.length; i++) {
    hash = ((hash << 5) + hash + source.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
}

function storage() {
  try {
    return window.sessionStorage;
  } catch (e) {
    // Blocked storage: every page asks the API
    return null;
  }
}

function read(store, key) {
  try {
    const entry = JSON.parse(store.getItem(key));
    if (entry && Date.now() - entry.time < CACHE_MS) return entry.data;
  } catch (e) {
    // Something else under this key: ask the API instead
  }
  return null;
}

// Drops answers that are too old, so the session doesn't fill up
function prune(store) {
  for (let i = store.length - 1; i >= 0; i--) {
    const key = store.key(i);
    if (key && key.indexOf(PREFIX) === 0 && read(store, key) === null) {
      store.removeItem(key);
    }
  }
}

function write(store, key, data) {
  try {
    prune(store);
    store.setItem(key, JSON.stringify({ time: Date.now(), data }));
  } catch (e) {
    // Full or blocked: the next page asks the API again
  }
}

export function getJson(url) {
  const store = storage();
  const key = `${PREFIX}${visitorKey()}:${url}`;
  const cached = store ? read(store, key) : null;
  if (cached) return Promise.resolve(cached);
  return fetch(url, {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  })
    .then((response) =>
      response.ok ? response.json() : Promise.reject(response.status)
    )
    .then((data) => {
      if (store) write(store, key, data);
      return data;
    });
}
