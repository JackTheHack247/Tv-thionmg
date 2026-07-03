function get_cookies() {
  const n = "TVHadmin";
  let ret;
  if (ret = localStorage.getItem(n)) {
    return JSON.parse(decodeURIComponent(ret));
  }
  try {
    var b = document.cookie.match('(^|;)\\s*' + n + '\\s*=\\s*([^;]+)');
    var c = b ? b.pop() : '';
    localStorage.setItem(n, c);
    return JSON.parse(decodeURIComponent(c));
  }
  catch {
    var empty = {"Tag_All": "All", "Rec_All": "All", "Now_All": "All", "Tim_All": "All", "selected_channels": [],
      "SORT": "1", "CSORT": "0", "TIMESPAN": "2", "EPGSTART": "0", "THEME": "0", "UUID": "None", "CLASHDET": "0"};
    return empty;
  }
}

var cookies = get_cookies();
var link = document.createElement('link');
link.rel = 'stylesheet';
link.type = 'text/css';
link.onload = ()=>document.body.style.display = 'block';
if (cookies.THEME == 1) link.href = 'style.dark.css';
else if (cookies.THEME == 2) link.href = 'style.blue.css';
else link.href = 'style.css';
document.head.appendChild(link);

window.addEventListener('load',function() {
  var mytop=document.getElementById("mobmenu");
  if (mytop) {
    mytop.addEventListener('click', function() {
      document.body.classList.toggle('menu-hidden');
    });
  }

  // Nav items -- labels & icons tuned to match the watchbro mockups.
  const navItems = [
    { title: "Whats On Now",  href: "now.html",         icon: "\uD83D\uDCFA" },
    { title: "TimeLine",      href: "timeline.html",    icon: "\uD83C\uDF08" },
    { title: "Channels",      href: "channels.html",    icon: "\uD83D\uDCE1" },
    { title: "Favourites",    href: "favourites.html",  icon: "\u2B50" },
    { title: "Timers",        href: "timers.html",      icon: "\u23F0" },
    { title: "Record",        href: "recordings.html",  icon: "\uD83D\uDCF7" },
    { title: "Series Links",  href: "links.html",       icon: "\uD83D\uDD17" },
    { title: "Status",        href: "status.html",      icon: "\uD83D\uDCCA" },
    { title: "Config",        href: "config.html",      icon: "\u2699\uFE0F" }
  ];

  const path = (window.location.pathname.split('/').pop() || 'now.html').toLowerCase();
  let menu = document.getElementsByClassName("nav_bar");
  if (menu.length) {
    for (let i = 0; i < navItems.length; i++) {
      const it = navItems[i];
      const isActive = (path === it.href.toLowerCase());
      const div = document.createElement("div");
      div.className = "navi";
      div.innerHTML =
        `<a class="${isActive ? 'active' : ''}" href="${it.href}">` +
          `<span class="nav-label">${it.title}</span>` +
          `<span class="nav-icon">${it.icon}</span>` +
        `</a>`;
      menu[0].appendChild(div);
    }
    const search = document.createElement("div");
    search.className = "navi search";
    search.innerHTML =
      "<form action='search.html' method='GET' name='search' onsubmit='return checkForm()'>" +
        "<input type='text' name='find' placeholder='Search...'>" +
        "<input type='submit' name='submit' value='Search'>" +
      "</form>";
    menu[0].appendChild(search);
  }
},false);

function checkForm() {
  var x = document.forms["search"]["find"].value;
  if (x == "") return false;
  return true;
}

function create_by_event(event, event_id, element) {
  event.preventDefault();
  const profile_uuid = cookies.UUID;
  fetch(`/api/dvr/entry/create_by_event?event_id=${event_id}&config_uuid=${profile_uuid}`).then(function(response) {
    if (response.ok) {
      const outer = element.parentNode;
      outer.removeChild(outer.childNodes[0]);
      const a = document.createElement("a");
      a.title = "Remove scheduled recording";
      a.href = "channels.html"
      a.onclick = event => {delete_new_event(event, event_id, outer)};
      const img = document.createElement("img");
      img.src = "images/rec.png";
      a.appendChild(img);
      outer.appendChild(a);
    }
  });
}

function create_by_series(event, event_id, element) {
  event.preventDefault();
  const profile_uuid = cookies.UUID;
  fetch(`/api/dvr/autorec/create_by_series?event_id=${event_id}&config_uuid=${profile_uuid}`).then(function(response) {
    if (response.ok) {
      const outer = element.parentNode;
      outer.removeChild(outer.childNodes[0]);
      outer.previousSibling.removeChild(outer.previousSibling.childNodes[0]);
      const a = document.createElement("a");
      a.title = "Remove series link";
      a.href = "channels.html"
      a.onclick = event => {delete_new_series(event, event_id, outer)};
      const img = document.createElement("img");
      img.src = "images/rec.png";
      a.appendChild(img);
      outer.appendChild(a);
    }
  });
}

function delete_by_event(event, title, uuid, element) {
  event.preventDefault();
  if (confirm(`Delete timer "${title}"?`)) {
    fetch(`/api/dvr/entry/cancel?uuid=${uuid}`).then(function(response) {
      if (response.ok) {
        let outer = element.parentNode;
        outer.removeChild(outer.childNodes[0]);
        let a = document.createElement("a");
        a.title = "Record";
        a.href = "channels.html"
        let img = document.createElement("img");
        img.src = "images/rec_button1.png";
        a.appendChild(img);
        outer.appendChild(a);
      }
    });
  }
}

function delete_by_series(event, title, uuid, element) {
  event.preventDefault();
  if (confirm(`Delete series link "${title}"?`)) {
    fetch(`/api/idnode/delete?uuid=${uuid}`).then(function(response) {
      if (response.ok) {
        var outer = element.parentNode;
        outer.removeChild(outer.childNodes[0]);
        var img = document.createElement("img");
        img.src = "images/rec_buttonS.png";
        outer.appendChild(img);
      }
    });
  }
}

async function delete_new_event(event, event_id, outer) {
  event.preventDefault();
  let entry = await get_timer_by_id(event_id);
  let uuid = entry.uuid;
  let title = htmlspecialchars(entry.disp_title);
  if (confirm(`Delete timer "${title}"?`)) {
    await fetch(`/api/dvr/entry/cancel?uuid=${uuid}`).then(function(response) {
      if (response.ok) {
        outer.removeChild(outer.childNodes[0]);
        const a = document.createElement("a");
        a.title = "Record";
        a.href = "channels.html"
        const img = document.createElement("img");
        img.src = "images/rec_button1.png";
        a.appendChild(img);
        outer.appendChild(a);
      }
    });
  }
}

async function delete_new_series(event, event_id, outer) {
  event.preventDefault();
  let entry = await get_timer_by_id(event_id);
  let autorec = entry.autorec;
  let title = htmlspecialchars(entry.autorec_caption);
  if (confirm(`Delete series link "${title}"?`)) {
    fetch(`/api/idnode/delete?uuid=${autorec}`).then(function(response) {
      if (response.ok) {
        outer.removeChild(outer.childNodes[0]);
        let a = document.createElement("a");
        a.title = "Record series";
        a.href = "channels.html"
        let img = document.createElement("img");
        img.src = "images/rec_buttonS.png";
        a.appendChild(img);
        outer.appendChild(a);
        a = document.createElement("a");
        a.title = "Record";
        img = document.createElement("img");
        img.src = "images/rec_button1.png";
        a.appendChild(img);
        outer.previousSibling.appendChild(a);
      }
    });
  }
}

async function get_timer_by_id(id) {
  let url = "/api/dvr/entry/grid_upcoming?limit=1";
  const filter = `[{"field":"broadcast","type":"numeric","value":"${id}","comparison":"eq"}]`;
  url += `&filter=${filter}`;
  const response = await fetch(url);
  const timers = await response.json();
  return timers.entries[0];
}

async function get_epg(channel, start, to) {
  var url = "/api/epg/events/grid?limit=9999";
  if (to > 0) {
    const filter = `[{"field":"stop","type":"numeric","value":"${start}","comparison":"gt"},{"field":"start","type":"numeric","value":"${to}","comparison":"lt"}]`;
    url += `&filter=${filter}`;
  }
  if (channel) {
    const prog = encodeURIComponent(channel);
    url += `&channel=${prog}`;
  }
  const response = await fetch(url);
  const epg = await response.json();
  return epg.entries;
}

async function get_epg_now(channel) {
  var url = "/api/epg/events/grid?mode=now&limit=9999";
  if (channel) {
    const prog = encodeURIComponent(channel);
    url += `&channel=${prog}`;
  }
  const response = await fetch(url);
  const epg = await response.json();
  return epg.entries;
}

async function search_epg(channel, needle) {
  const reg = encodeURIComponent(escapeRegExp(needle));
  const url = `/api/epg/events/grid?limit=9999&title=${reg}`;
  if (channel != "") {
    const prog = encodeURIComponent(channel);
    url += `&channel=${prog}`;
  }
  const response = await fetch(url);
  const epg = await response.json();
  return epg.entries;
}

async function get_timers() {
  const response = await fetch("/api/dvr/entry/grid_upcoming?sort=start");
  const timers = await response.json();
  return timers.entries;
}

async function get_profiles() {
  const response = await fetch("/api/dvr/config/grid");
  const profiles = await response.json();
  return profiles.entries;
}

async function get_channeltags() {
  const response = await fetch("/api/channeltag/list");
  const tags = await response.json();
  let ret = {"All":"All"};
  tags.entries.forEach(function(tag) {
    ret[tag.val] = tag.key;
  });
  return ret;
}

async function get_links() {
  const response = await fetch("/api/dvr/autorec/grid");
  const json = await response.json();
  const links = json.entries;
  links.sort(function(a, b) {
    return sort_title(a.title, b.title);
  });
  return links;
}

async function get_recordings(sort) {
  const response = await fetch("/api/dvr/entry/grid?limit=9999");
  const json = await response.json();
  const recordings = json.entries;
  switch(sort) {
    case "0":
      recordings.sort(function(a, b) {
	return (a.start - b.start);
      });
      break;
    case "1":
      recordings.sort(function(a, b) {
	return (b.start - a.start);
      });
      break;
    case "2":
      recordings.sort(function(a, b) {
	var ret = sort_title(a.disp_title, b.disp_title);
	if (ret == 0) return (a.start - b.start);
	return ret;
      });
  }
  return recordings;
}

async function get_channels(sort) {
  const response = await fetch("/api/channel/grid?limit=9999");
  const json = await response.json();
  const channels = json.entries;
  if (sort == 0) {
    channels.sort(strcasecmp);
  }
  else {
    channels.sort(function(a,b) {
      let ret = a.number - b.number;
      if (ret == 0) return strcasecmp(a,b); 
      else return ret;
    });
  }
  return channels;
}

function sort_title(x, y) {
  if (!x || !y) return 0;
  if (x.startsWith('New:')) {
    if (x[4] == ' ') x = x.substring(5);
    else x = x.substring(4);
  }
  if (y.startsWith('New:')) {
    if (y[4] == ' ') y = y.substring(5); 
    else y = y.substring(4); 
  }
  if (x.endsWith('...')) {
    x = x.substring(0, x.length - 3);
  }
  if (y.endsWith('...')) {
    y = y.substring(0, y.length - 3);
  }
  let n = Math.min(x.length, y.length);
  return strncmp(x, y, n);
}

function strcasecmp(a, b) {
  let s1 = (a.name + '').toLowerCase();
  let s2 = (b.name + '').toLowerCase();
  if (s1 > s2) return 1;
  else if (s1 === s2) return 0;
  return -1;
}

function strncmp(str1, str2, n) {
  str1 = str1.substring(0, n);
  str2 = str2.substring(0, n);
  return ( ( str1 == str2 ) ? 0 : (( str1 > str2 ) ? 1 : -1 ));
}

function intersect(tags, media) {
  for (var t in tags) {
    if (media[tags[t]]) return 1;
  }
  return 0;
}

// From https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
function escapeRegExp(string) {
  return string.replace(/[.*+\-?^${}()|[\]\\]/g, '\\$&'); // $& means the whole matched string
}

// https://stackoverflow.com/questions/1787322/what-is-the-htmlspecialchars-equivalent-in-javascript
function htmlspecialchars(string) {
  if (string === undefined) return "";
  return string.replace(/([&<>"']|\n)/g, function(m) { return specialchars[m]; });
};

// A collection of special characters and their entities.
var specialchars = {
  '&': '&amp;' ,
  '<': '&lt;' ,
  '>': '&gt;' ,
  '"': '&quot;' ,
  "'": '&apos;' ,
 '\n': ' '
};

/* =========================================================================
   TV-remote / keyboard navigation
   -------------------------------------------------------------------------
   Zone-based model:

     Menu zone (side nav)          Content zone (page)
     -------------------------     -----------------------------------
     Up / Down  = next nav item    Up / Down  = move up/down in content
     Right      = enter content    Right      = move right within row
     Left       = (stays)          Left       = back to menu (if open)
                                    - or move left within row if not at edge
     Enter/Space= open the page    Enter/Space= activate item

     M          = open / close the side menu (toggle)
     Esc        = close open dialog / snap back to menu
     Backspace  = browser Back (unless typing in a text field)
     ?          = toggle keyboard-shortcuts overlay
   ========================================================================= */
(function() {
  const FOCUS_CLASS = 'tv-focus';
  const MENU_SEL = '#navigation .navi a';
  const CONTENT_SEL = [
    '#banner a:not([hidden])',
    '#banner button',
    '#banner select',
    '#banner input:not([type=hidden]):not([hidden])',
    '#wrapper a',
    '#wrapper button',
    '#wrapper select',
    '#wrapper input:not([type=hidden])',
    '#wrapper .item',
    'dialog[open] a',
    'dialog[open] button',
    'dialog[open] input:not([type=hidden])',
    'dialog[open] select'
  ].join(', ');

  let currentZone = 'menu';  // 'menu' or 'content'
  let current = null;
  let refreshTimer = null;

  function menuVisible() { return !document.body.classList.contains('menu-hidden'); }

  function isVisible(el) {
    if (!el || !document.body.contains(el)) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
    return true;
  }

  function focusablesIn(zone) {
    const sel = zone === 'menu' ? MENU_SEL : CONTENT_SEL;
    return Array.from(document.querySelectorAll(sel)).filter(isVisible);
  }

  function ensureTabindex(list) {
    list.forEach(el => { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); });
  }

  function refreshFocusables() {
    ensureTabindex(focusablesIn('menu'));
    ensureTabindex(focusablesIn('content'));
    // If the current element vanished, re-pick something
    if (current && !document.body.contains(current)) current = null;
    if (!current) enterZone(currentZone);
  }

  function enterZone(zone) {
    currentZone = zone;
    // Try to keep the previously-focused element in this zone
    if (current && focusablesIn(zone).includes(current)) { setFocus(current); return; }
    const list = focusablesIn(zone);
    if (!list.length) {
      // Fall back to the other zone if this one has nothing focusable
      if (zone === 'content')     { enterZone('menu');    return; }
      if (zone === 'menu' && !menuVisible()) { enterZone('content'); return; }
      return;
    }
    // Prefer the active menu item, or the first content item
    if (zone === 'menu') {
      const active = list.find(el => el.classList.contains('active'));
      setFocus(active || list[0]);
    } else {
      setFocus(list[0]);
    }
  }

  function setFocus(el) {
    if (current) current.classList.remove(FOCUS_CLASS);
    current = el;
    if (!el) return;
    el.classList.add(FOCUS_CLASS);
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (_) {} }
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function centerOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  // Spatial closest-in-direction within a candidate list.
  function findClosestIn(list, dir, from) {
    if (!from) return list[0] || null;
    const c = centerOf(from);
    let best = null, bestScore = Infinity;
    for (const el of list) {
      if (el === from) continue;
      const p = centerOf(el);
      const dx = p.x - c.x, dy = p.y - c.y;
      if (dir === 'up'    && dy >= -3) continue;
      if (dir === 'down'  && dy <=  3) continue;
      if (dir === 'left'  && dx >= -3) continue;
      if (dir === 'right' && dx <=  3) continue;
      const primary   = (dir === 'up' || dir === 'down') ? Math.abs(dy) : Math.abs(dx);
      const secondary = (dir === 'up' || dir === 'down') ? Math.abs(dx) : Math.abs(dy);
      const score = primary + secondary * 4;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    return best;
  }

  // DOM-order next/prev within a list.
  function nextInList(list, from, delta) {
    if (!list.length) return null;
    const i = list.indexOf(from);
    if (i === -1) return list[0];
    const j = (i + delta + list.length) % list.length;
    return list[j];
  }

  function isTypingTarget(el) {
    if (!el) return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName === 'INPUT') {
      const t = (el.type || 'text').toLowerCase();
      return ['text','search','number','password','email','url','tel','date','time'].includes(t);
    }
    if (el.isContentEditable) return true;
    return false;
  }

  function activate(el) {
    if (!el) return;
    const clickable = ['A','BUTTON'].includes(el.tagName) ||
      (el.tagName === 'INPUT' && ['submit','button','checkbox','radio','reset'].includes((el.type||'').toLowerCase()));
    if (clickable) { el.click(); return; }
    if (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && isTypingTarget(el))) {
      try { el.focus(); } catch (_) {}
      return;
    }
    // Timeline .item uses a delegated click handler
    const inner = el.querySelector('a[onclick], button, input[type=submit]');
    if (inner) { inner.click(); return; }
    el.click();
  }

  function toggleMenu(forceOpen) {
    const wasHidden = document.body.classList.contains('menu-hidden');
    let open;
    if (forceOpen === true)      open = true;
    else if (forceOpen === false) open = false;
    else                          open = wasHidden;   // toggle
    document.body.classList.toggle('menu-hidden', !open);
    if (open) enterZone('menu');
    else      enterZone('content');
  }

  function handleKey(e) {
    // Don't hijack typing (allow Escape to escape a text field though)
    if (isTypingTarget(e.target) && !['Escape','Tab'].includes(e.key)) return;
    // Let a focused <select> use arrows natively to change its value.
    if (e.target && e.target.tagName === 'SELECT' &&
        ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
      return;
    }

    const dlg = document.querySelector('dialog[open]');

    switch (e.key) {
      case 'm': case 'M':
        e.preventDefault();
        toggleMenu();
        return;

      case 'Escape':
        if (dlg) { e.preventDefault(); dlg.close(); refreshFocusables(); return; }
        e.preventDefault();
        toggleMenu(true);
        return;

      case 'Backspace':
        if (isTypingTarget(e.target)) return;
        e.preventDefault();
        if (dlg) { dlg.close(); return; }
        history.back();
        return;

      case '?':
        e.preventDefault(); toggleHelp(); return;

      case 'Enter': case ' ':
        if (!current) return;
        if (isTypingTarget(current)) return;
        e.preventDefault();
        activate(current);
        return;
    }

    // Arrow keys -- zone-aware
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();

    // If dialog is open, arrow-navigate its buttons directly
    if (dlg) {
      const list = Array.from(dlg.querySelectorAll('a,button,input:not([type=hidden])')).filter(isVisible);
      let next;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft')  next = nextInList(list, current, -1);
      else                                               next = nextInList(list, current, +1);
      if (next) setFocus(next);
      return;
    }

    const list = focusablesIn(currentZone);
    if (!list.length) return;
    // Make sure current is inside this zone
    if (!list.includes(current)) { setFocus(list[0]); return; }

    switch (e.key) {
      case 'ArrowUp': {
        const n = findClosestIn(list, 'up', current) || nextInList(list, current, -1);
        if (n) setFocus(n);
        return;
      }
      case 'ArrowDown': {
        const n = findClosestIn(list, 'down', current) || nextInList(list, current, +1);
        if (n) setFocus(n);
        return;
      }
      case 'ArrowRight': {
        if (currentZone === 'menu') { enterZone('content'); return; }
        const n = findClosestIn(list, 'right', current);
        if (n) setFocus(n);
        return;
      }
      case 'ArrowLeft': {
        if (currentZone === 'content') {
          // If there is something to the left inside content, go there first,
          // otherwise pop back to the menu (opening it if it's closed).
          const inside = findClosestIn(list, 'left', current);
          if (inside) { setFocus(inside); return; }
          toggleMenu(true);   // ensure menu open + focus menu
          return;
        }
        return;
      }
    }
  }

  function toggleHelp() {
    let h = document.getElementById('tv-help');
    if (h) { h.remove(); return; }
    h = document.createElement('div');
    h.id = 'tv-help';
    h.innerHTML =
      '<h2>Keyboard / Remote</h2>' +
      '<ul>' +
        '<li><b>Up / Down</b> - Move between items</li>' +
        '<li><b>Right</b> - Enter page (from menu)</li>' +
        '<li><b>Left</b> - Back to menu (from page)</li>' +
        '<li><b>Enter / Space</b> - Select</li>' +
        '<li><b>M</b> - Open / close menu</li>' +
        '<li><b>Esc</b> - Close dialog / back to menu</li>' +
        '<li><b>Backspace</b> - Previous page</li>' +
        '<li><b>?</b> - Toggle this help</li>' +
      '</ul>' +
      '<div class="tv-help-hint">Press ? to close</div>';
    document.body.appendChild(h);
  }

  // Auto-detect an optional ambient background at images/bg.jpg. If present
  // it will show up blurred behind the panels; if not, the fallback gradient
  // handles it and nothing 404s in the console.
  (function autoBackground() {
    const probe = new Image();
    probe.onload = () => {
      document.body.style.setProperty('--bg-image', "url('images/bg.jpg')");
      document.body.classList.add('has-bg');
    };
    probe.src = 'images/bg.jpg';
  })();

  // Kick things off after include.js's own load handler has built the nav.
  window.addEventListener('load', function() {
    // Menu is open on load, focus first (or active) menu item.
    setTimeout(() => { enterZone('menu'); refreshFocusables(); }, 250);

    // Rebuild the focus list when pages mutate the DOM (rows loaded async).
    const observer = new MutationObserver(() => {
      if (refreshTimer) return;
      refreshTimer = setTimeout(() => { refreshTimer = null; refreshFocusables(); }, 150);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('keydown', handleKey, true);

    // Clicking moves the highlight AND updates the current zone
    document.addEventListener('click', function(e) {
      const menuTarget    = e.target.closest(MENU_SEL);
      const contentTarget = e.target.closest(CONTENT_SEL);
      if (menuTarget)    { currentZone = 'menu';    setFocus(menuTarget);    return; }
      if (contentTarget) { currentZone = 'content'; setFocus(contentTarget); return; }
    }, true);
  }, false);

  // Expose for debugging / other scripts.
  window.tvNav = { refresh: refreshFocusables, enterZone, setFocus, toggleMenu, toggleHelp };
})();
