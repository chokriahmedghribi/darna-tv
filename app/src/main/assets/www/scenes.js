/* دارنا — لوحات جدارية مرسومة بالكود (SVG أصلية) */
(function () {
  var W = 1920, H = 1080;

  function rng(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }
  function stars(seed, n, maxY, opMax) {
    var r = rng(seed), s = '';
    for (var i = 0; i < n; i++) {
      var x = r() * W, y = r() * maxY, rad = r() < 0.08 ? 2.4 : 0.7 + r() * 1.2;
      var o = (0.25 + r() * 0.75) * (opMax || 1) * (1 - y / maxY * 0.6);
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rad.toFixed(2) + '" fill="#fff" opacity="' + o.toFixed(2) + '"' +
        (r() < 0.12 ? ' class="twinkle" style="animation-delay:' + (r() * 6).toFixed(1) + 's"' : '') + '/>';
    }
    return s;
  }
  function crescent(cx, cy, r, sky, id) {
    return '<defs><radialGradient id="mg' + id + '"><stop offset="0" stop-color="#FFF3C9" stop-opacity=".55"/><stop offset="1" stop-color="#FFF3C9" stop-opacity="0"/></radialGradient>' +
      '<mask id="mm' + id + '"><rect width="' + W + '" height="' + H + '" fill="#fff"/><circle cx="' + (cx + r * 0.42) + '" cy="' + (cy - r * 0.18) + '" r="' + (r * 0.86) + '" fill="#000"/></mask></defs>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 3.2) + '" fill="url(#mg' + id + ')"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FBEFC8" mask="url(#mm' + id + ')"/>';
  }
  function svg(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' + inner + '</svg>';
  }

  /* ───────── سيدي بوسعيد ليلاً ───────── */
  function sidi() {
    var r = rng(7), s = '';
    s += '<defs>' +
      '<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050E22"/><stop offset=".55" stop-color="#0F2D57"/><stop offset="1" stop-color="#2A5A8C"/></linearGradient>' +
      '<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173F6E"/><stop offset="1" stop-color="#04122A"/></linearGradient>' +
      '<linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9EEF5"/><stop offset="1" stop-color="#AFBFD3"/></linearGradient>' +
      '<linearGradient id="wall2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7D3E3"/><stop offset="1" stop-color="#8EA3BF"/></linearGradient>' +
      '<linearGradient id="door" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A55B5"/><stop offset=".5" stop-color="#2468D0"/><stop offset="1" stop-color="#1A4FA8"/></linearGradient>' +
      '<radialGradient id="lamp"><stop offset="0" stop-color="#FFD58A" stop-opacity=".9"/><stop offset=".35" stop-color="#FFB64A" stop-opacity=".35"/><stop offset="1" stop-color="#FFB64A" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    s += '<rect width="1920" height="1080" fill="url(#sk)"/>';
    s += stars(11, 220, 620);
    s += crescent(1540, 210, 62, '#0B2142', 's');
    // البحر والرأس البعيد
    s += '<rect x="0" y="690" width="1920" height="390" fill="url(#sea)"/>';
    s += '<path d="M1080 700 C1250 650 1380 640 1520 672 C1600 690 1700 694 1920 688 L1920 702 L1080 702Z" fill="#0A1F3C"/>';
    for (var i = 0; i < 26; i++) {
      var y = 720 + i * 13, w = 30 + r() * 120 * (1 - i / 34);
      s += '<rect x="' + (1540 - w / 2 + (r() - .5) * 40).toFixed(0) + '" y="' + y + '" width="' + w.toFixed(0) + '" height="2.5" rx="1.2" fill="#FBEFC8" opacity="' + (0.55 - i * 0.018).toFixed(2) + '"/>';
    }
    // قارب صغير
    s += '<g transform="translate(1310 760)" fill="#06162E"><path d="M0 0 L90 0 L76 16 L12 16Z"/><path d="M40 -4 L40 -62 L72 -6Z" fill="#E6ECF4" opacity=".85"/></g>';
    // التلة والبيوت الخلفية
    s += '<path d="M0 600 C200 560 420 540 620 560 C800 578 980 600 1180 700 C1220 760 1250 900 1260 1080 L0 1080Z" fill="#6E86A8"/>';
    var bx = [[40, 470, 170, 230], [190, 500, 150, 200], [320, 440, 190, 260], [500, 490, 150, 210], [630, 520, 170, 200], [780, 560, 160, 170], [920, 600, 170, 150], [1050, 640, 140, 120]];
    bx.forEach(function (b, k) {
      s += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" fill="url(#wall2)"/>';
      s += '<rect x="' + (b[0] - 6) + '" y="' + (b[1] - 8) + '" width="' + (b[2] + 12) + '" height="10" fill="#DCE5F0"/>';
      for (var w = 0; w < 2; w++) {
        var wx = b[0] + 28 + w * (b[2] - 78), wy = b[1] + 46;
        var lit = r() < 0.45;
        s += '<rect x="' + wx + '" y="' + wy + '" width="26" height="40" rx="13" ry="10" fill="' + (lit ? '#F6C46A' : '#1D5BB8') + '"/>';
        if (lit) s += '<circle cx="' + (wx + 13) + '" cy="' + (wy + 20) + '" r="46" fill="url(#lamp)" opacity=".6"/>';
      }
    });
    // قبة ومئذنة
    s += '<path d="M330 444 Q415 330 500 444Z" fill="#E7EDF5"/><rect x="408" y="352" width="6" height="22" fill="#E7EDF5"/>';
    s += '<g fill="#D9E2EE"><rect x="860" y="330" width="56" height="240"/><rect x="852" y="322" width="72" height="12"/><rect x="866" y="270" width="44" height="54"/><path d="M866 272 Q888 236 910 272Z"/><rect x="886" y="226" width="4" height="20"/></g>';
    s += '<g fill="#2B6BC9"><rect x="876" y="380" width="24" height="44" rx="12" ry="9"/><rect x="879" y="286" width="18" height="30" rx="9" ry="7"/></g>';
    // الجدار الأمامي والباب المسمّر
    s += '<rect x="0" y="600" width="820" height="480" fill="url(#wall)"/>';
    s += '<rect x="-10" y="590" width="840" height="16" fill="#F4F7FB"/>';
    s += '<path d="M190 1080 L190 790 Q190 662 370 662 Q550 662 550 790 L550 1080Z" fill="#9FB1C8"/>';
    s += '<path d="M214 1080 L214 794 Q214 686 370 686 Q526 686 526 794 L526 1080Z" fill="url(#door)"/>';
    s += '<path d="M370 690 L370 1080" stroke="#123F86" stroke-width="5"/>';
    var studs = '';
    function stud(x, y) { studs += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.6" fill="#0B1E3F"/><circle cx="' + (x - 1.2).toFixed(1) + '" cy="' + (y - 1.4).toFixed(1) + '" r="1.5" fill="#7FA6E6" opacity=".7"/>'; }
    for (var a = 0; a <= 180; a += 9) { stud(370 + 132 * Math.cos(a * Math.PI / 180), 800 - 92 * Math.sin(a * Math.PI / 180)); }
    for (var yy = 820; yy < 1070; yy += 22) { stud(238, yy); stud(502, yy); }
    // معين في كل درفة + هلال
    [292, 448].forEach(function (cx) {
      for (var t = 0; t < 4; t++) {
        for (var u = 0; u <= 6; u++) {
          var f = u / 6, h = 70 + t * 0;
          var pts = [[cx, 880], [cx + 52, 950], [cx, 1020], [cx - 52, 950], [cx, 880]];
          var p0 = pts[t], p1 = pts[t + 1];
          stud(p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f);
        }
      }
      stud(cx, 950);
    });
    for (var c = 0; c < 9; c++) { var ang = (200 + c * 17.5) * Math.PI / 180; stud(370 + 46 * Math.cos(ang), 772 + 46 * Math.sin(ang) + 40); }
    s += studs;
    s += '<circle cx="345" cy="960" r="9" fill="none" stroke="#0B1E3F" stroke-width="4"/><circle cx="395" cy="960" r="9" fill="none" stroke="#0B1E3F" stroke-width="4"/>';
    // نافذة بمشربية
    s += '<path d="M610 900 L610 760 Q610 712 665 712 Q720 712 720 760 L720 900Z" fill="#163E80"/>';
    var g = '';
    for (var gx = 618; gx < 716; gx += 14) g += '<line x1="' + gx + '" y1="720" x2="' + gx + '" y2="900" stroke="#2E78DD" stroke-width="4"/>';
    for (var gy = 740; gy < 900; gy += 18) g += '<line x1="610" y1="' + gy + '" x2="720" y2="' + gy + '" stroke="#2E78DD" stroke-width="3"/>';
    s += '<g clip-path="url(#wc)">' + g + '</g><clipPath id="wc"><path d="M610 900 L610 760 Q610 712 665 712 Q720 712 720 760 L720 900Z"/></clipPath>';
    s += '<rect x="598" y="898" width="134" height="12" fill="#2860C0"/>';
    // فانوس
    s += '<circle cx="580" cy="722" r="170" fill="url(#lamp)"/>';
    s += '<g transform="translate(580 700)"><rect x="-3" y="-34" width="6" height="16" fill="#1B1B1B"/><path d="M-16 -18 L16 -18 L12 22 L-12 22Z" fill="#FFD27A" stroke="#2A2A2A" stroke-width="3"/><path d="M-20 -18 L0 -30 L20 -18Z" fill="#2A2A2A"/></g>';
    // جهنمية (بوغنفيليا) وياسمين
    var fl = '';
    for (var b = 0; b < 160; b++) {
      var fx = 560 + r() * 300, fy = 560 + Math.pow(r(), 1.8) * (fx > 700 ? 210 : 90);
      var col = ['#C0307A', '#D94B9C', '#A42466', '#E06AAE', '#2F6B3A'][Math.floor(r() * (b % 6 === 0 ? 5 : 4))];
      if (b % 6 === 0) col = '#2F6B3A';
      fl += '<circle cx="' + fx.toFixed(0) + '" cy="' + fy.toFixed(0) + '" r="' + (5 + r() * 9).toFixed(1) + '" fill="' + col + '" opacity=".92"/>';
    }
    for (var j = 0; j < 40; j++) {
      var jx = 20 + r() * 150, jy = 610 + r() * 160;
      fl += '<circle cx="' + jx.toFixed(0) + '" cy="' + jy.toFixed(0) + '" r="' + (6 + r() * 6).toFixed(1) + '" fill="#2C5E35"/>';
      if (r() < .6) fl += '<g transform="translate(' + jx.toFixed(0) + ' ' + jy.toFixed(0) + ')" fill="#FFFDF4">' + jasmine(3.2) + '</g>';
    }
    s += fl;
    // درج وظل
    s += '<path d="M0 1040 L820 1040 L820 1080 L0 1080Z" fill="#8FA3BD"/>';
    s += '<rect x="0" y="0" width="1920" height="1080" fill="#071733" opacity=".12"/>';
    return svg(s);
  }
  function jasmine(k) {
    var p = '';
    for (var i = 0; i < 5; i++) p += '<ellipse cx="0" cy="' + (-k) + '" rx="' + (k * 0.62) + '" ry="' + k + '" transform="rotate(' + i * 72 + ')"/>';
    return p + '<circle r="' + (k * 0.38) + '" fill="#F2D06B"/>';
  }

  /* ───────── خزف نابل ───────── */
  function nabeul() {
    var s = '<defs>' +
      '<pattern id="tile" width="160" height="160" patternUnits="userSpaceOnUse">' +
      '<rect width="160" height="160" fill="#F1EAD8"/>' +
      '<rect x="0" y="0" width="160" height="160" fill="none" stroke="#1C4A9C" stroke-width="3"/>' +
      '<g transform="translate(80 80)">' +
      '<rect x="-54" y="-54" width="108" height="108" fill="#1C4A9C"/>' +
      '<rect x="-54" y="-54" width="108" height="108" fill="#1C4A9C" transform="rotate(45)"/>' +
      '<rect x="-42" y="-42" width="84" height="84" fill="#F1EAD8" />' +
      '<rect x="-42" y="-42" width="84" height="84" fill="#F1EAD8" transform="rotate(45)"/>' +
      '<rect x="-30" y="-30" width="60" height="60" fill="#E7B23A"/>' +
      '<rect x="-30" y="-30" width="60" height="60" fill="#E7B23A" transform="rotate(45)"/>' +
      '<circle r="17" fill="#2A8A5B"/><circle r="7" fill="#F1EAD8"/>' +
      '</g>' +
      '<g fill="#2BA3A8"><path d="M0 0 L26 0 L0 26Z"/><path d="M160 0 L134 0 L160 26Z"/><path d="M0 160 L26 160 L0 134Z"/><path d="M160 160 L134 160 L160 134Z"/></g>' +
      '<g fill="#C64B32"><circle cx="0" cy="80" r="9"/><circle cx="160" cy="80" r="9"/><circle cx="80" cy="0" r="9"/><circle cx="80" cy="160" r="9"/></g>' +
      '</pattern>' +
      '<pattern id="band" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#163A7E"/><path d="M0 30 L30 0 L60 30 L30 60Z" fill="#E7B23A"/><path d="M15 30 L30 15 L45 30 L30 45Z" fill="#F1EAD8"/><circle cx="30" cy="30" r="5" fill="#C64B32"/></pattern>' +
      '<linearGradient id="nsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1838"/><stop offset="1" stop-color="#26467A"/></linearGradient>' +
      '<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
      '</defs>';
    s += '<rect width="1920" height="1080" fill="url(#tile)"/>';
    // قوس حدوة الحصان يطل على السماء
    var arch = 'M700 1080 L700 520 C700 330 790 230 960 230 C1130 230 1220 330 1220 520 L1220 1080Z';
    s += '<path d="M640 1080 L640 520 C640 290 750 170 960 170 C1170 170 1280 290 1280 520 L1280 1080Z" fill="url(#band)"/>';
    s += '<path d="M640 1080 L640 520 C640 290 750 170 960 170 C1170 170 1280 290 1280 520 L1280 1080Z" fill="none" stroke="#0E2A60" stroke-width="8"/>';
    s += '<clipPath id="ac"><path d="' + arch + '"/></clipPath>';
    s += '<g clip-path="url(#ac)"><rect width="1920" height="1080" fill="url(#nsk)"/>' + stars(5, 120, 1080) + crescent(1040, 420, 54, '#0E1F45', 'n') +
      '<path d="M700 900 C820 860 900 880 960 870 C1060 852 1140 880 1220 870 L1220 1080 L700 1080Z" fill="#0A1A3A"/>' +
      '<g fill="#081530"><rect x="760" y="760" width="70" height="140"/><path d="M760 760 Q795 712 830 760Z"/><rect x="1080" y="790" width="90" height="110"/><rect x="900" y="820" width="120" height="80"/><path d="M930 820 Q960 770 990 820Z"/></g>' +
      '</g>';
    s += '<path d="' + arch + '" fill="none" stroke="#E7B23A" stroke-width="6"/>';
    // زخرفة الأعمدة الجانبية
    s += '<rect x="620" y="1000" width="60" height="80" fill="#0E2A60"/><rect x="1240" y="1000" width="60" height="80" fill="#0E2A60"/>';
    s += '<rect width="1920" height="1080" fill="url(#vig)"/>';
    return svg(s);
  }

  /* ───────── غروب دوز ───────── */
  function douz() {
    var r = rng(21), s = '<defs>' +
      '<linearGradient id="dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A1540"/><stop offset=".45" stop-color="#5B2E5E"/><stop offset=".75" stop-color="#C4583D"/><stop offset="1" stop-color="#F2A65A"/></linearGradient>' +
      '<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE3A3"/><stop offset=".5" stop-color="#FFB25C" stop-opacity=".6"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="d1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D98A4E"/><stop offset="1" stop-color="#A6582C"/></linearGradient>' +
      '<linearGradient id="d2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9663A"/><stop offset="1" stop-color="#7A3A1E"/></linearGradient>' +
      '<linearGradient id="d3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A4424"/><stop offset="1" stop-color="#4A2112"/></linearGradient>' +
      '</defs>';
    s += '<rect width="1920" height="1080" fill="url(#dsk)"/>' + stars(31, 120, 360, .8);
    s += crescent(420, 170, 40, '#251A47', 'd');
    s += '<circle cx="1260" cy="700" r="300" fill="url(#sun)"/><circle cx="1260" cy="708" r="64" fill="#FFD48A" opacity=".95"/>';
    s += '<path d="M0 700 C260 640 520 660 760 690 C1000 720 1240 640 1500 660 C1700 676 1820 700 1920 690 L1920 1080 L0 1080Z" fill="url(#d1)"/>';
    s += '<path d="M0 820 C300 720 600 760 860 800 C1120 840 1400 740 1920 780 L1920 1080 L0 1080Z" fill="url(#d2)"/>';
    s += '<path d="M0 940 C340 860 760 880 1080 930 C1380 978 1640 900 1920 920 L1920 1080 L0 1080Z" fill="url(#d3)"/>';
    // خطوط الرياح على الكثبان
    for (var i = 0; i < 14; i++) {
      var y = 760 + r() * 260, x = r() * 1700;
      s += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' q60 -10 120 0 t120 0" stroke="#F3C08A" stroke-width="2" fill="none" opacity=".25"/>';
    }
    // نخيل
    function palm(x, y, h, sc) {
      var p = '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')" fill="#2A1410">';
      p += '<path d="M-6 0 C-10 -' + h * .5 + ' 4 -' + h * .8 + ' 10 -' + h + ' L16 -' + h + ' C10 -' + h * .8 + ' 2 -' + h * .5 + ' 6 0Z"/>';
      var fronds = [[-150, 30], [-120, 60], [-60, 40], [-20, 62], [20, 50], [70, 62], [130, 40], [170, 26]];
      fronds.forEach(function (f) {
        p += '<path transform="translate(13 -' + h + ') rotate(' + f[0] + ')" d="M0 0 C40 -' + f[1] * .5 + ' 90 -' + f[1] * .4 + ' 130 ' + f[1] * .2 + ' C90 -' + f[1] * .15 + ' 40 -' + f[1] * .2 + ' 0 6Z"/>';
      });
      return p + '</g>';
    }
    s += palm(180, 900, 300, 1) + palm(330, 930, 230, .8) + palm(60, 960, 200, .7) + palm(1760, 880, 260, .9);
    // قافلة صغيرة على الأفق
    s += '<g fill="#3A1C12" transform="translate(900 776)">' + camel(0) + camel(70) + camel(140) + '</g>';
    return svg(s);
  }
  function camel(x) {
    return '<g transform="translate(' + x + ' 0)"><path d="M0 0 C4 -14 14 -20 22 -16 C28 -26 36 -26 40 -16 C46 -12 50 -18 52 -26 L58 -28 L60 -22 C56 -16 54 -8 50 -4 L50 10 L47 10 L46 0 L14 0 L12 10 L9 10 L8 0Z"/></g>';
  }

  /* ───────── فجر القيروان ───────── */
  function kairouan() {
    var s = '<defs>' +
      '<linearGradient id="ksk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16213F"/><stop offset=".5" stop-color="#4A4A72"/><stop offset=".8" stop-color="#C98A74"/><stop offset="1" stop-color="#F0C08A"/></linearGradient>' +
      '<linearGradient id="kw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98A5E"/><stop offset="1" stop-color="#7C5638"/></linearGradient>' +
      '<linearGradient id="kf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B3D28"/><stop offset="1" stop-color="#2E1E14"/></linearGradient>' +
      '</defs>';
    s += '<rect width="1920" height="1080" fill="url(#ksk)"/>' + stars(41, 90, 380, .7);
    s += '<circle cx="1500" cy="250" r="3" fill="#fff" opacity=".9"/>'; // نجمة الصبح
    // المئذنة المربعة بطبقاتها الثلاث
    var mx = 960;
    s += '<g fill="url(#kw)">' +
      '<path d="M' + (mx - 110) + ' 820 L' + (mx - 100) + ' 400 L' + (mx + 100) + ' 400 L' + (mx + 110) + ' 820Z"/>' +
      '<rect x="' + (mx - 80) + '" y="300" width="160" height="104"/>' +
      '<rect x="' + (mx - 52) + '" y="228" width="104" height="76"/>' +
      '<path d="M' + (mx - 46) + ' 230 Q' + mx + ' 160 ' + (mx + 46) + ' 230Z"/>' +
      '</g>';
    for (var k = 0; k < 9; k++) s += '<rect x="' + (mx - 108 + k * 25) + '" y="388" width="14" height="14" fill="#B98A5E"/>';
    for (var k2 = 0; k2 < 6; k2++) s += '<rect x="' + (mx - 78 + k2 * 29) + '" y="290" width="14" height="12" fill="#B98A5E"/>';
    s += '<g fill="#3A2718"><rect x="' + (mx - 14) + '" y="470" width="28" height="50" rx="14" ry="10"/><rect x="' + (mx - 14) + '" y="600" width="28" height="50" rx="14" ry="10"/><rect x="' + (mx - 12) + '" y="330" width="24" height="44" rx="12" ry="9"/><rect x="' + (mx - 9) + '" y="250" width="18" height="34" rx="9" ry="7"/></g>';
    // القبة المضلعة
    s += '<path d="M220 760 Q220 640 320 610 Q420 640 420 760Z" fill="#A47A52"/>';
    for (var rr = 0; rr < 9; rr++) { var xx = 232 + rr * 22; s += '<path d="M' + xx + ' 760 Q' + (320 + (xx - 320) * .45) + ' 650 320 612" stroke="#6E4E32" stroke-width="2" fill="none" opacity=".7"/>'; }
    s += '<rect x="200" y="756" width="240" height="40" fill="url(#kw)"/>';
    // السور بالشرفات والدعامات
    s += '<rect x="0" y="780" width="1920" height="300" fill="url(#kw)"/>';
    for (var m = 0; m < 1920; m += 36) s += '<path d="M' + m + ' 780 L' + m + ' 760 Q' + (m + 12) + ' 748 ' + (m + 24) + ' 760 L' + (m + 24) + ' 780Z" fill="#AE8158"/>';
    for (var b = 80; b < 1920; b += 240) s += '<path d="M' + b + ' 1080 L' + (b + 10) + ' 790 L' + (b + 60) + ' 790 L' + (b + 70) + ' 1080Z" fill="#94693F"/>';
    s += '<defs><linearGradient id="ksh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E140C" stop-opacity="0"/><stop offset="1" stop-color="#1E140C" stop-opacity=".75"/></linearGradient>' +
      '<radialGradient id="kl"><stop offset="0" stop-color="#FFC970" stop-opacity=".8"/><stop offset="1" stop-color="#FFB050" stop-opacity="0"/></radialGradient></defs>';
    s += '<rect x="0" y="860" width="1920" height="220" fill="url(#ksh)"/>';
    // رواق الأقواس في المقدمة
        var arc = '<path fill="url(#kf)" fill-rule="evenodd" d="M0 0 H1920 V1080 H0Z ';
    var aw = 640;
    for (var a = 0; a < 3; a++) {
      var x0 = a * aw + 40, x1 = x0 + aw - 80, cx = (x0 + x1) / 2, rw = (x1 - x0) / 2;
      arc += 'M' + x0 + ' 1080 L' + x0 + ' 430 C' + (x0 - 14) + ' 240 ' + (cx - rw * .5) + ' 150 ' + cx + ' 150 C' + (cx + rw * .5) + ' 150 ' + (x1 + 14) + ' 240 ' + x1 + ' 430 L' + x1 + ' 1080Z ';
    }
    s += arc + '"/>';
    for (var c = 0; c <= 3; c++) {
      var px = c * aw;
      s += '<rect x="' + (px - 46) + '" y="396" width="92" height="36" fill="#6E4A30"/><rect x="' + (px - 34) + '" y="432" width="68" height="648" fill="#4A3020"/>';
    }
    s += '<rect x="0" y="1040" width="1920" height="40" fill="#24170F"/>';
    [320, 1600].forEach(function (lx) {
      s += '<line x1="' + lx + '" y1="150" x2="' + lx + '" y2="250" stroke="#2A1A10" stroke-width="3"/>' +
        '<circle cx="' + lx + '" cy="282" r="90" fill="url(#kl)"/>' +
        '<g transform="translate(' + lx + ' 282)"><path d="M-14 -30 L14 -30 L22 0 L14 30 L-14 30 L-22 0Z" fill="#FFCF7A" stroke="#3A2414" stroke-width="3"/><path d="M-22 0 L22 0 M0 -30 L0 30" stroke="#3A2414" stroke-width="2"/><path d="M-10 -30 L0 -44 L10 -30Z" fill="#3A2414"/></g>';
    });
    return svg(s);
  }

  var builders = { sidi: sidi, nabeul: nabeul, douz: douz, kairouan: kairouan };
  var cache = {};
  window.Scenes = {
    svg: function (id) { if (!cache[id]) cache[id] = (builders[id] || sidi)(); return cache[id]; },
    url: function (id) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.svg(id)); },
    ids: Object.keys(builders)
  };
})();
