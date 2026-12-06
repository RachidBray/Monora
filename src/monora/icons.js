// Monora's topic icons. Admins pick one per category (or per section in a
// help center with one category) in the "Category icons" setting, as
// "name or ID:icon name" pairs. Icon names that aren't in this set are ignored,
// so nothing from the setting reaches the page as markup.

export const ICONS = {
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5V4.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
  bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  briefcase:
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
  calendar:
    '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  camera:
    '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  cart: '<path d="M3 4h2l2.2 11h10.6L20 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
  chat: '<path d="M4 5.5h16v10H9l-5 4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cloud:
    '<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9z"/>',
  code: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  device:
    '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
  folder:
    '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
  gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8C11 5 7 4 7 6.5S12 8 12 8zM12 8c1-3 5-4 5-1.5S12 8 12 8z"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  heart:
    '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
  laptop:
    '<rect x="5" y="5" width="14" height="10" rx="1"/><path d="M3 19h18"/>',
  lifebuoy:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  phone:
    '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
  question:
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6M12 17v.01"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  return: '<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 0 1 0 10h-3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  shield:
    '<path d="M12 3l7 3v5.5c0 4.3-3 7.9-7 9.5-4-1.6-7-5.2-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
  sparkle:
    '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  terminal:
    '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 10l2.5 2L8 14M12.5 14H16"/>',
  truck:
    '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5"/>',
  users:
    '<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.8-2.7 2.8-4 5.5-4s4.7 1.3 5.5 4"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.5 14.6c2.3 0 4.2 1.3 5 3.9"/>',
  wrench:
    '<path d="M14.7 6.3a4 4 0 0 1 5-1l-2.7 2.7 1 1 2.7-2.7a4 4 0 0 1-5.3 5.3L9 18a2.1 2.1 0 0 1-3-3l6.4-6.4a4 4 0 0 1 2.3-2.3z"/>',
};

export const DEFAULT_ICON = "folder";

export function iconSvg(name, size) {
  const paths = ICONS[name] || ICONS[DEFAULT_ICON];
  const px = size || 24;
  return `<svg class="mn-icon" width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
}

// "360001234:box, 360005678:card" -> { "360001234": "box", ... }
// Keys are category or section IDs, or their names in any letter case
export function iconKey(text) {
  return String(text || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

// Words of a name, lowercase, separated by single spaces, so names can be
// compared as whole words ("Billing" in "Billing and plans")
function words(text) {
  return ` ${iconKey(text).replace(/[\s.,;:!?()[\]{}"'’&/\\|+–—-]+/g, " ")} `;
}

// The icon for a category or section: its ID or exact name first, then a
// name from the setting that appears as whole words in it (or with a plural
// "s"); the one that comes first in the name wins, then the longest
export function matchIcon(map, id, title) {
  if (id && map[id]) return map[id];
  const key = iconKey(title);
  if (!key) return null;
  if (map[key]) return map[key];
  const haystack = words(key);
  let best = null;
  Object.keys(map).forEach((name) => {
    if (/^\d+$/.test(name)) return;
    const needle = words(name).trim();
    if (!needle) return;
    let at = haystack.indexOf(` ${needle} `);
    if (at < 0) at = haystack.indexOf(` ${needle}s `);
    if (at < 0) return;
    if (
      !best ||
      at < best.at ||
      (at === best.at && needle.length > best.length)
    ) {
      best = { at, length: needle.length, icon: map[name] };
    }
  });
  return best ? best.icon : null;
}

export function parseIconSetting(text) {
  const map = {};
  (text || "").split(/[,\n;]+/).forEach((pair) => {
    const split = pair.lastIndexOf(":");
    if (split < 1) return;
    const key = iconKey(pair.slice(0, split));
    const name = pair
      .slice(split + 1)
      .trim()
      .toLowerCase();
    if (key && ICONS[name]) map[key] = name;
  });
  return map;
}
