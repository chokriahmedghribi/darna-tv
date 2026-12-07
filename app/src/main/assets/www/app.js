/* دارنا — منطق الواجهة */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var D = window.DATA;

  /* ───────── التخزين والإعدادات ───────── */
  function load(k, def) { try { var v = localStorage.getItem('darna.' + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem('darna.' + k, JSON.stringify(v)); } catch (e) { } }
  var DEF = {
    city: 'tunis', method: 'tunisia', asr: 1, h24: true, preAlert: 10, sound: true, iqama: 10,
    hijriAdj: 0, autoAmbient: 60, idleMin: 20, scene: 'auto', bright: 100, nightBright: 45,
    offsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }
  };
  var S = Object.assign({}, DEF, load('settings', {}));
  S.offsets = Object.assign({}, DEF.offsets, S.offsets || {});
  function saveS() { save('settings', S); }

  /* ───────── جسر أندرويد (أو بديل للمعاينة في المتصفح) ───────── */
  var A = window.Android;
  var isTV = !!A;
  var MOCK_APPS = [
    { pkg: 'yt', label: 'YouTube', bg: '#E62117' },
    { pkg: 'nf', label: 'Netflix', bg: '#141414', fg: '#E50914' },
    { pkg: 'sh', label: 'شاهد', bg: '#17A36E' },
    { pkg: 'pv', label: 'Prime Video', bg: '#0F79D0' },
    { pkg: 'jz', label: 'الجزيرة', bg: '#B8862B' },
    { pkg: 'wt', label: 'الوطنية', bg: '#C8102E' },
    { pkg: 'sp', label: 'Spotify', bg: '#1DB954', fg: '#000' },
    { pkg: 'kd', label: 'YouTube Kids', bg: '#FF4E45' }
  ];
  var PRIORITY = ['com.google.android.youtube.tv', 'com.netflix.ninja', 'net.mbc.shahidTV', 'net.mbc.shahid', 'com.amazon.amazonvideo.livingroom',
    'com.disney.disneyplus', 'com.google.android.youtube.tvkids', 'com.spotify.tv.android', 'com.google.android.youtube.tvmusic'];

  /* ───────── تحجيم المسرح 1920×1080 ───────── */
  function fit() {
    var s = Math.min(innerWidth / 1920, innerHeight / 1080);
    var st = $('stage');
    st.style.transform = 'scale(' + s + ') translate(-50%, -50%)';
  }
  addEventListener('resize', fit); fit();

  /* ───────── أدوات الوقت ───────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hm(d) {
    var h = d.getHours(), m = d.getMinutes();
    if (S.h24) return pad(h) + ':' + pad(m);
    var h12 = h % 12 || 12; return h12 + ':' + pad(m);
  }
  function ampm(d) { return S.h24 ? '' : (d.getHours() < 12 ? 'ص' : 'م'); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function city() { return D.cities.find(function (c) { return c.id === S.city; }) || D.cities[0]; }
  function method() { return D.methods.find(function (m) { return m.id === S.method; }) || D.methods[0]; }
  function hijri(d) { return PrayerCalc.hijri(d, S.hijriAdj); }
  function hijriStr(h) { return h.d + ' ' + D.hijriMonths[h.m - 1] + ' ' + h.y + 'هـ'; }
  function plural(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : (n >= 3 && n <= 10) ? n + ' ' + few : n + ' ' + many; }

  /* ───────── مواقيت الصلاة ───────── */
  var times = null, timesTomorrow = null, timesDay = '';
  function calcFor(d) {
    var c = city(), m = method();
    return PrayerCalc.compute(d, { lat: c.lat, lng: c.lng, fajr: m.fajr, isha: m.isha, ishaMin: m.ishaMin, asrFactor: S.asr, offsets: S.offsets });
  }
  function ensureTimes(now) {
    var key = now.toDateString() + S.city + S.method + S.asr + JSON.stringify(S.offsets);
    if (key === timesDay) return;
    timesDay = key; times = calcFor(now); timesTomorrow = calcFor(addDays(now, 1));
    renderPrayerList(now);
    dailyChips(now);
  }
  function nextPrayer(now) {
    var order = D.prayers;
    for (var i = 0; i < order.length; i++) {
      var t = times[order[i].id];
      if (t > now) {
        var prev = i > 0 ? times[order[i - 1].id] : new Date(calcFor(addDays(now, -1)).isha);
        return { p: order[i], t: t, prev: prev, idx: i };
      }
    }
    return { p: order[0], t: timesTomorrow.fajr, prev: times.isha, idx: 0, tomorrow: true };
  }
  function prayerName(p, now) {
    if (p.id === 'dhuhr' && now.getDay() === 5) return 'الجمعة';
    return p.name;
  }

  var ICONS = {
    sun: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="9" fill="#FFC84A"/><g stroke="#FFC84A" stroke-width="3" stroke-linecap="round"><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M10.6 37.4l4.2-4.2M33.2 14.8l4.2-4.2"/></g></svg>',
    moon: '<svg viewBox="0 0 48 48"><path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6Z" fill="#FBEFC8"/></svg>',
    partly: '<svg viewBox="0 0 48 48"><circle cx="18" cy="18" r="8" fill="#FFC84A"/><g stroke="#FFC84A" stroke-width="2.6" stroke-linecap="round"><path d="M18 4v4M4 18h4M8 8l3 3M28 8l-3 3"/></g><path d="M16 40h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13Z" fill="#E6EEF8"/></svg>',
    cloud: '<svg viewBox="0 0 48 48"><path d="M13 38h24a9 9 0 0 0 0-18 12 12 0 0 0-23 3 7.5 7.5 0 0 0-1 15Z" fill="#CBD7E6"/></svg>',
    rain: '<svg viewBox="0 0 48 48"><path d="M13 30h24a9 9 0 0 0 0-18 12 12 0 0 0-23 3 7.5 7.5 0 0 0-1 15Z" fill="#B7C6DA"/><g stroke="#6FB2FF" stroke-width="3" stroke-linecap="round"><path d="M16 35l-2 6M25 35l-2 6M34 35l-2 6"/></g></svg>',
    storm: '<svg viewBox="0 0 48 48"><path d="M13 30h24a9 9 0 0 0 0-18 12 12 0 0 0-23 3 7.5 7.5 0 0 0-1 15Z" fill="#9AA9BE"/><path d="M25 30l-6 9h6l-3 7 9-11h-6l3-5Z" fill="#FFC84A"/></svg>',
    fog: '<svg viewBox="0 0 48 48"><g stroke="#CBD7E6" stroke-width="3.5" stroke-linecap="round"><path d="M8 18h32M5 26h38M10 34h28"/></g></svg>',
    snow: '<svg viewBox="0 0 48 48"><path d="M13 30h24a9 9 0 0 0 0-18 12 12 0 0 0-23 3 7.5 7.5 0 0 0-1 15Z" fill="#DDE6F2"/><g fill="#fff"><circle cx="16" cy="38" r="2.5"/><circle cx="25" cy="41" r="2.5"/><circle cx="34" cy="38" r="2.5"/></g></svg>',
    sunrise: '<svg viewBox="0 0 48 48"><path d="M12 32a12 12 0 0 1 24 0Z" fill="#FFB25C"/><g stroke="#FFB25C" stroke-width="3" stroke-linecap="round"><path d="M24 10v6M10 18l4 4M38 18l-4 4M6 38h36"/></g></svg>',
    sunset: '<svg viewBox="0 0 48 48"><path d="M12 32a12 12 0 0 1 24 0Z" fill="#FF8A5C"/><g stroke="#FF8A5C" stroke-width="3" stroke-linecap="round"><path d="M6 38h36M14 43h20"/></g></svg>'
  };
  var PRAYER_ICON = { fajr: 'sunrise', sunrise: 'sunrise', dhuhr: 'sun', asr: 'sun', maghrib: 'sunset', isha: 'moon' };

  function renderPrayerList(now) {
    $('plist').innerHTML = D.prayers.map(function (p) {
      return '<div class="pi" data-p="' + p.id + '"><div class="n">' + prayerName(p, now) + '</div><div class="t">' + hm(times[p.id]) + '</div></div>';
    }).join('');
  }

  function updatePrayer(now) {
    var np = nextPrayer(now);
    var name = prayerName(np.p, now);
    var ram = hijri(now).m === 9;
    var label = 'الصلاة القادمة';
    if (np.p.id === 'sunrise') label = 'الحدث القادم';
    if (ram && np.p.id === 'maghrib') { label = 'موعد الإفطار'; name = 'المغرب'; }
    $('pcLabel').textContent = label;
    $('nextName').textContent = name;
    $('nextTime').textContent = hm(np.t);
    var diff = Math.max(0, np.t - now), h = Math.floor(diff / 3600000), m = Math.floor(diff % 3600000 / 60000), s = Math.floor(diff % 60000 / 1000);
    $('nextCount').textContent = h > 0 ? 'بعد ' + h + ' س و' + m + ' د' : 'بعد ' + pad(m) + ':' + pad(s);
    var frac = Math.min(1, Math.max(0, (now - np.prev) / (np.t - np.prev)));
    $('ringFg').style.strokeDashoffset = (326.7 * (1 - frac)).toFixed(1);
    var ic = ICONS[PRAYER_ICON[np.p.id]];
    if ($('ringIcon').dataset.k !== np.p.id) { $('ringIcon').innerHTML = ic; $('ringIcon').dataset.k = np.p.id; }
    Array.prototype.forEach.call($('plist').children, function (el) {
      var t = times[el.dataset.p];
      el.className = 'pi' + (el.dataset.p === np.p.id && !np.tomorrow ? ' next' : (t <= now && !np.tomorrow ? ' past' : '')) + (np.tomorrow && el.dataset.p === 'fajr' ? ' next' : '');
    });
    $('ambNext').textContent = name + ' ' + hm(np.t);
    return np;
  }

  /* ───────── الشارات اليومية: الجمعة، رمضان، المناسبات ───────── */
  function dailyChips(now) {
    var out = [], h = hijri(now);
    document.body.classList.toggle('ramadan', h.m === 9);
    if (h.m === 9) {
      out.push('<div class="chip">🏮 رمضان · اليوم ' + h.d + '</div>');
      var imsak = new Date(times.fajr.getTime() - 10 * 60000);
      out.push('<div class="chip blue">الإمساك ' + hm(imsak) + ' · الإفطار ' + hm(times.maghrib) + '</div>');
    }
    if (now.getDay() === 5) out.push('<div class="chip blue">🕌 جمعة مباركة · لا تنسَ سورة الكهف</div>');
    for (var i = 0; i <= 30; i++) {
      var hh = hijri(addDays(now, i));
      var ev = D.events.find(function (e) { return e.m === hh.m && e.d === hh.d; });
      if (ev && !(h.m === 9 && ev.m === 9 && ev.d === 1)) {
        var when = i === 0 ? 'اليوم' : i === 1 ? 'غداً' : 'بعد ' + plural(i, 'يوم', 'يومين', 'أيام', 'يوماً');
        out.push('<div class="chip">' + ev.icon + ' ' + ev.name + ' ' + when + (ev.note && i <= 3 ? ' · ' + ev.note : '') + '</div>');
        break;
      }
    }
    $('chips').innerHTML = out.join('');
  }

  /* ───────── الساعة والتحية ───────── */
  function greeting(h) {
    if (h >= 4 && h < 11) return 'صباح الياسمين';
    if (h >= 11 && h < 17) return 'نهارك زين';
    if (h >= 17) return 'مساء الياسمين';
    return 'ليلة هانية';
  }
  var lastMin = -1;
  function tick() {
    var now = new Date();
    ensureTimes(now);
    $('clock').textContent = hm(now);
    $('ampm').textContent = ampm(now);
    $('ambClock').textContent = hm(now);
    var np = updatePrayer(now);
    if (now.getMinutes() !== lastMin) {
      lastMin = now.getMinutes();
      var h = hijri(now);
      $('hijri').textContent = hijriStr(h);
      $('greg').textContent = D.days[now.getDay()] + ' ' + now.getDate() + ' ' + D.gregMonths[now.getMonth()] + ' ' + now.getFullYear();
      $('greet').textContent = greeting(now.getHours());
      $('citySub').textContent = city().name + ' · ' + method().name.split(' (')[0];
      updateAdhkarCard(now);
      minuteRules(now);
      shiftPixels();
    }
    checkAlerts(now);
    if (alertState) updateIqama(now);
  }

  /* ───────── التنقل بالريموت ───────── */
  var stack = ['home'];
  var focused = null, memory = {};
  function top() { return stack[stack.length - 1]; }
  function layerEl() { return $(top()); }
  function focusables() {
    return Array.prototype.filter.call(layerEl().querySelectorAll('.f'), function (el) {
      var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.disabled;
    });
  }
  function setFocus(el) {
    if (!el) return;
    if (focused) focused.classList.remove('focus');
    focused = el; el.classList.add('focus');
    memory[top()] = el;
    if (el.scrollIntoView) { var c = el.closest('.setList, .grid'); if (c) el.scrollIntoView({ block: 'nearest' }); }
    if (el.tagName !== 'INPUT' && document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
  }
  function move(dir) {
    var list = focusables(); if (!list.length) return;
    if (!focused || list.indexOf(focused) < 0) { setFocus(list[0]); return; }
    var a = focused.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    var best = null, bs = Infinity;
    list.forEach(function (el) {
      if (el === focused) return;
      var b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
      var dx = bx - ax, dy = by - ay, p, o;
      if (dir === 'left') { if (b.right > a.left + 4 && dx > -4) return; p = -dx; o = Math.abs(dy); }
      if (dir === 'right') { if (b.left < a.right - 4 && dx < 4) return; p = dx; o = Math.abs(dy); }
      if (dir === 'up') { if (b.bottom > a.top + 4 && dy > -4) return; p = -dy; o = Math.abs(dx); }
      if (dir === 'down') { if (b.top < a.bottom - 4 && dy < 4) return; p = dy; o = Math.abs(dx); }
      if (p <= 0) return;
      var sc = p + o * 2.2;
      if (sc < bs) { bs = sc; best = el; }
    });
    if (best) setFocus(best);
  }
  function open(id, opts) {
    if (top() === id) return;
    if (focused) focused.classList.remove('focus');
    $(id).classList.add('open'); stack.push(id); focused = null;
    var init = opts && opts.focus;
    setTimeout(function () { setFocus(init || memory[id] || focusables()[0]); }, 20);
  }
  function close() {
    if (stack.length <= 1) return false;
    var id = stack.pop(); $(id).classList.remove('open');
    if (id === 'ambient') onAmbientClose();
    if (id === 'alert') alertState = null;
    focused = null; setFocus(memory[top()] || focusables()[0]);
    return true;
  }
  window.onTvBack = function () {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') { document.activeElement.blur(); return true; }
    return close();
  };

  var lastKey = Date.now();
  document.addEventListener('keydown', function (e) {
    lastKey = Date.now();
    var k = e.key, id = top();
    if (id === 'alert') { e.preventDefault(); close(); return; }
    if (id === 'ambient') { e.preventDefault(); ambientKey(k); return; }
    var inInput = document.activeElement && document.activeElement.tagName === 'INPUT';
    if (inInput && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
    if (inInput && k === 'Enter') { document.activeElement.blur(); return; }
    var dirs = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    if (id === 'settings' && focused && focused.dataset.set && (k === 'ArrowLeft' || k === 'ArrowRight')) { e.preventDefault(); changeSetting(focused, k === 'ArrowLeft' ? 1 : -1); return; }
    if (id === 'adhkar' && focused && focused.id === 'dhikrCard' && (k === 'ArrowLeft' || k === 'ArrowRight')) { e.preventDefault(); dhikrStep(k === 'ArrowLeft' ? 1 : -1); return; }
    if (dirs[k]) { e.preventDefault(); move(dirs[k]); return; }
    if (k === 'Enter' || k === ' ') { e.preventDefault(); activate(focused); return; }
    if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || k === 'BrowserBack') { e.preventDefault(); window.onTvBack(); }
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest('.f'); if (!el) return;
    lastKey = Date.now();
    if (!layerEl().contains(el)) return;
    setFocus(el); activate(el);
  });

  function activate(el) {
    if (!el) return;
    if (el.dataset.pkg) return launch(el.dataset.pkg);
    if (el.dataset.set) return changeSetting(el, 1);
    if (el.dataset.adhkar) return startAdhkar(el.dataset.adhkar);
    if (el.id === 'dhikrCard') return dhikrCount();
    if (el.tagName === 'INPUT') { el.focus(); return; }
    var act = el.dataset.act;
    if (act === 'settings') { renderSettings(); open('settings'); }
    else if (act === 'message') { renderMessages(); open('message'); }
    else if (act === 'adhkar') startAdhkar(adhkarKind(new Date()), true);
    else if (act === 'ambient') openAmbient(false);
    else if (act === 'allApps') { renderAllApps(); open('allApps'); }
    else if (act === 'sendLocal') { var v = $('msgInput').value.trim(); if (v) { addMessage({ text: v, from: 'من التلفاز' }); $('msgInput').value = ''; } }
    else if (act === 'clearMsg') { save('msgs', []); renderMessages(); updateMsgCard(); }
    else if (act === 'testAlert') { var n = new Date(); showAdhan(D.prayers[5], n); }
    else if (act === 'ambientNow') { close(); openAmbient(false); }
    else if (act === 'weather') refreshWeather(true);
    else if (act === 'sysSettings') { if (isTV) A.openSystemSettings(); else toast('⚙️ يفتح إعدادات التلفاز (في الجهاز)'); }
  }

  /* ───────── التطبيقات ───────── */
  var apps = [];
  var launches = load('launch', {});
  function loadApps() {
    if (isTV) { try { apps = JSON.parse(A.getApps()); } catch (e) { apps = []; } }
    else apps = MOCK_APPS.slice();
    if (!isTV) PRIORITY = MOCK_APPS.map(function (a) { return a.pkg; });
    apps.sort(function (a, b) {
      var la = launches[a.pkg] || 0, lb = launches[b.pkg] || 0;
      if (la !== lb) return lb - la;
      var pa = PRIORITY.indexOf(a.pkg), pb = PRIORITY.indexOf(b.pkg);
      pa = pa < 0 ? 99 : pa; pb = pb < 0 ? 99 : pb;
      if (pa !== pb) return pa - pb;
      return a.label.localeCompare(b.label, 'ar');
    });
    renderApps();
  }
  function appTile(a) {
    var inner;
    if (a.banner) inner = '<img src="' + a.banner + '" alt="">';
    else if (a.icon) inner = '<div><img class="icon" src="' + a.icon + '" alt=""><div class="an" style="position:static;margin-top:6px">' + esc(a.label) + '</div></div>';
    else inner = '<div class="an" style="color:' + (a.fg || '#fff') + '">' + esc(a.label) + '</div>';
    return '<button class="f app' + (a.banner || a.icon ? '' : ' mock') + '" data-pkg="' + a.pkg + '" style="background:' + (a.bg || '#1A2B4A') + '">' + inner + '</button>';
  }
  function renderApps() {
    var html = apps.slice(0, 5).map(appTile).join('');
    html += '<button class="f app all" data-act="allApps"><div><svg viewBox="0 0 24 24" fill="#fff"><circle cx="5" cy="5" r="2.2"/><circle cx="12" cy="5" r="2.2"/><circle cx="19" cy="5" r="2.2"/><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="12" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/></svg><div class="an">كل التطبيقات</div></div></button>';
    $('apps').innerHTML = html;
  }
  function renderAllApps() { $('appsGrid').innerHTML = '<button class="f app all" data-act="sysSettings"><div><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Zm7.4-2.5.1-1-.1-1 2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3h-4l-.4 2.6c-.6.3-1.2.6-1.7 1l-2.5-1-2 3.5L6.6 11l-.1 1 .1 1-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1L11 21h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5Z"/></svg><div class="an">إعدادات التلفاز</div></div></button>' + apps.map(appTile).join(''); $('appsGrid').style.cssText = 'max-height:860px;overflow:hidden;padding:10px'; }
  function launch(pkg) {
    launches[pkg] = (launches[pkg] || 0) + 1; save('launch', launches);
    if (isTV) A.launch(pkg); else toast('▶ فتح ' + (apps.find(function (a) { return a.pkg === pkg; }) || {}).label + ' (في التلفاز)');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ───────── تنبيه صغير ───────── */
  var toastT;
  function toast(html, ms) {
    var t = $('toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 6000);
  }

  /* ───────── الطقس (Open-Meteo مجاني دون مفتاح) ───────── */
  function refreshWeather(force) {
    var c = city(), cached = load('weather', null);
    if (!force && cached && cached.city === S.city && Date.now() - cached.at < 30 * 60000) return renderWeather(cached.data);
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lng +
      '&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4';
    fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      save('weather', { city: S.city, at: Date.now(), data: d }); renderWeather(d);
    }).catch(function () { if (cached) renderWeather(cached.data); else $('wDays').textContent = 'تعذّر جلب الطقس'; });
  }
  function wIcon(code, day) { var w = D.weather(code); var i = w.i; if (i === 'sun' && !day) i = 'moon'; return ICONS[i]; }
  function renderWeather(d) {
    if (!d || !d.current) return;
    var cur = d.current, w = D.weather(cur.weather_code);
    $('weatherChip').innerHTML = wIcon(cur.weather_code, cur.is_day) + '<b>' + Math.round(cur.temperature_2m) + '°</b> ' + w.t;
    $('wIcon').innerHTML = wIcon(cur.weather_code, cur.is_day);
    $('wTitle').textContent = city().name + ' ' + Math.round(cur.temperature_2m) + '°';
    var days = d.daily, html = '';
    for (var i = 1; i < Math.min(4, days.time.length); i++) {
      var dd = new Date(days.time[i] + 'T12:00');
      html += '<div class="wd">' + D.days[dd.getDay()].replace('ال', '') + wIcon(days.weather_code[i], 1) + '<b>' + Math.round(days.temperature_2m_max[i]) + '°</b> ' + Math.round(days.temperature_2m_min[i]) + '°</div>';
    }
    $('wDays').innerHTML = html;
  }

  /* ───────── الأذكار ───────── */
  var dk = { kind: 'morning', i: 0, n: 0 };
  function adhkarKind(now) {
    if (!times) return 'morning';
    return (now >= times.fajr && now < times.asr) ? 'morning' : 'evening';
  }
  function updateAdhkarCard(now) {
    var k = adhkarKind(now), done = load('adhkarDone', {});
    var key = now.toDateString() + k;
    $('adhkarTitle').textContent = k === 'morning' ? 'أذكار الصباح' : 'أذكار المساء';
    $('adhkarSub').textContent = done[key] ? 'أتممتها اليوم ✓ تقبّل الله' : D.adhkar[k].length + ' ذكراً · اضغط للبدء';
  }
  function startAdhkar(kind, fresh) {
    dk = { kind: kind, i: 0, n: 0 };
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('on', t.dataset.adhkar === kind); });
    renderDhikr();
    if (top() !== 'adhkar') open('adhkar', { focus: $('dhikrCard') }); else setFocus($('dhikrCard'));
  }
  function renderDhikr() {
    var list = D.adhkar[dk.kind], it = list[dk.i];
    $('adhkarHead').textContent = dk.kind === 'morning' ? 'أذكار الصباح' : 'أذكار المساء';
    $('dSrc').textContent = it.src || '';
    $('dText').textContent = it.t;
    $('dText').className = 'dText' + (it.t.length > 220 ? ' long' : '');
    $('dNow').textContent = dk.n; $('dOf').textContent = it.c;
    $('dNow').parentNode.classList.toggle('done', dk.n >= it.c);
    $('dDots').innerHTML = list.map(function (_, j) { return '<i class="' + (j === dk.i ? 'on' : j < dk.i ? 'ok' : '') + '"></i>'; }).join('');
  }
  function dhikrCount() {
    var list = D.adhkar[dk.kind], it = list[dk.i];
    if (dk.n < it.c) dk.n++;
    renderDhikr();
    if (dk.n >= it.c) setTimeout(function () {
      if (dk.i < list.length - 1) dhikrStep(1);
      else {
        var done = load('adhkarDone', {}); done[new Date().toDateString() + dk.kind] = 1; save('adhkarDone', done);
        updateAdhkarCard(new Date()); toast('🤲 تقبّل الله منا ومنكم'); close();
      }
    }, 450);
  }
  function dhikrStep(d) {
    var n = D.adhkar[dk.kind].length; dk.i = Math.max(0, Math.min(n - 1, dk.i + d)); dk.n = 0; renderDhikr();
  }

  /* ───────── رسائل العائلة ───────── */
  function ago(ts) {
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'الآن'; if (m < 60) return 'منذ ' + m + ' د';
    var h = Math.round(m / 60); if (h < 24) return 'منذ ' + h + ' س';
    return 'منذ ' + Math.round(h / 24) + ' يوم';
  }
  function addMessage(msg) {
    var list = load('msgs', []);
    list.unshift({ text: String(msg.text).slice(0, 200), from: msg.from ? String(msg.from).slice(0, 30) : '', ts: Date.now() });
    save('msgs', list.slice(0, 6));
    updateMsgCard(); renderMessages();
    toast('💌 ' + esc(msg.text).slice(0, 60) + (msg.from ? ' <span style="opacity:.6">— ' + esc(msg.from) + '</span>' : ''), 9000);
    if (top() === 'ambient') showAmbMsg();
    chime(1);
  }
  window.Darna = {
    onPhoneMessage: addMessage,
    openSettings: function () { if (top() === 'home') { renderSettings(); open('settings'); } },
    onResume: function () { launches = load('launch', {}); loadApps(); if (top() === 'home') setFocus(memory.home && document.contains(memory.home) ? memory.home : document.querySelector('#apps .f')); }
  };
  function updateMsgCard() {
    var m = load('msgs', [])[0];
    var el = $('msgPreview');
    if (m) { el.textContent = '«' + m.text + '»' + (m.from ? ' — ' + m.from : ''); el.className = 'cText hasMsg'; }
    else { el.textContent = 'أرسل رسالة من هاتفك تظهر هنا'; el.className = 'cText'; }
  }
  function showAmbMsg() {
    var m = load('msgs', [])[0], el = $('ambMsg');
    if (m && Date.now() - m.ts < 12 * 3600000) { el.textContent = '💌 ' + m.text + (m.from ? ' — ' + m.from : ''); el.classList.add('on'); }
    else el.classList.remove('on');
  }
  function serverUrl() { if (isTV) { try { return A.getServerUrl(); } catch (e) { return ''; } } return 'http://192.168.1.20:8080'; }
  function renderMessages() {
    var list = load('msgs', []);
    $('msgBig').textContent = list[0] ? list[0].text : 'لا توجد رسائل بعد';
    $('msgMeta').textContent = list[0] ? (list[0].from ? list[0].from + ' · ' : '') + ago(list[0].ts) : 'اكتب أول رسالة للعائلة ✨';
    $('msgHist').innerHTML = list.slice(1, 4).map(function (m) { return '<div>«' + esc(m.text) + '» ' + (m.from ? '— ' + esc(m.from) + ' ' : '') + '· ' + ago(m.ts) + '</div>'; }).join('');
    var url = serverUrl();
    $('qrUrl').textContent = url || 'وصّل التلفاز بشبكة الواي فاي';
    if (url && window.qrcode) {
      var q = qrcode(0, 'M'); q.addData(url); q.make();
      $('qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
    }
  }

  /* ───────── اللوحة الجدارية ───────── */
  var amb = { auto: false, scene: null, dismissedUntil: 0 };
  function autoScene(now) {
    if (S.scene !== 'auto') return S.scene;
    if (!times) return 'sidi';
    var hourAfterSunrise = new Date(times.sunrise.getTime() + 3600000), hourBeforeMaghrib = new Date(times.maghrib.getTime() - 3600000);
    if (now >= times.fajr && now < hourAfterSunrise) return 'kairouan';
    if (now >= hourBeforeMaghrib && now < times.isha) return 'douz';
    if (now >= hourAfterSunrise && now < hourBeforeMaghrib) return 'nabeul';
    return 'sidi';
  }
  function setScene(id) {
    amb.scene = id;
    $('scene').innerHTML = Scenes.svg(id);
    var sc = D.scenes.find(function (s) { return s.id === id; });
    $('ambName').textContent = sc ? sc.name : '';
    var petals = '';
    if (id === 'sidi' || id === 'nabeul') {
      for (var i = 0; i < 9; i++) {
        petals += '<i style="left:' + (8 + i * 11) + '%;animation-duration:' + (18 + i * 3) + 's;animation-delay:-' + (i * 4) + 's"><svg viewBox="-10 -10 20 20" fill="#FFFDF4">' +
          [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="0" cy="-4.5" rx="2.8" ry="4.5" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="1.8" fill="#F2D06B"/></svg></i>';
      }
    }
    $('petals').innerHTML = petals;
  }
  function effBright(now) {
    var b = S.bright;
    if (times && now.getHours() < 5 && now < times.fajr) b = Math.min(b, S.nightBright);
    return b;
  }
  function applyBright(show) {
    var b = effBright(new Date());
    $('dim').style.opacity = ((100 - b) / 100 * 0.9).toFixed(2);
    $('bFill').style.width = b + '%'; $('bVal').textContent = b + '%';
    if (show) { var el = $('bright'); el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 1800); }
  }
  function openAmbient(auto) {
    amb.auto = auto;
    setScene(autoScene(new Date()));
    showAmbMsg(); applyBright(false);
    open('ambient');
  }
  function onAmbientClose() {
    $('scene').innerHTML = ''; $('petals').innerHTML = '';
    if (times) amb.dismissedUntil = (new Date() < times.fajr ? times.fajr : timesTomorrow.fajr).getTime();
  }
  function ambientKey(k) {
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      S.bright = Math.max(10, Math.min(100, S.bright + (k === 'ArrowRight' ? -10 : 10)));
      saveS(); applyBright(true); return;
    }
    if (k === 'ArrowUp' || k === 'ArrowDown') {
      var ids = Scenes.ids, i = ids.indexOf(amb.scene);
      setScene(ids[(i + (k === 'ArrowDown' ? 1 : ids.length - 1)) % ids.length]); return;
    }
    close();
  }
  function shiftPixels() {
    var p = $('ambPill'); if (!p) return;
    p.style.transform = 'translate(' + Math.round(Math.random() * 40 - 20) + 'px,' + Math.round(Math.random() * 16 - 8) + 'px)';
  }
  function minuteRules(now) {
    if (!times) return;
    var t = top();
    // بعد العشاء بمدة: تتحول للوحة تلقائياً
    if (S.autoAmbient > 0 && t === 'home' && now.getTime() > amb.dismissedUntil) {
      var start = new Date(times.isha.getTime() + S.autoAmbient * 60000);
      if (now >= start || now < times.fajr) { openAmbient(true); return; }
    }
    // بعد الخمول
    if (S.idleMin > 0 && t === 'home' && Date.now() - lastKey > S.idleMin * 60000) { openAmbient(true); return; }
    // تغيير المشهد مع الوقت وتعتيم الليل
    if (t === 'ambient') {
      if (S.scene === 'auto') { var sc = autoScene(now); if (sc !== amb.scene) setScene(sc); }
      applyBright(false);
      // الخروج تلقائياً بعد الشروق إذا دخلت تلقائياً
      if (amb.auto && now >= times.sunrise && now < new Date(times.sunrise.getTime() + 60000)) close();
    }
    var bgId = autoScene(now);
    if ($('homeBg').dataset.s !== bgId) { $('homeBg').dataset.s = bgId; $('homeBg').style.backgroundImage = $('artThumb').style.backgroundImage = 'url("' + Scenes.url(bgId) + '")'; }
    var sc2 = D.scenes.find(function (s) { return s.id === autoScene(now); }); $('artName').textContent = sc2 ? sc2.name : '';
  }

  /* ───────── تنبيهات الأذان والإقامة ───────── */
  var fired = {}, alertState = null;
  function checkAlerts(now) {
    if (!times) return;
    D.prayers.forEach(function (p) {
      var t = times[p.id], key = now.toDateString() + p.id;
      var pre = S.preAlert * 60000;
      if (pre > 0 && p.id !== 'sunrise' && now >= t - pre && now < t - pre + 60000 && !fired[key + 'pre']) {
        fired[key + 'pre'] = 1;
        toast('🔔 بقي ' + S.preAlert + ' دقائق على صلاة ' + prayerName(p, now), 15000);
        chime(1);
      }
      if (now >= t && now - t < 60000 && !fired[key]) {
        fired[key] = 1;
        if (p.id === 'sunrise') toast('🌅 أشرقت الشمس · ' + hm(t), 10000);
        else showAdhan(p, t);
      }
    });
  }
  function showAdhan(p, t) {
    var now = new Date(), ram = hijri(now).m === 9;
    $('alSmall').textContent = ram && p.id === 'maghrib' ? 'حان موعد الإفطار · تقبّل الله صيامكم' : 'حان الآن موعد';
    $('alBig').textContent = 'صلاة ' + prayerName(p, now);
    $('alTime').textContent = hm(t);
    alertState = { iqama: new Date(t.getTime() + S.iqama * 60000), closeAt: new Date(t.getTime() + Math.max(S.iqama, 3) * 60000) };
    if (top() === 'alert') updateIqama(now); else open('alert');
    updateIqama(now);
    chime(3);
  }
  function updateIqama(now) {
    if (!alertState) return;
    var d = alertState.iqama - now;
    $('alIqama').style.display = S.iqama > 0 ? '' : 'none';
    $('alIqama').textContent = d > 0 ? 'الإقامة بعد ' + pad(Math.floor(d / 60000)) + ':' + pad(Math.floor(d % 60000 / 1000)) : 'أقيمت الصلاة';
    if (now >= alertState.closeAt && top() === 'alert') close();
  }

  /* نغمة جرس هادئة مولّدة بالصوت (لا ملفات) */
  var ac = null;
  function chime(n) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var notes = n >= 3 ? [659.25, 783.99, 1046.5] : [783.99, 1046.5];
      notes.forEach(function (f, i) {
        var t0 = ac.currentTime + i * 0.55;
        [1, 2.76].forEach(function (mult, j) {
          var o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine'; o.frequency.value = f * mult;
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(j ? 0.04 : 0.22, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
          o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 2.5);
        });
      });
    } catch (e) { }
  }

  /* ───────── الإعدادات ───────── */
  function opts(arr) { return arr; }
  var minsOpts = function (list, zero) { return list.map(function (v) { return { v: v, t: v === 0 ? zero : v + ' دقيقة' }; }); };
  var offOpts = []; for (var o = -10; o <= 10; o++) offOpts.push({ v: o, t: (o > 0 ? '+' : '') + o + ' د' });
  var SETTINGS = [
    { act: 'sysSettings', l: '⚙️ إعدادات التلفاز (الواي فاي، الصوت، المدخلات…)' },
    { sec: 'الموقع والمواقيت' },
    { k: 'city', l: 'المدينة', o: D.cities.map(function (c) { return { v: c.id, t: c.name }; }) },
    { k: 'method', l: 'طريقة الحساب', o: D.methods.map(function (m) { return { v: m.id, t: m.name }; }) },
    { k: 'asr', l: 'وقت العصر', o: [{ v: 1, t: 'الجمهور (المالكي/الشافعي)' }, { v: 2, t: 'الحنفي' }] },
    { k: 'hijriAdj', l: 'تعديل التاريخ الهجري', d: 'حسب رؤية الهلال في بلدك', o: [-2, -1, 0, 1, 2].map(function (v) { return { v: v, t: v === 0 ? 'بدون' : (v > 0 ? '+' : '') + v + ' يوم' }; }) },
    { k: 'h24', l: 'صيغة الوقت', o: [{ v: true, t: '24 ساعة' }, { v: false, t: '12 ساعة' }] },
    { sec: 'التنبيهات' },
    { k: 'preAlert', l: 'تنبيه قبل الأذان', o: minsOpts([0, 5, 10, 15, 20], 'بدون') },
    { k: 'iqama', l: 'عدّاد الإقامة', o: minsOpts([0, 5, 10, 15, 20], 'بدون') },
    { k: 'sound', l: 'نغمة التنبيه', o: [{ v: true, t: 'مفعّلة' }, { v: false, t: 'صامت' }] },
    { act: 'testAlert', l: 'جرّب تنبيه الأذان الآن' },
    { sec: 'اللوحة الجدارية' },
    { k: 'autoAmbient', l: 'تشغيلها تلقائياً بعد العشاء', o: [{ v: 0, t: 'لا' }, { v: 15, t: 'بعد 15 د' }, { v: 30, t: 'بعد 30 د' }, { v: 60, t: 'بعد ساعة' }, { v: 90, t: 'بعد ساعة ونصف' }, { v: 120, t: 'بعد ساعتين' }] },
    { k: 'idleMin', l: 'عند عدم استعمال الريموت', o: [{ v: 0, t: 'لا' }].concat(minsOpts([5, 10, 20, 30, 60])) },
    { k: 'scene', l: 'المشهد', o: [{ v: 'auto', t: 'تلقائي حسب الوقت' }].concat(D.scenes.map(function (s) { return { v: s.id, t: s.name }; })) },
    { k: 'nightBright', l: 'إضاءة منتصف الليل', d: 'من 00:00 حتى الفجر', o: [20, 30, 45, 60, 80, 100].map(function (v) { return { v: v, t: v + '%' }; }) },
    { act: 'ambientNow', l: 'افتح اللوحة الآن' },
    { sec: 'تعديل المواقيت يدوياً (احتياط)' }
  ].concat(D.prayers.map(function (p) { return { k: 'off.' + p.id, l: 'تعديل ' + p.name, o: offOpts }; }));

  function getS(k) { return k.indexOf('off.') === 0 ? S.offsets[k.slice(4)] : S[k]; }
  function setS(k, v) { if (k.indexOf('off.') === 0) S.offsets[k.slice(4)] = v; else S[k] = v; }
  function rowVal(def) { var cur = getS(def.k); var it = def.o.find(function (x) { return x.v === cur; }); return it ? it.t : def.o[0].t; }
  function renderSettings() {
    $('setList').innerHTML = SETTINGS.map(function (s, i) {
      if (s.sec) return '<div class="setSec">' + s.sec + '</div>';
      if (s.act) return '<button class="f setRow" data-act="' + s.act + '"><div>' + s.l + '</div><div style="color:var(--lime)">▸</div></button>';
      return '<button class="f setRow" data-set="' + i + '"><div><div>' + s.l + '</div>' + (s.d ? '<div class="d">' + s.d + '</div>' : '') + '</div><div class="v">' + rowVal(s) + '</div></button>';
    }).join('');
  }
  function changeSetting(el, dir) {
    var def = SETTINGS[+el.dataset.set], cur = getS(def.k);
    var i = def.o.findIndex(function (x) { return x.v === cur; });
    i = (i + dir + def.o.length) % def.o.length;
    setS(def.k, def.o[i].v); saveS();
    el.querySelector('.v').textContent = def.o[i].t;
    timesDay = ''; lastMin = -1; tick();
    if (def.k === 'city') refreshWeather(true);
  }

  /* ───────── البدء ───────── */
  loadApps();
  updateMsgCard();
  tick();
  setInterval(tick, 1000);
  refreshWeather(false);
  setInterval(function () { refreshWeather(false); }, 30 * 60000);
  setFocus(document.querySelector('#apps .f'));
  $('stage').appendChild($('toast'));
  window.DarnaDebug = { open: open, openAmbient: openAmbient, showAdhan: showAdhan, startAdhkar: startAdhkar, renderSettings: renderSettings, renderMessages: renderMessages, setScene: setScene, addMessage: addMessage, S: S, toast: toast, move: move, setFocus: setFocus };
})();
