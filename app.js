(function () {
  'use strict';
  var API_URL = 'https://redditsoccer.blog/api/schedule';
  var CACHE_KEY = 'tsd_cache_v1';
  var EXTERNAL_WATCH = 'https://fmsports.universaltokenforall.st/watch/watch.html';
  var SITE_ORIGIN = 'https://totalsporteks.digital';
  var SPORTS = [
    { key: 'all',    label: 'All Sports',  icon: '🏆' },
    { key: 'soccer', label: 'Soccer',      icon: '⚽' },
    { key: 'nfl',    label: 'NFL',         icon: '🏈' },
    { key: 'cfb',    label: 'NCAAF',       icon: '🏟️' },
    { key: 'nba',    label: 'NBA',         icon: '🏀' },
    { key: 'nhl',    label: 'NHL',         icon: '🏒' },
    { key: 'mlb',    label: 'MLB',         icon: '⚾' },
    { key: 'fight',  label: 'Fight',       icon: '🥊' },
    { key: 'motor',  label: 'F1 & Racing', icon: '🏎️' }
  ];
  var state = { events: [], days: [], selectedDay: null, sport: 'all', query: '', liveOnly: false, loaded: false, fetching: false };
  var $ = function(s, r) { return (r || document).querySelector(s); };
  var $$ = function(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function(c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function cleanUrl(u) { var s = String(u || '').trim(); if (!s) return ''; if (s.indexOf('//') === 0) return 'https:' + s; if (s.indexOf('http://') === 0) return 'https://' + s.slice(7); return s; }
  function initials(n) { var p = String(n || '').trim().split(/\s+/).filter(Boolean); return p.length ? p.slice(0, 2).map(function(x) { return x.charAt(0); }).join('').toUpperCase() : '?'; }

  function watchHref(id) {
    return EXTERNAL_WATCH + '?id=' + encodeURIComponent(id) + '&from=' + encodeURIComponent(SITE_ORIGIN);
  }

  var HOME_ARTICLE = '<h2>Totalsporteks.digital Guide — TotalSportek, TotalFootball, TotalNBA &amp; Live Sports Schedule</h2>' +
    '<p><strong>Totalsporteks.digital</strong> is a fast live sports schedule and matchday directory built for fans searching <strong>TotalSportek</strong>, <strong>TotalSporteks</strong>, <strong>TotalSportekz</strong>, <strong>TotalFootball</strong>, <strong>TotalNBA</strong>, <strong>TotalSportek NFL</strong>, <strong>TotalSportek NBA</strong>, <strong>Buffstreams</strong>, <strong>Crackstreams</strong>, <strong>Streameast</strong>, <strong>Subreddit Streams</strong>, <strong>RedditSoccer</strong>, <strong>SoccerStreams</strong>, <strong>RedditStreams</strong>, <strong>Methstreams</strong>, <strong>NFLStreams</strong>, <strong>NFLbite</strong>, <strong>NBAbite</strong>, <strong>BoxingStreams</strong>, <strong>UFCStreams</strong>, <strong>MMAStreams</strong> and <strong>Formula 1</strong> times.</p>' +
    '<p>Rather than jumping between cluttered comment threads and dead links, every live and upcoming fixture is collected into a clean daily board with league groupings, team badges, local start times and direct match pages. Every kick-off timestamp converts to your local device clock, so you never miss a Premier League, UEFA Champions League or NBA tip-off again.</p>' +
    '<h3>Why Totalsporteks.digital Works Better for Matchdays</h3>' +
    '<p>Sports fans need quick answers on busy matchdays: which games are live now, when does my team start locally, and where can I switch sources if one feed lags? Totalsporteks.digital focuses on five core features built around that workflow:</p>' +
    '<ol>' +
    '<li><strong>Matchday &amp; Live-First Sorting:</strong> Ongoing games surface at the top of the board with a green live indicator, followed by upcoming fixtures in chronological order.</li>' +
    '<li><strong>Dedicated Sport Tiles:</strong> One-click tiles for Soccer, NFL, NCAAF, NBA, NHL, MLB, Fight Sports and Formula 1 isolate any competition without reloading the page.</li>' +
    '<li><strong>Local Timezone Conversion:</strong> Early European kick-offs, afternoon domestic fixtures and late-night American or Asian matches display in your local clock automatically.</li>' +
    '<li><strong>60-Second Auto Refresh:</strong> The board pulls fresh backend data every minute in the background while preserving your chosen day, sport and search text.</li>' +
    '<li><strong>Multi-Source Watch Pages:</strong> Clicking Watch opens a dedicated page with alternate stream source tabs, match info, team snapshots, venue facts and related same-day fixtures.</li>' +
    '</ol>' +
    '<h3>TotalSportek, TotalSporteks &amp; TotalFootball</h3>' +
    '<p>Select the Soccer tile to filter fixtures across the Premier League, UEFA Champions League, Europa League, La Liga, Serie A, Bundesliga, Ligue 1, Eredivisie and MLS. Every soccer row displays both team badges, the competition name, local kick-off time and a direct Watch button. If you already know which club you want to follow, type its name into the search box to isolate its next match instantly.</p>' +
    '<h3>TotalNBA, TotalSportek NFL &amp; TotalSportek NBA</h3>' +
    '<p>Totalsporteks.digital is not limited to football. Fans looking for <strong>TotalNBA</strong>, <strong>TotalSportek NFL</strong>, <strong>TotalSportek NBA</strong>, <strong>NFLStreams</strong>, <strong>NFLbite</strong>, <strong>NBAbite</strong>, <strong>NBAbites</strong> and <strong>NFLbites</strong> can tap the NBA, NFL and NCAAF tiles for pro and college fixtures. Basketball followers can switch to the NBA tile for regular season, playoff and Finals matchups. Football fans can use the NFL and NCAAF tiles for pro and college schedules.</p>' +
    '<h3>BuffStreams, Crackstreams &amp; Streameast Schedule</h3>' +
    '<p>If you compare live sports directories, you have likely heard of <strong>Buffstreams</strong>, <strong>Crackstreams</strong>, <strong>Streameast</strong>, <strong>Methstreams</strong> and <strong>TotalSportek</strong>. Totalsporteks.digital adopts a clean daily board focused on local-time conversion and Cloudflare edge caching, with fewer distracting redirects and structured match pages.</p>' +
    '<h3>BoxingStreams, BoxLive, UFCStreams &amp; MMAStreams</h3>' +
    '<p>Combat sports fans can open the Fight tile for <strong>BoxingStreams</strong>, <strong>BoxLive</strong>, <strong>UFCStreams</strong> and <strong>MMAStreams</strong> cards. Fight cards often run late, so check local start time and alternate source tabs before the main event.</p>' +
    '<h3>Formula 1 &amp; Motorsport Coverage</h3>' +
    '<p>Motorsport sessions can begin early depending on timezone; compare practice, qualifying and race times on the daily board. Select the F1 &amp; Racing tile to filter Formula 1, MotoGP, NASCAR and IndyCar fixtures.</p>' +
    '<h3>What Every Watch Page Includes</h3>' +
    '<p>Clicking Watch on any match row opens a dedicated match page containing:</p>' +
    '<p><strong>Stream Source Tabs:</strong> Switch between primary and backup player sources if one feed buffers or is offline.</p>' +
    '<p><strong>Game Info Grid:</strong> Local kick-off time, league, event ID, live status, available source count and venue name.</p>' +
    '<p><strong>Team Snapshot Cards:</strong> Away and home badges along with season records and recent form when supplied by the feed.</p>' +
    '<p><strong>Stadium &amp; Broadcast Panel:</strong> Stadium name, roof type, surface details and listed broadcast/source labels.</p>' +
    '<p><strong>Stat Leaders &amp; Related Matches:</strong> Player leaders appear when supplied by the schedule feed, plus a quick list of other matches happening on the same day.</p>' +
    '<h3>How to Use Totalsporteks.digital Step by Step</h3>' +
    '<ol>' +
    '<li><strong>Select a Day:</strong> Use the Day dropdown to switch between Today, Tomorrow and other available dates in the feed.</li>' +
    '<li><strong>Pick a Sport:</strong> Click Soccer, NFL, NCAAF, NBA, NHL, MLB, Fight or F1 to filter the board.</li>' +
    '<li><strong>Search a Team:</strong> Type a club, country or league into the search box to filter live as you type.</li>' +
    '<li><strong>Toggle Live Only:</strong> Flip the Live only switch to show only games currently in progress.</li>' +
    '<li><strong>Open the Player:</strong> Press the green Watch button on any fixture to load the match page and select a working source.</li>' +
    '</ol>' +
    '<h3>Troubleshooting &amp; Mobile Viewing Tips</h3>' +
    '<p><strong>Blank player before kick-off:</strong> Stream sources normally activate close to start time. Check the status badge and press Reload player once live.</p>' +
    '<p><strong>Buffering or lag:</strong> Switch to another source tab, reload the player, or open the stream in a new tab.</p>' +
    '<p><strong>First-visit loading:</strong> Totalsporteks.digital caches schedule responses at the Cloudflare edge and in browser local storage so returning visits load almost instantly.</p>' +
    '<p><strong>Mobile viewing:</strong> Rotate your phone to landscape while watching a match. Sidebar ads hide automatically on smaller screens for full-width viewing.</p>' +
    '<h3>Frequently Asked Questions</h3>' +
    '<p><strong>What is Totalsporteks.digital?</strong><br>Totalsporteks.digital is an independent live sports schedule and match page directory built for TotalSportek, TotalSporteks, TotalSportekz, TotalFootball, TotalNBA, TotalSportek NFL, TotalSportek NBA, Buffstreams, Crackstreams, Streameast, Subreddit Streams, RedditSoccer, SoccerStreams, RedditStreams, Methstreams, NFLStreams, NFLbite, NBAbite, BoxingStreams, UFCStreams, MMAStreams and Formula 1 searches.</p>' +
    '<p><strong>Does the schedule update automatically?</strong><br>Yes. The board pulls fresh backend data every 60 seconds and automatically lists available dates in the Day selector.</p>' +
    '<p><strong>Do I need an account?</strong><br>No registration or login is required to browse the schedule or open match pages.</p>' +
    '<p><strong>Why does a watch page say no source available?</strong><br>Some events appear on the schedule before stream sources are published. Check closer to kick-off or reload the page.</p>' +
    '<h3>Popular Searches &amp; Quick Links</h3>' +
    '<div class="brand-grid">' +
    '<a class="brand-card" href="?sport=soccer"><strong>TotalFootball</strong><span>EPL, UCL, La Liga, Serie A, Bundesliga, MLS.</span></a>' +
    '<a class="brand-card" href="?sport=nfl"><strong>TotalSportek NFL</strong><span>Pro football schedule and live board.</span></a>' +
    '<a class="brand-card" href="?sport=nba"><strong>TotalNBA</strong><span>Basketball schedule and live games.</span></a>' +
    '<a class="brand-card" href="?sport=fight"><strong>UFCStreams</strong><span>UFC, MMA and boxing fight cards.</span></a>' +
    '<a class="brand-card" href="?sport=motor"><strong>Formula 1</strong><span>F1, MotoGP, NASCAR, IndyCar.</span></a>' +
    '<a class="brand-card" href="?sport=all"><strong>TotalSportek</strong><span>Full schedule board.</span></a>' +
    '</div>';

  function renderHomeArticle() {
    var box = document.getElementById('homeStaticArticle');
    if (box) box.innerHTML = HOME_ARTICLE;
  }

  function normaliseApi(payload) {
    var groups = [];
    if (Array.isArray(payload && payload.groups)) groups = payload.groups;
    else if (Array.isArray(payload && payload.events)) groups = [{ events: payload.events }];
    else if (Array.isArray(payload)) groups = [{ events: payload }];
    var out = [], seen = {};
    groups.forEach(function(group, gi) {
      var events = Array.isArray(group && group.events) ? group.events : [];
      events.forEach(function(e, ei) {
        var id = String((e && (e.id || e.eventId)) || ('event-' + gi + '-' + ei));
        if (seen[id]) return; seen[id] = true;
        var away = (e && (e.away || e.awayTeam || e.teamOne)) || '';
        var home = (e && (e.home || e.homeTeam || e.teamTwo)) || '';
        var title = (e && (e.title || e.name)) || [away, home].filter(Boolean).join(' at ') || 'Live Event';
        var startsAt = (e && (e.startsAt || e.startTime || e.dateTime || e.date)) || '';
        var startMs = startsAt ? Date.parse(startsAt) : 0;
        var sources = Array.isArray(e && e.sources) ? e.sources.map(function(s) { return { name: (s && s.name) || 'Stream', url: cleanUrl(s && s.url), isPrimary: !!(s && s.isPrimary) }; }) : [];
        out.push({ raw: e || {}, id: id, away: away, home: home, title: title, startsAt: startsAt, startMs: isNaN(startMs) ? 0 : startMs, startDate: (!isNaN(startMs) && startMs) ? new Date(startMs) : null, status: String((e && e.status) || ''), league: (e && e.league) || (group && (group.league || group.label)) || (e && e.category) || (group && group.category) || 'Sports', category: (e && e.category) || (group && group.category) || '', leagueIcon: cleanUrl((e && e.leagueIcon) || (group && group.leagueIcon) || ''), awayBadge: cleanUrl((e && (e.awayBadge || e.teamOneLogo)) || ''), homeBadge: cleanUrl((e && (e.homeBadge || e.teamTwoLogo)) || ''), embedBase: cleanUrl((e && e.embedBase) || ''), sources: sources, viewers: Number((e && e.viewers) || 0), order: gi * 10000 + ei });
      });
    });
    return out;
  }

  function sportOf(e) {
    var s = ((e.category || '') + ' ' + (e.league || '') + ' ' + (e.title || '')).toLowerCase();
    if (/\bnfl\b/.test(s)) return 'nfl';
    if (/(college football|ncaaf|\bcfb\b)/.test(s)) return 'cfb';
    if (/(\bnba\b|wnba|basketball|ncaab)/.test(s)) return 'nba';
    if (/(\bnhl\b|hockey)/.test(s)) return 'nhl';
    if (/(\bmlb\b|baseball|world series)/.test(s)) return 'mlb';
    if (/(ufc|mma|boxing|fight|combat)/.test(s)) return 'fight';
    if (/(formula|f1|motogp|nascar|indycar|racing|grand prix)/.test(s)) return 'motor';
    if (/(soccer|football|uefa|fifa|premier league|la liga|serie a|bundesliga|ligue 1|mls|champions league|europa|conference league|copa|eredivisie)/.test(s)) return 'soccer';
    return 'other';
  }

  function isLiveEvent(e) {
    var st = String(e.status || '').toLowerCase();
    if (/(postponed|cancel|susp)/.test(st)) return false;
    if (/(live|in[ -]?progress|halftime|half-time|1st|2nd|3rd|4th|q[1-4]|ot)/.test(st)) return true;
    if (/(final|ended|full[ -]?time|ft\b)/.test(st)) return false;
    if (!e.startMs) return false;
    var now = Date.now();
    return now >= e.startMs - 300000 && now <= e.startMs + 10800000;
  }

  function statusOf(e) {
    var st = String(e.status || '').toLowerCase();
    if (/postponed/.test(st)) return { cls: '', text: 'Postponed', isLive: false };
    if (/cancel/.test(st)) return { cls: '', text: 'Cancelled', isLive: false };
    if (isLiveEvent(e)) return { cls: 'live', text: 'Live', isLive: true };
    if (/(final|ended|full[ -]?time)/.test(st)) return { cls: 'final', text: 'Final', isLive: false };
    if (!e.startMs) return { cls: '', text: 'Scheduled', isLive: false };
    var now = Date.now(), diff = e.startMs - now;
    if (diff <= 0 && now <= e.startMs + 10800000) return { cls: 'live', text: 'Live', isLive: true };
    if (diff <= 0) return { cls: 'final', text: 'Ended', isLive: false };
    if (diff < 3600000) return { cls: 'soon', text: 'In ' + Math.max(1, Math.round(diff / 60000)) + 'm', isLive: false };
    if (diff < 86400000) return { cls: '', text: 'In ' + Math.round(diff / 3600000) + 'h', isLive: false };
    return { cls: '', text: 'Scheduled', isLive: false };
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function dayKeyOf(e) { return e.startDate ? e.startDate.getFullYear() + '-' + pad(e.startDate.getMonth() + 1) + '-' + pad(e.startDate.getDate()) : ''; }
  function dayKeyFromDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayLabel(k) {
    if (!k) return 'TBD';
    var today = dayKeyFromDate(new Date()), y = new Date(), t = new Date();
    y.setDate(y.getDate() - 1); t.setDate(t.getDate() + 1);
    if (k === today) return 'Today';
    if (k === dayKeyFromDate(y)) return 'Yesterday';
    if (k === dayKeyFromDate(t)) return 'Tomorrow';
    var d = new Date(k + 'T12:00:00');
    return isNaN(d.getTime()) ? k : d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }
  function formatTime(e) { return e.startDate ? e.startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD'; }

  function badgeHtml(name, url) { return url ? '<span class="team-badge"><img src="' + esc(url) + '" alt="" loading="lazy"></span>' : '<span class="team-badge"><span class="badge-fallback">' + esc(initials(name)) + '</span></span>'; }

  function gameRowHtml(e) {
    var st = statusOf(e), href = watchHref(e.id), away = e.away || 'Away Team', home = e.home || 'Home Team';
    return '<article class="game-row' + (st.isLive ? ' is-live' : '') + '"><div class="game-time"><strong>' + esc(formatTime(e)) + '</strong><span>' + esc(dayLabel(dayKeyOf(e))) + '</span></div><div class="game-teams"><span class="team">' + badgeHtml(away, e.awayBadge) + '<span class="team-name">' + esc(away) + '</span></span><span class="at-sign">@</span><span class="team">' + badgeHtml(home, e.homeBadge) + '<span class="team-name">' + esc(home) + '</span></span></div><div class="game-side"><span class="status-badge ' + st.cls + '">' + esc(st.text) + '</span><a class="watch-btn" href="' + esc(href) + '" target="_blank" rel="noopener">Watch</a></div></article>';
  }

  function eventMatchesSport(e, s) { if (s === 'all') return true; if (s === 'live') return isLiveEvent(e); return sportOf(e) === s; }
  function eventMatchesQuery(e, q) { if (!q) return true; return [e.title, e.away, e.home, e.league, e.category].join(' ').toLowerCase().indexOf(q) !== -1; }
  function dayEvents() { return state.events.filter(function(e) { return dayKeyOf(e) === state.selectedDay; }); }
  function selectedEvents() { var q = state.query.trim().toLowerCase(); return dayEvents().filter(function(e) { return eventMatchesSport(e, state.sport) && (!state.liveOnly || isLiveEvent(e)) && eventMatchesQuery(e, q); }); }

  function ensureSelectedDay() {
    var days = [];
    state.events.forEach(function(e) { var d = dayKeyOf(e); if (d && days.indexOf(d) === -1) days.push(d); });
    days.sort();
    var today = dayKeyFromDate(new Date());
    if (!state.selectedDay || days.indexOf(state.selectedDay) === -1) state.selectedDay = days.indexOf(today) !== -1 ? today : (days[0] || today);
    state.days = days.indexOf(today) === -1 ? days.concat(today).sort() : days.slice();
  }
  function renderDays() { var s = $('#daySelect'); if (!s) return; var days = (state.days && state.days.length) ? state.days : [dayKeyFromDate(new Date())]; s.innerHTML = days.map(function(d) { return '<option value="' + esc(d) + '"' + (d === state.selectedDay ? ' selected' : '') + '>' + esc(dayLabel(d)) + '</option>'; }).join(''); }
  function renderTiles() {
    var box = $('#sportGrid'); if (!box) return;
    var list = dayEvents();
    box.innerHTML = SPORTS.map(function(sp) {
      var count = list.filter(function(e) { return eventMatchesSport(e, sp.key); }).length;
      var live = list.filter(function(e) { return eventMatchesSport(e, sp.key) && isLiveEvent(e); }).length;
      return '<button type="button" class="sport-tile' + (state.sport === sp.key ? ' is-active' : '') + '" data-sport="' + esc(sp.key) + '"><span class="tile-icon">' + esc(sp.icon) + '</span><span class="tile-copy"><b>' + esc(sp.label) + '</b><small>' + count + ' game' + (count === 1 ? '' : 's') + (live ? ' · ' + live + ' live' : '') + '</small></span></button>';
    }).join('');
  }
  function renderBoard() {
    var box = $('#scheduleList'), countEl = $('#resultCount'); if (!box) return;
    var list = selectedEvents();
    if (countEl) countEl.textContent = list.length ? list.length + ' event' + (list.length === 1 ? '' : 's') + ' on ' + dayLabel(state.selectedDay) : 'No events match these filters';
    if (!list.length) { box.innerHTML = '<div class="empty-state"><strong>No matches found</strong>Try another day, clear the search or choose a different sport.</div>'; return; }
    var groups = [], map = {};
    list.forEach(function(e) { var k = e.league || 'Sports'; if (!map[k]) { map[k] = { league: k, icon: e.leagueIcon || '', events: [] }; groups.push(map[k]); } map[k].events.push(e); });
    groups.sort(function(a, b) { var al = a.events.some(isLiveEvent) ? 1 : 0, bl = b.events.some(isLiveEvent) ? 1 : 0; if (al !== bl) return bl - al; return Math.min.apply(null, a.events.map(function(e) { return e.startMs || 0; })) - Math.min.apply(null, b.events.map(function(e) { return e.startMs || 0; })); });
    box.innerHTML = groups.map(function(g) {
      var events = g.events.slice().sort(function(a, b) { return (isLiveEvent(a) ? 0 : 1) - (isLiveEvent(b) ? 0 : 1) || ((a.startMs || 0) - (b.startMs || 0)); });
      var liveCount = events.filter(isLiveEvent).length;
      return '<section class="league-block"><header class="league-head">' + (g.icon ? '<img src="' + esc(g.icon) + '" alt="" loading="lazy">' : '') + '<h3>' + esc(g.league) + '</h3><span class="league-count">' + events.length + ' event' + (events.length === 1 ? '' : 's') + (liveCount ? ' · ' + liveCount + ' live' : '') + '</span></header>' + events.map(gameRowHtml).join('') + '</section>';
    }).join('');
  }
  function updateHeader() {
    var pill = $('#livePill'), list = dayEvents(), live = list.filter(isLiveEvent).length;
    if (pill) pill.textContent = live ? live + ' Live' : list.length + ' Matches';
    var hg = $('#heroGames'), hl = $('#heroLive'), hs = $('#heroSports');
    if (hg) hg.textContent = String(list.length); if (hl) hl.textContent = String(live);
    if (hs) { var sp = {}; list.forEach(function(e) { sp[sportOf(e)] = true; }); hs.textContent = String(Object.keys(sp).length || 0); }
  }
  function renderAll() {
    if (!$('#scheduleList')) return;
    ensureSelectedDay(); renderDays(); renderTiles(); renderBoard(); updateHeader();
    $$('.nav-link[data-nav-sport]').forEach(function(l) { var k = l.getAttribute('data-nav-sport'); l.classList.toggle('is-active', (k === state.sport && !state.liveOnly) || (k === 'live' && state.liveOnly)); });
  }

  function readCache() { try { var raw = localStorage.getItem(CACHE_KEY); if (!raw) return null; var p = JSON.parse(raw); return p && p.data ? p : null; } catch (e) { return null; } }
  function writeCache(payload) { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: payload })); } catch (e) {} }
  function fetchSchedule() { return fetch(API_URL + '?t=' + Date.now(), { cache: 'no-store' }).then(function(res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); }); }

  function loadHome(force) {
    var box = $('#scheduleList'); if (!box || state.fetching) return;
    if (!state.loaded) { var c = readCache(); if (c && c.data) { state.events = normaliseApi(c.data); state.loaded = true; renderAll(); } }
    state.fetching = true;
    fetchSchedule().then(function(payload) { writeCache(payload); state.events = normaliseApi(payload); state.loaded = true; renderAll(); }).catch(function(err) { if (!state.loaded) box.innerHTML = '<div class="empty-state"><strong>Could not load the schedule</strong>The schedule API is slow or not responding right now. Please press Refresh in a moment.</div>'; }).then(function() { state.fetching = false; });
  }

  function bindHomeEvents() {
    var search = $('#searchInput'), day = $('#daySelect'), live = $('#liveToggle'), refresh = $('#refreshBtn'), sports = $('#sportGrid');
    if (search) search.addEventListener('input', function(e) { state.query = e.target.value || ''; renderBoard(); });
    if (day) day.addEventListener('change', function(e) { state.selectedDay = e.target.value; renderTiles(); renderBoard(); updateHeader(); });
    if (live) live.addEventListener('change', function(e) { state.liveOnly = !!e.target.checked; renderTiles(); renderBoard(); updateHeader(); });
    if (sports) sports.addEventListener('click', function(e) { var t = e.target.closest('[data-sport]'); if (!t) return; state.sport = t.getAttribute('data-sport'); renderTiles(); renderBoard(); updateHeader(); });
    if (refresh) refresh.addEventListener('click', function() { refresh.classList.add('is-loading'); loadHome(true).then(function() { refresh.classList.remove('is-loading'); }); });
  }

  function readInitialFilters() {
    var p = new URLSearchParams(window.location.search), sport = p.get('sport') || p.get('filter') || 'all';
    var q = (p.get('q') || '').trim();
    var live = p.get('live'), lowQ = q.toLowerCase();
    if (lowQ) {
      if (lowQ.indexOf('soccer') !== -1 || lowQ.indexOf('football') !== -1 || lowQ.indexOf('epl') !== -1 || lowQ.indexOf('totalfootball') !== -1) { state.sport = 'soccer'; q = ''; }
      else if (lowQ.indexOf('nfl') !== -1 || lowQ.indexOf('totalsporteknfl') !== -1) { state.sport = 'nfl'; q = ''; }
      else if (lowQ.indexOf('nba') !== -1 || lowQ.indexOf('totalnba') !== -1 || lowQ.indexOf('totalsprteknba') !== -1) { state.sport = 'nba'; q = ''; }
      else if (lowQ.indexOf('ufc') !== -1 || lowQ.indexOf('mma') !== -1 || lowQ.indexOf('box') !== -1) { state.sport = 'fight'; q = ''; }
      else if (lowQ.indexOf('formula') !== -1 || lowQ.indexOf('f1') !== -1) { state.sport = 'motor'; q = ''; }
      else if (lowQ.indexOf('live') !== -1) { state.liveOnly = true; state.sport = 'all'; q = ''; }
      else if (lowQ.indexOf('totalsportek') !== -1 || lowQ.indexOf('totalsporteks') !== -1 || lowQ.indexOf('totalsportekz') !== -1 || lowQ.indexOf('reddit') !== -1 || lowQ.indexOf('streameast') !== -1 || lowQ.indexOf('methstreams') !== -1 || lowQ.indexOf('crackstreams') !== -1 || lowQ.indexOf('buffstreams') !== -1) { state.sport = 'all'; q = ''; }
    }
    if (sport === 'live') { state.liveOnly = true; state.sport = 'all'; }
    else if (!q && SPORTS.some(function(s) { return s.key === sport; })) state.sport = sport;
    if (live === '1') state.liveOnly = true;
    state.query = q;
    var si = $('#searchInput'), lt = $('#liveToggle');
    if (si) si.value = q; if (lt) lt.checked = state.liveOnly;
  }

  function initHomePage() { if (!$('#scheduleList')) return; renderHomeArticle(); readInitialFilters(); bindHomeEvents(); loadHome(false); setInterval(function() { loadHome(false); }, 60000); }

  function initCommon() {
    var y = $('#year'); if (y) y.textContent = String(new Date().getFullYear());
  }

  function boot() { initCommon(); initHomePage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();