/* دارنا — حساب مواقيت الصلاة (خوارزمية فلكية تعمل دون إنترنت) والتاريخ الهجري */
(function () {
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function sin(d) { return Math.sin(d * D2R); }
  function cos(d) { return Math.cos(d * D2R); }
  function tan(d) { return Math.tan(d * D2R); }
  function asin(x) { return Math.asin(x) * R2D; }
  function acos(x) { return Math.acos(Math.max(-1, Math.min(1, x))) * R2D; }
  function atan2(y, x) { return Math.atan2(y, x) * R2D; }
  function acot(x) { return Math.atan(1 / x) * R2D; }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPos(jd) {
    var D = jd - 2451545.0;
    var g = fix(357.529 + 0.98560028 * D, 360);
    var q = fix(280.459 + 0.98564736 * D, 360);
    var L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    var e = 23.439 - 0.00000036 * D;
    var RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  /* يعيد أوقات اليوم كـ Date محلية */
  function compute(date, opt) {
    var y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    var lat = opt.lat, lng = opt.lng;
    var noonLocal = new Date(y, m - 1, d, 12);
    var tz = -noonLocal.getTimezoneOffset() / 60;
    var jDate = julian(y, m, d) - lng / (15 * 24);

    function midDay(t) { return fix(12 - sunPos(jDate + t).eqt, 24); }
    function angleTime(angle, t, ccw) {
      var decl = sunPos(jDate + t).decl, noon = midDay(t);
      var h = acos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
      return noon + (ccw ? -h : h);
    }
    function asrTime(f, t) {
      var decl = sunPos(jDate + t).decl;
      return angleTime(-acot(f + tan(Math.abs(lat - decl))), t);
    }

    var t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    for (var i = 0; i < 2; i++) {
      var p = {}; for (var k in t) p[k] = t[k] / 24;
      t = {
        fajr: angleTime(opt.fajr, p.fajr, true),
        sunrise: angleTime(0.833, p.sunrise, true),
        dhuhr: midDay(p.dhuhr),
        asr: asrTime(opt.asrFactor || 1, p.asr),
        maghrib: angleTime(0.833, p.maghrib),
        isha: opt.ishaMin ? 0 : angleTime(opt.isha, p.isha)
      };
    }
    for (var key in t) t[key] += tz - lng / 15;
    if (opt.ishaMin) t.isha = t.maghrib + opt.ishaMin / 60;
    t.dhuhr += 1 / 60; /* دقيقة احتياط بعد الزوال */

    var base = new Date(y, m - 1, d, 0, 0, 0, 0).getTime(), out = {};
    var off = opt.offsets || {};
    for (var n in t) {
      var ms = base + Math.round((t[n] * 60 + (off[n] || 0))) * 60000;
      out[n] = new Date(ms);
      out[n].setSeconds(0, 0);
    }
    return out;
  }

  /* التاريخ الهجري — تقويم أم القرى عبر Intl مع بديل حسابي */
  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
    var test = fmt.formatToParts(new Date(2025, 2, 1));
    if (!test.some(function (x) { return x.type === 'month'; })) fmt = null;
  } catch (e) { fmt = null; }

  function civil(date) {
    var jd = Math.floor(julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) + 0.5);
    var l = jd - 1948440 + 10632, n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var m = Math.floor((24 * l) / 709), d = l - Math.floor((709 * m) / 24), y = 30 * n + j - 30;
    return { y: y, m: m, d: d };
  }

  function hijri(date, adjust) {
    var dd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + (adjust || 0), 12);
    if (fmt) {
      var r = {};
      fmt.formatToParts(dd).forEach(function (p) { if (p.type === 'day' || p.type === 'month' || p.type === 'year') r[p.type] = parseInt(p.value, 10); });
      if (r.day && r.month && r.year) return { y: r.year, m: r.month, d: r.day };
    }
    return civil(dd);
  }

  window.PrayerCalc = { compute: compute, hijri: hijri };
})();
