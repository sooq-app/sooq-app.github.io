/* ============================================================
   سوق — مدرسة التسويق بالعربي
   كل الشاشات هنا. المحتوى في content.js، والتصميم في style.css.
   مكتوب بجافاسكريبت قديمة (ES5) عشان يفتح على أي ويب فيو قديم.
   ============================================================ */
(function () {
  "use strict";

  var C = window.SOOQ;
  var app = document.getElementById("app");
  var KEY = "sooq.v1";
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var PALETTE = ["#16755C", "#C9A227", "#B5651D", "#2F6F8F", "#7A5C9E", "#C2456B", "#3C8D6B", "#8A6A4F"];

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  }); }
  function dateStr(ts) {
    var d = ts ? new Date(ts) : new Date();
    return ar(d.getDate()) + " " + MONTHS[d.getMonth()] + " " + ar(d.getFullYear());
  }

  /* ---------------- التخزين ---------------- */
  var DB;
  try { DB = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { DB = {}; }
  if (!DB.read) DB.read = {};
  if (!DB.quiz) DB.quiz = {};
  if (!DB.certs) DB.certs = {};
  if (!DB.journal) DB.journal = [];
  if (!DB.name) DB.name = "";
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }

  /* ---------------- أدوات المحتوى ---------------- */
  function findTrack(id) {
    for (var i = 0; i < C.tracks.length; i++) if (C.tracks[i].id === id) return C.tracks[i];
    return null;
  }
  function findLecture(t, id) {
    for (var i = 0; i < t.lectures.length; i++) if (t.lectures[i].id === id) return t.lectures[i];
    return null;
  }
  function findArticle(t, id) {
    var a = t.articles || [];
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function isRead(tid, kind, id) {
    var r = DB.read[tid];
    return !!(r && r[kind + ":" + id]);
  }
  function markRead(tid, kind, id) {
    if (!DB.read[tid]) DB.read[tid] = {};
    DB.read[tid][kind + ":" + id] = 1;
    save();
  }
  function progress(t) {
    var lec = 0, art = 0, i;
    for (i = 0; i < t.lectures.length; i++) if (isRead(t.id, "l", t.lectures[i].id)) lec++;
    var a = t.articles || [];
    for (i = 0; i < a.length; i++) if (isRead(t.id, "a", a[i].id)) art++;
    var total = t.lectures.length + a.length;
    return {
      lec: lec, art: art, total: total, done: lec + art,
      pct: total ? Math.round(((lec + art) / total) * 100) : 0,
      quizOpen: total > 0 && lec === t.lectures.length && art === a.length
    };
  }
  function passMark(t) { return Math.ceil(t.quiz.length * 0.7); }
  function quizResult(t) { return DB.quiz[t.id] || null; }
  function certOpen(t) {
    var q = quizResult(t);
    return !!(q && q.score >= passMark(t));
  }

  /* ---------------- عناصر مشتركة ---------------- */
  function head(back) {
    return '<header class="topbar">' +
      (back ? '<a class="iconbtn" href="' + back + '" aria-label="رجوع">›</a>' : '<span class="mark">س</span>') +
      '<a class="brand" href="#/">' + esc(C.site.name) + "</a>" +
      '<a class="pill" href="#/journal">دفترى</a>' +
      "</header>";
  }
  function bar(pct, color) {
    return '<span class="bar"><i style="width:' + pct + "%;background:" + (color || "#16755C") + '"></i></span>';
  }
  function foot() { return '<p class="foot">' + esc(C.site.footer) + "</p>"; }

  /* ---------------- الرئيسية ---------------- */
  function viewHome() {
    var h = head("");
    h += '<section class="hero">' +
      '<p class="kicker">' + esc(C.site.tagline) + "</p>" +
      "<h1>اتعلّم تسويق<br>وأنت بتعمل</h1>" +
      "<p>" + esc(C.site.intro) + "</p>" +
      '<div class="herochips"><span>' + ar(C.tracks.length) + " مسارات</span>" +
      "<span>درس واحد = حاجة تعملها</span></div>" +
      "</section>";

    h += '<h2 class="sec">المسارات</h2><div class="tracklist">';
    for (var i = 0; i < C.tracks.length; i++) {
      var t = C.tracks[i];
      if (t.coming) {
        h += '<div class="card trackrow soon" style="--c:' + t.color + '">' +
          '<span class="tico">' + t.icon + "</span>" +
          '<span class="grow"><b>' + esc(t.title) + "</b><small>" + esc(t.blurb) + "</small></span>" +
          '<span class="tag">بيتجهّز</span></div>';
        continue;
      }
      var p = progress(t);
      h += '<a class="card trackrow" href="#/t/' + t.id + '" style="--c:' + t.color + '">' +
        '<span class="tico">' + t.icon + "</span>" +
        '<span class="grow"><b>' + esc(t.title) + "</b><small>" + esc(t.blurb) + "</small>" +
        bar(p.pct, t.color) + "</span>" +
        '<span class="tstat">' + ar(p.done) + "/" + ar(p.total) + "</span></a>";
    }
    h += "</div>";

    h += '<div class="grid trio">' +
      '<a class="card minicard" href="#/journal"><span class="gi">📓</span><b>دفترى</b><small>' + ar(DB.journal.length) + " سطر</small></a>" +
      '<a class="card minicard" href="#/games"><span class="gi">🫧</span><b>استراحة</b><small>٣ ألعاب</small></a>' +
      '<a class="card minicard" href="#/certs"><span class="gi">🎓</span><b>شهاداتى</b><small>' + ar(certCount()) + " جاهزة</small></a>" +
      "</div>";
    h += foot();
    return h;
  }

  function certCount() {
    var n = 0;
    for (var i = 0; i < C.tracks.length; i++) {
      if (!C.tracks[i].coming && certOpen(C.tracks[i])) n++;
    }
    return n;
  }

  /* ---------------- المسار ---------------- */
  function viewTrack(tid) {
    var t = findTrack(tid);
    if (!t || t.coming) return viewMissing();
    var p = progress(t);
    var h = head("#/");
    h += '<h1 class="pagetitle"><span style="color:' + t.color + '">' + t.icon + "</span> " + esc(t.title) + "</h1>";
    h += '<p class="lead">' + esc(t.blurb) + "</p>";
    h += '<div class="card block">' + bar(p.pct, t.color) +
      '<div class="rowspace"><small>' + ar(p.done) + " من " + ar(p.total) + ' خلّصتهم</small>' +
      '<small>' + (p.quizOpen ? "الاختبار مفتوح" : "الاختبار بيفتح بعد الدروس والمقالات") + "</small></div></div>";

    h += '<h2 class="sec">١ · المحاضرات</h2><div class="list">';
    for (var i = 0; i < t.lectures.length; i++) {
      var l = t.lectures[i], got = isRead(t.id, "l", l.id);
      h += '<a class="card row" href="#/t/' + t.id + "/l/" + l.id + '">' +
        '<span class="num' + (got ? " on" : "") + '">' + (got ? "✓" : ar(i + 1)) + "</span>" +
        '<span class="grow"><b>' + esc(l.title) + "</b><small>قراية " + ar(l.minutes) + " دقايق</small></span>" +
        '<span class="chev">‹</span></a>';
    }
    h += "</div>";

    h += '<h2 class="sec">٢ · المقالات</h2><div class="list">';
    var arts = t.articles || [];
    for (var j = 0; j < arts.length; j++) {
      var a = arts[j], agot = isRead(t.id, "a", a.id);
      h += '<a class="card row" href="#/t/' + t.id + "/a/" + a.id + '">' +
        '<span class="num' + (agot ? " on" : "") + '">' + (agot ? "✓" : "📄") + "</span>" +
        '<span class="grow"><b>' + esc(a.title) + "</b><small>مقال قصير</small></span>" +
        '<span class="chev">‹</span></a>';
    }
    h += "</div>";

    h += '<h2 class="sec">٣ · الاختبار</h2>';
    if (p.quizOpen) {
      var qr = quizResult(t);
      h += '<a class="card row quizrow" href="#/t/' + t.id + '/q">' +
        '<span class="num on">🎯</span>' +
        '<span class="grow"><b>' + ar(t.quiz.length) + " أسئلة، والإجابة مشروحة</b>" +
        "<small>" + (qr ? "أعلى نتيجة: " + ar(qr.score) + " من " + ar(qr.total) : "لسه ماجربتش") + "</small></span>" +
        '<span class="chev">‹</span></a>';
    } else {
      h += '<div class="card row locked"><span class="num">🔒</span>' +
        '<span class="grow"><b>الاختبار لسه مقفول</b><small>خلّص الدروس والمقالات الأول — فاضل ' +
        ar(p.total - p.done) + " عنصر</small></span></div>";
    }

    h += '<h2 class="sec">٤ · الشهادة</h2>';
    if (certOpen(t)) {
      h += '<a class="card row certrow" href="#/t/' + t.id + '/cert">' +
        '<span class="num on">🎓</span><span class="grow"><b>شهادتك جاهزة</b>' +
        "<small>فيها اسمك واسم المسار والتاريخ — تطبعها أو تحفظها PDF</small></span>" +
        '<span class="chev">‹</span></a>';
    } else {
      h += '<div class="card row locked"><span class="num">🔒</span>' +
        '<span class="grow"><b>الشهادة بعد الاختبار</b><small>لازم تجيب ' + ar(passMark(t)) +
        " من " + ar(t.quiz.length) + " صح</small></span></div>";
    }
    h += foot();
    return h;
  }

  /* ---------------- المحاضرة والمقال ---------------- */
  function blocks(list) {
    var out = "", i;
    for (i = 0; i < list.length; i++) {
      var b = list[i];
      if (b.p) out += "<p>" + esc(b.p) + "</p>";
      else if (b.h) out += '<h2 class="sub">' + esc(b.h) + "</h2>";
      else if (b.list) {
        out += '<ul class="bullets">';
        for (var k = 0; k < b.list.length; k++) out += "<li>" + esc(b.list[k]) + "</li>";
        out += "</ul>";
      } else if (b.ex) out += '<div class="ex"><b>مثال من السوق المصري</b><p>' + esc(b.ex.replace(/^مثال من السوق المصري:\s*/, "")) + "</p></div>";
      else if (b.do) out += '<div class="todo"><b>جرّب النهاردة</b><p>' + esc(b.do.replace(/^النهاردة:\s*/, "")) + "</p></div>";
    }
    return out;
  }

  function viewLecture(tid, lid) {
    var t = findTrack(tid);
    if (!t || t.coming) return viewMissing();
    var l = findLecture(t, lid);
    if (!l) return viewMissing();
    markRead(t.id, "l", l.id);
    var p = progress(t);
    var h = head("#/t/" + t.id);
    h += '<p class="crumb">' + esc(t.title) + "</p>";
    h += '<h1 class="pagetitle">' + esc(l.title) + "</h1>";
    h += '<p class="lead">قراية ' + ar(l.minutes) + " دقايق</p>";
    h += '<article class="card block read">' + blocks(l.body) + "</article>";
    h += '<div class="navrow">';
    var idx = -1, i;
    for (i = 0; i < t.lectures.length; i++) if (t.lectures[i].id === l.id) idx = i;
    if (idx > 0) h += '<a class="btn ghost" href="#/t/' + t.id + "/l/" + t.lectures[idx - 1].id + '">‹ السابق</a>';
    if (idx < t.lectures.length - 1) h += '<a class="btn" href="#/t/' + t.id + "/l/" + t.lectures[idx + 1].id + '">الدرس اللي بعده ›</a>';
    else h += '<a class="btn" href="#/t/' + t.id + '">رجعت للمسار ›</a>';
    h += "</div>";
    h += '<p class="hint">' + ar(p.done) + " من " + ar(p.total) + " خلّصتهم في المسار</p>";
    return h;
  }

  function viewArticle(tid, aid) {
    var t = findTrack(tid);
    if (!t || t.coming) return viewMissing();
    var a = findArticle(t, aid);
    if (!a) return viewMissing();
    markRead(t.id, "a", a.id);
    var h = head("#/t/" + t.id);
    h += '<p class="crumb">' + esc(t.title) + " · مقال</p>";
    h += '<h1 class="pagetitle">' + esc(a.title) + "</h1>";
    h += '<article class="card block read">' + blocks(a.body) + "</article>";
    h += '<div class="navrow"><a class="btn" href="#/t/' + t.id + '">رجعت للمسار ›</a></div>';
    return h;
  }

  /* ---------------- الاختبار ---------------- */
  var Q = null;

  function viewQuiz(tid) {
    var t = findTrack(tid);
    if (!t || t.coming) return viewMissing();
    if (!progress(t).quizOpen) return viewTrack(tid);
    Q = { tid: tid, i: 0, score: 0, picked: -1, wrong: [] };
    return paintQuiz();
  }

  function paintQuiz() {
    var t = findTrack(Q.tid);
    var q = t.quiz[Q.i];
    var h = head("#/t/" + t.id);
    h += '<div class="qtop"><span>سؤال ' + ar(Q.i + 1) + " من " + ar(t.quiz.length) + "</span>" +
      '<span>صح: ' + ar(Q.score) + "</span></div>";
    h += '<div class="qprog">' + bar(Math.round((Q.i / t.quiz.length) * 100), t.color) + "</div>";
    h += '<div class="card block qcard"><h2 class="qask">' + esc(q.q) + "</h2>";
    for (var i = 0; i < q.opts.length; i++) {
      var cls = "opt";
      if (Q.picked >= 0) {
        if (i === q.a) cls += " right";
        else if (i === Q.picked) cls += " wrong";
      }
      h += '<button class="' + cls + '" data-opt="' + i + '">' + esc(q.opts[i]) + "</button>";
    }
    if (Q.picked >= 0) {
      h += '<div class="why"><b>' + (Q.picked === q.a ? "صح ✓" : "لأ") + "</b><p>" + esc(q.why) + "</p></div>";
      h += '<button class="btn wide" data-next="1">' +
        (Q.i === t.quiz.length - 1 ? "شوف النتيجة" : "السؤال اللي بعده") + "</button>";
    }
    h += "</div>";
    return h;
  }

  function answer(k) {
    var t = findTrack(Q.tid);
    if (Q.picked >= 0) return;
    Q.picked = k;
    if (k === t.quiz[Q.i].a) Q.score++;
    app.innerHTML = paintQuiz();
  }

  function nextQ() {
    var t = findTrack(Q.tid);
    if (Q.picked < 0) return;
    if (Q.i < t.quiz.length - 1) {
      Q.i++; Q.picked = -1;
      app.innerHTML = paintQuiz();
      return;
    }
    var total = t.quiz.length, pass = Q.score >= passMark(t);
    var old = quizResult(t);
    if (!old || Q.score > old.score) DB.quiz[t.id] = { score: Q.score, total: total, date: Date.now() };
    else DB.quiz[t.id].date = Date.now();
    save();
    var h = head("#/t/" + t.id);
    h += '<div class="card block result"><div class="big">' + (pass ? "🎉" : "💪") + "</div>" +
      "<b>" + ar(Q.score) + " من " + ar(total) + "</b>" +
      "<p>" + (pass ? "عدّيت. شهادتك جاهزة." : "محتاج " + ar(passMark(t)) + " عشان الشهادة. اقرا الشرح تحت كل سؤال وارجع تاني.") + "</p>" +
      '<div class="row2">' +
      '<a class="btn ghost" href="#/t/' + t.id + '/q">جرّب تاني</a>' +
      (pass ? '<a class="btn" href="#/t/' + t.id + '/cert">افتح الشهادة</a>' : '<a class="btn" href="#/t/' + t.id + '">رجعت للمسار</a>') +
      "</div></div>";
    app.innerHTML = h;
    Q = null;
  }

  /* ---------------- الشهادة ---------------- */
  function viewCert(tid) {
    var t = findTrack(tid);
    if (!t || t.coming) return viewMissing();
    var h = head("#/t/" + t.id);
    h += '<h1 class="pagetitle">🎓 الشهادة</h1>';
    if (!certOpen(t)) {
      h += '<div class="card block soonbox"><div class="big">🔒</div><b>لسه مقفولة</b>' +
        "<p>خلّص الدروس والمقالات، وعدّي الاختبار بـ" + ar(passMark(t)) + " من " + ar(t.quiz.length) + ".</p>" +
        '<a class="btn" href="#/t/' + t.id + '">رجعت للمسار</a></div>';
      return h;
    }
    if (!DB.certs[t.id]) { DB.certs[t.id] = Date.now(); save(); }
    var q = quizResult(t);
    h += '<div class="certwrap"><div class="cert">' +
      '<div class="orn">🎓</div>' +
      '<p class="ckick">شهادة إتمام</p>' +
      '<p class="cto">تُمنح إلى</p>' +
      '<p class="cname">' + (DB.name ? esc(DB.name) : "اسمك هنا") + "</p>" +
      '<p class="cline">لإتمام <b>' + esc(t.title) + "</b></p>" +
      '<p class="cmeta">' + ar(t.lectures.length) + " محاضرات · " + ar((t.articles || []).length) + " مقالات · اختبار " +
      ar(q.score) + " من " + ar(q.total) + "</p>" +
      '<div class="csign"><span>' + esc(C.site.name) + "</span><span>التاريخ: " + dateStr(DB.certs[t.id]) + "</span></div>" +
      "</div></div>";
    if (!DB.name) {
      h += '<div class="card block"><b>اكتب اسمك على الشهادة</b>' +
        '<div class="row2"><input id="cname" class="field" maxlength="24" placeholder="اسمك">' +
        '<button class="btn" data-act="cname">حطّه</button></div>' +
        '<p id="cmsg" class="msg"></p></div>';
    }
    h += '<div class="row2 certbtns"><button class="btn" data-act="print">🖨️ اطبع / PDF</button>' +
      '<a class="btn ghost" href="#/certs">كل الشهادات</a></div>';
    return h;
  }

  function viewCerts() {
    var h = head("#/");
    h += '<h1 class="pagetitle">🎓 شهاداتى</h1>';
    h += '<p class="lead">شهادة لكل مسار تخلّصه وتعدّي اختباره.</p>';
    var any = false;
    for (var i = 0; i < C.tracks.length; i++) {
      var t = C.tracks[i];
      if (t.coming) continue;
      any = true;
      var open = certOpen(t), p = progress(t);
      if (open) {
        h += '<a class="card row certrow" href="#/t/' + t.id + '/cert"><span class="num on">🎓</span>' +
          '<span class="grow"><b>' + esc(t.title) + "</b><small>جاهزة · " + dateStr(DB.certs[t.id]) + "</small></span>" +
          '<span class="chev">‹</span></a>';
      } else {
        h += '<div class="card row locked"><span class="num">' + t.icon + "</span>" +
          '<span class="grow"><b>' + esc(t.title) + "</b><small>" + ar(p.done) + " من " + ar(p.total) + " قراية · الاختبار " +
          (quizResult(t) ? ar(quizResult(t).score) + "/" + ar(quizResult(t).total) : "لسه") + "</small>" + bar(p.pct, t.color) + "</span></div>";
      }
    }
    if (!any) h += '<div class="card block empty">لسه مفيش مسارات جاهزة.</div>';
    return h;
  }

  /* ---------------- الدفتر ---------------- */
  function viewJournal() {
    var h = head("#/");
    h += '<h1 class="pagetitle">📓 دفترى</h1>';
    h += '<p class="lead">اكتب كل أسبوع إيه اللي طبّقته من المسار، وإيه اللي اشتغل وإيه اللي لأ.</p>';
    h += '<div class="card block"><b>سطر جديد</b>' +
      '<textarea id="jtext" class="field" rows="3" maxlength="600" placeholder="الأسبوع ده جرّبت..."></textarea>' +
      '<div class="row2"><button class="btn" data-act="jadd">احفظ</button>' +
      '<span class="grow"></span><small>' + ar(DB.journal.length) + " سطر</small></div>" +
      '<p id="jmsg" class="msg"></p></div>';
    if (!DB.journal.length) {
      h += '<div class="card block empty">الدفتر فاضي. أول سطر بيبدأ من هنا.</div>';
    } else {
      h += '<div class="jlist">';
      for (var i = 0; i < DB.journal.length; i++) {
        var e = DB.journal[i];
        h += '<div class="card jrow"><div class="grow"><p>' + esc(e.x) + "</p>" +
          "<small>" + dateStr(e.t) + "</small></div>" +
          '<button class="iconbtn del" data-act="jdel" data-i="' + i + '" aria-label="امسح">✕</button></div>';
      }
      h += "</div>";
    }
    return h;
  }

  /* ---------------- الاستراحة ---------------- */
  var gridCells = {}, gridColor = 0, bubbles = 0;

  function viewGames() {
    var h = head("#/");
    h += '<h1 class="pagetitle">🫧 استراحة</h1>';
    h += '<p class="lead">بين مسار ومسار، خمس دقايق لعب. مش عليه درجات.</p>';
    h += '<div class="games">' +
      '<a class="card gamecard" href="#/game/color" style="--c:#16755C"><span class="gi">🎨</span><b>لوّن الشبكة</b><small>املا المربعات</small></a>' +
      '<a class="card gamecard" href="#/game/mandala" style="--c:#7A5C9E"><span class="gi">🌸</span><b>الماندالا</b><small>لوّن بالتناظر</small></a>' +
      '<a class="card gamecard" href="#/game/bubbles" style="--c:#2F6F8F"><span class="gi">🫧</span><b>فقاقيع</b><small>فرقع اللي تقدر عليه</small></a>' +
      "</div>";
    return h;
  }

  function palette() {
    var out = '<div class="palette">', i;
    for (i = 0; i < PALETTE.length; i++) {
      out += '<button class="sw' + (i === gridColor ? " on" : "") + '" data-act="pick" data-i="' + i +
        '" style="background:' + PALETTE[i] + '" aria-label="لون"></button>';
    }
    return out + "</div>";
  }

  function viewColor() {
    var h = head("#/games"), i;
    h += '<h1 class="pagetitle">🎨 لوّن الشبكة</h1>';
    h += '<div class="card block">' + palette() + '<div class="gamegrid">';
    for (i = 0; i < 64; i++) {
      h += '<button class="gcell" data-act="paint" data-i="' + i + '" style="background:' +
        (gridCells[i] || "#fff") + '" aria-label="مربع"></button>';
    }
    h += '</div><div class="row2"><button class="btn ghost" data-act="cleargrid">امسح الكل</button>' +
      '<span class="grow"></span><a class="btn" href="#/games">خلّصت</a></div></div>';
    return h;
  }

  function ringPath(r0, r1, a0, a1) {
    function pt(r, a) { return [(100 + r * Math.cos(a)).toFixed(2), (100 + r * Math.sin(a)).toFixed(2)]; }
    var p1 = pt(r0, a0), p2 = pt(r0, a1), p3 = pt(r1, a1), p4 = pt(r1, a0);
    return "M" + p1[0] + " " + p1[1] + "A" + r0 + " " + r0 + " 0 0 1 " + p2[0] + " " + p2[1] +
      "L" + p3[0] + " " + p3[1] + "A" + r1 + " " + r1 + " 0 0 0 " + p4[0] + " " + p4[1] + "Z";
  }

  function viewMandala() {
    var N = 12, rings = [[30, 44], [46, 60], [62, 76], [78, 92]];
    var svg = '<svg class="mand" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="100" cy="100" r="96" fill="#fff" stroke="#E6DFD0"/>';
    for (var r = 0; r < rings.length; r++) {
      for (var k = 0; k < N; k++) {
        var a0 = (k * 2 * Math.PI) / N, a1 = ((k + 1) * 2 * Math.PI) / N;
        var i = r * N + k, mir = r * N + (N - 1 - k);
        svg += '<path d="' + ringPath(rings[r][0], rings[r][1], a0, a1) + '" fill="#fff" stroke="#E6DFD0"' +
          ' stroke-width="1" data-act="petal" data-i="' + i + '" data-mir="' + mir + '"/>';
      }
    }
    svg += '<circle cx="100" cy="100" r="26" fill="#FAF6EC" stroke="#E6DFD0"/></svg>';
    var h = head("#/games");
    h += '<h1 class="pagetitle">🌸 الماندالا</h1>';
    h += '<p class="lead">دوس على أي جزء، وهيتلوّن هو والجزء المقابل ليه.</p>';
    h += '<div class="card block">' + palette() + svg +
      '<div class="row2"><button class="btn ghost" data-act="clearmand">امسح الكل</button>' +
      '<span class="grow"></span><a class="btn" href="#/games">خلّصت</a></div></div>';
    return h;
  }

  function viewBubbles() {
    var h = head("#/games"), i;
    h += '<h1 class="pagetitle">🫧 فقاقيع</h1>';
    h += '<p class="lead">دوس على الفقاعة تفرقع.</p>';
    h += '<div class="card block"><div class="bubfield">';
    for (i = 0; i < 24; i++) {
      var size = 36 + Math.floor(Math.random() * 26);
      h += '<button class="bub" data-act="pop" style="width:' + size + "px;height:" + size + "px;left:" +
        (4 + Math.random() * 82).toFixed(1) + "%;top:" + (4 + Math.random() * 76).toFixed(1) +
        "%;animation-duration:" + (4 + Math.random() * 5).toFixed(1) + "s;animation-delay:-" +
        (Math.random() * 5).toFixed(1) + 's" aria-label="فقاعة"></button>';
    }
    h += '</div><div class="row2"><b id="bscore">' + ar(bubbles) + " من ٢٤</b>" +
      '<span class="grow"></span><button class="btn ghost" data-act="bubagain">من الأول</button>' +
      '<a class="btn" href="#/games">خلّصت</a></div></div>';
    return h;
  }

  function viewMissing() {
    return head("#/") + '<div class="card block soonbox"><div class="big">🧭</div>' +
      "<b>الصفحة دي مش موجودة</b><p>يمكن اللينك قديم.</p>" +
      '<a class="btn" href="#/">الرئيسية</a></div>';
  }

  /* ---------------- الراوتر ---------------- */
  function route() {
    var parts;
    if (!location.hash && window.SOOQ_START) parts = ["t", window.SOOQ_START];
    else parts = location.hash.replace(/^#\/?/, "").split("/").filter(function (x) { return !!x; });
    window.scrollTo(0, 0);
    var p0 = parts[0] || "", html;
    if (!p0) html = viewHome();
    else if (p0 === "t") {
      var p1 = parts[1], p2 = parts[2], p3 = parts[3];
      if (p2 === "l") html = viewLecture(p1, p3);
      else if (p2 === "a") html = viewArticle(p1, p3);
      else if (p2 === "q") { app.innerHTML = ""; html = viewQuiz(p1); }
      else if (p2 === "cert") html = viewCert(p1);
      else html = viewTrack(p1);
    }
    else if (p0 === "journal") html = viewJournal();
    else if (p0 === "certs") html = viewCerts();
    else if (p0 === "games") html = viewGames();
    else if (p0 === "game") html = parts[1] === "color" ? viewColor() : parts[1] === "mandala" ? viewMandala() : viewBubbles();
    else html = viewMissing();
    if (typeof html === "string") app.innerHTML = html;
  }

  /* ---------------- الأحداث ---------------- */
  document.addEventListener("click", function (e) {
    var el = e.target;
    while (el && el !== document.body && !el.getAttribute) el = el.parentNode;
    var node = e.target;
    while (node && node !== document.body && !(node.getAttribute && node.getAttribute("data-act") && node.tagName === "BUTTON")) node = node.parentNode;
    var opt = e.target;
    while (opt && opt !== document.body && !(opt.getAttribute && opt.getAttribute("data-opt"))) opt = opt.parentNode;
    if (opt && opt.getAttribute && opt.getAttribute("data-opt")) { answer(+opt.getAttribute("data-opt")); return; }
    var nx = e.target;
    while (nx && nx !== document.body && !(nx.getAttribute && nx.getAttribute("data-next"))) nx = nx.parentNode;
    if (nx && nx.getAttribute && nx.getAttribute("data-next")) { nextQ(); return; }
    if (!node || !node.getAttribute) return;
    var a = node.getAttribute("data-act");
    if (a === "print") { window.print(); return; }
    if (a === "cname") {
      var inp = document.getElementById("cname");
      var n = (inp && inp.value || "").replace(/^\s+|\s+$/g, "");
      if (n.length < 2) { var m = document.getElementById("cmsg"); if (m) m.textContent = "اكتب اسم من حرفين على الأقل."; return; }
      DB.name = n; save(); route(); return;
    }
    if (a === "jadd") {
      var t = document.getElementById("jtext");
      var v = (t && t.value || "").replace(/^\s+|\s+$/g, "");
      if (v.length < 3) { var m2 = document.getElementById("jmsg"); if (m2) m2.textContent = "اكتب سطر واحد على الأقل."; return; }
      DB.journal.unshift({ t: Date.now(), x: v.substring(0, 600) });
      if (DB.journal.length > 200) DB.journal.length = 200;
      save(); route();
      var m3 = document.getElementById("jmsg"); if (m3) m3.textContent = "اتكتب ✓";
      return;
    }
    if (a === "jdel") { DB.journal.splice(+node.getAttribute("data-i"), 1); save(); route(); return; }
    if (a === "pick") {
      gridColor = +node.getAttribute("data-i");
      var sws = document.querySelectorAll(".sw"), i;
      for (i = 0; i < sws.length; i++) sws[i].className = "sw";
      node.className = "sw on";
      return;
    }
    if (a === "paint") { gridCells[+node.getAttribute("data-i")] = PALETTE[gridColor]; node.style.background = PALETTE[gridColor]; return; }
    if (a === "cleargrid") { gridCells = {}; route(); return; }
    if (a === "petal") {
      var col = PALETTE[gridColor];
      node.setAttribute("fill", col);
      var mir = document.querySelector('[data-i="' + node.getAttribute("data-mir") + '"]');
      if (mir) mir.setAttribute("fill", col);
      return;
    }
    if (a === "clearmand") { route(); return; }
    if (a === "pop") {
      if (node.getAttribute("data-gone")) return;
      node.setAttribute("data-gone", "1");
      node.style.display = "none";
      bubbles++;
      var sc = document.getElementById("bscore");
      if (sc) sc.textContent = ar(bubbles) + " من ٢٤";
      return;
    }
    if (a === "bubagain") { bubbles = 0; route(); return; }
  });

  window.addEventListener("hashchange", route);

  /* ---------------- تشغيل ---------------- */
  document.title = C.site.name + " — " + C.site.tagline;
  route();
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
