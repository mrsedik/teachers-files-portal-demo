/* Teachers files portal — demo UI.
 * Two screens: the public upload form teachers use, and the office dashboard.
 * All data comes from store.js (this browser only). No network calls anywhere. */
(function () {
  'use strict';

  var ADMIN_PASSWORD = 'demo1234';      // demo only; the real build checks a server-side code
  var SESSION = 'tfp_admin_session';
  var state = { view: 'upload', grade: '', subject: '', status: '', range: 'today', q: '' };

  /* ---------------- helpers ---------------- */
  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    var t = el('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function fmtTime(iso) {
    var d = new Date(iso);
    return d.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit' }) + ' · ' +
      d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  }
  function fmtSize(bytes) {
    if (!bytes) return '';
    return (bytes / 1024).toFixed(0) + ' ك.ب';
  }
  function sameDay(iso, dateStr) {
    var d = new Date(iso);
    var s = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return s === dateStr;
  }
  function isAuthed() {
    try { return sessionStorage.getItem(SESSION) === '1'; } catch (e) { return false; }
  }

  /* ---------------- router ---------------- */
  function show(view) {
    state.view = view;
    var tabs = document.querySelectorAll('#tabs .tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('active', tabs[i].getAttribute('data-view') === view);
    }
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    if (state.view === 'admin') renderAdmin();
    else renderUpload();
  }

  /* ---------------- upload form ---------------- */
  function renderUpload() {
    var options = function (list, selected) {
      return list.map(function (v) {
        return '<option' + (v === selected ? ' selected' : '') + '>' + esc(v) + '</option>';
      }).join('');
    };
    el('view').innerHTML =
      '<div class="card">' +
        '<h2 class="title">ارفع الملف اللي محتاج تطبعه</h2>' +
        '<p class="sub">اختار اسمك والصف والمادة، حدّد عدد النسخ، وارفع الملف. المكتب بيطبع ويوصل للفصل.</p>' +
        '<form id="up-form" onsubmit="App.submitUpload(event)">' +
          '<div class="grid two">' +
            '<div class="field"><label for="f-teacher">اسم المدرّس</label>' +
              '<select id="f-teacher" required><option value="">اختار...</option>' + options(Store.TEACHERS, '') + '</select></div>' +
            '<div class="field"><label for="f-grade">الصف</label>' +
              '<select id="f-grade" required><option value="">اختار...</option>' + options(Store.GRADES, '') + '</select></div>' +
            '<div class="field"><label for="f-subject">المادة</label>' +
              '<select id="f-subject" required><option value="">اختار...</option>' + options(Store.SUBJECTS, '') + '</select></div>' +
            '<div class="field"><label for="f-copies">عدد النسخ</label>' +
              '<input id="f-copies" type="number" min="1" max="500" value="30" required>' +
              '<div class="hint">عدد الأوراق اللي هتتطبع، مش عدد الصفحات.</div></div>' +
          '</div>' +
          '<div class="field">' +
            '<label>الملف</label>' +
            '<label class="drop" id="drop">' +
              '<input id="f-file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png">' +
              '<strong id="drop-title">اسحب الملف هنا أو اضغط للاختيار</strong>' +
              '<span id="drop-sub">PDF أو Word أو PowerPoint أو صورة — حتى 20 ميجا</span>' +
            '</label>' +
          '</div>' +
          '<div class="field"><label for="f-note">ملاحظات (اختياري)</label>' +
            '<textarea id="f-note" placeholder="مثال: ورقة A4، وجهين، أو سلّمها لي في الحصة الأولى"></textarea></div>' +
          '<div class="btn-row"><button class="btn" id="up-btn" type="submit">إرسال للطباعة</button></div>' +
        '</form>' +
      '</div>' +
      '<div class="card">' +
        '<h2 class="title">إزاي بتشتغل؟</h2>' +
        '<div class="grid three" style="margin-top:12px">' +
          '<div><b>١. ترفع</b><p class="muted">تختار اسمك والصف والمادة وتحدد عدد النسخ.</p></div>' +
          '<div><b>٢. المكتب بيطبع</b><p class="muted">الملفات بتتجمع في لوحة التحكم مع عدد النسخ المطلوب.</p></div>' +
          '<div><b>٣. توصلك</b><p class="muted">الطباعة بتتعلّم في اللوحة، والإجمالي اليومي بيتحسب تلقائي.</p></div>' +
        '</div>' +
      '</div>';

    var input = el('f-file');
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      var drop = el('drop');
      if (!f) {
        el('drop-title').textContent = 'اسحب الملف هنا أو اضغط للاختيار';
        el('drop-sub').textContent = 'PDF أو Word أو PowerPoint أو صورة — حتى 20 ميجا';
        drop.classList.remove('has-file');
        return;
      }
      el('drop-title').innerHTML = '<span class="file-name">' + esc(f.name) + '</span>';
      el('drop-sub').textContent = fmtSize(f.size) + ' — اضغط لتغيير الملف';
      drop.classList.add('has-file');
    });
  }

  function submitUpload(e) {
    e.preventDefault();
    var teacher = el('f-teacher').value;
    var grade = el('f-grade').value;
    var subject = el('f-subject').value;
    var copies = parseInt(el('f-copies').value, 10);
    var file = el('f-file').files && el('f-file').files[0];
    var note = el('f-note').value.trim();

    if (!teacher || !grade || !subject) { toast('كمّل بيانات المدرّس والصف والمادة'); return; }
    if (!copies || copies < 1) { toast('اكتب عدد النسخ'); return; }
    if (!file) { toast('اختار الملف الأول'); return; }
    if (file.size > 20 * 1024 * 1024) { toast('الملف أكبر من 20 ميجا'); return; }

    var btn = el('up-btn');
    btn.disabled = true;
    btn.textContent = 'بيتم الرفع...';

    var record = {
      teacher: teacher, grade: grade, subject: subject, copies: copies,
      fileName: file.name, fileSize: file.size, fileType: file.type,
      note: note, at: new Date().toISOString(), status: 'new'
    };

    // The demo keeps small files in the browser so the office view can preview them.
    if (file.size <= 300 * 1024) {
      var reader = new FileReader();
      reader.onload = function () {
        record.data = String(reader.result).slice(0, 400000);
        finish();
      };
      reader.onerror = finish;
      reader.readAsDataURL(file);
    } else {
      finish();
    }

    function finish() {
      var saved = Store.addUpload(record);
      el('view').innerHTML =
        '<div class="card done-card">' +
          '<div class="tick">✓</div>' +
          '<h2>تم استلام الملف</h2>' +
          '<p>' + esc(saved.fileName) + ' — ' + saved.copies + ' نسخة — ' + esc(saved.grade) + ' / ' + esc(saved.subject) + '</p>' +
          '<div class="ref">' + esc(saved.id) + '</div>' +
          '<p class="muted" style="margin-top:14px">احتفظ بالكود ده لو حصل استفسار عن الطباعة.</p>' +
          '<div class="btn-row" style="justify-content:center;margin-top:16px">' +
            '<button class="btn ghost" onclick="App.show(\'upload\')">رفع ملف تاني</button>' +
            '<button class="btn" onclick="App.show(\'admin\')">لوحة التحكم</button>' +
          '</div>' +
        '</div>';
    }
  }

  /* ---------------- admin ---------------- */
  function renderAdmin() {
    if (!isAuthed()) return renderLogin();

    var all = Store.data().uploads;
    var today = Store.today();
    var todayRows = all.filter(function (u) { return sameDay(u.at, today); });
    var copiesToday = todayRows.reduce(function (n, u) { return n + (u.copies || 0); }, 0);
    var pending = all.filter(function (u) { return u.status === 'new'; }).length;

    var rows = filterRows(all);

    var gradeOptions = Store.GRADES.map(function (g) {
      return '<option value="' + esc(g) + '"' + (state.grade === g ? ' selected' : '') + '>' + esc(g) + '</option>';
    }).join('');
    var subjectOptions = Store.SUBJECTS.map(function (s) {
      return '<option value="' + esc(s) + '"' + (state.subject === s ? ' selected' : '') + '>' + esc(s) + '</option>';
    }).join('');

    el('view').innerHTML =
      '<div class="stats">' +
        '<div class="stat"><b>' + todayRows.length + '</b><span>ملفات النهاردة</span></div>' +
        '<div class="stat"><b>' + copiesToday + '</b><span>نسخ مطلوبة النهاردة</span></div>' +
        '<div class="stat"><b>' + pending + '</b><span>في انتظار الطباعة</span></div>' +
        '<div class="stat"><b>' + all.length + '</b><span>إجمالي الملفات</span></div>' +
      '</div>' +
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<div><h2 class="title">الملفات المرفوعة</h2><p class="sub" style="margin-bottom:0">' + rows.length + ' ملف في الفلتر الحالي</p></div>' +
          '<div class="btn-row">' +
            '<button class="btn ghost small" onclick="App.exportCsv()">تصدير CSV</button>' +
            '<button class="btn ghost small" onclick="App.logout()">خروج</button>' +
          '</div>' +
        '</div>' +
        '<div class="filters" style="margin-top:16px">' +
          '<div class="field"><label>الفترة</label><select id="f-range" onchange="App.filter(\'range\',this.value)">' +
            opt('today', 'النهاردة', state.range) + opt('week', 'آخر ٧ أيام', state.range) + opt('all', 'كل الفترة', state.range) +
          '</select></div>' +
          '<div class="field"><label>الصف</label><select id="f-fgrade" onchange="App.filter(\'grade\',this.value)">' +
            '<option value="">كل الصفوف</option>' + gradeOptions + '</select></div>' +
          '<div class="field"><label>المادة</label><select id="f-fsubject" onchange="App.filter(\'subject\',this.value)">' +
            '<option value="">كل المواد</option>' + subjectOptions + '</select></div>' +
          '<div class="field"><label>الحالة</label><select id="f-fstatus" onchange="App.filter(\'status\',this.value)">' +
            opt('', 'الكل', state.status) + opt('new', 'في الانتظار', state.status) + opt('printed', 'تم الطباعة', state.status) +
          '</select></div>' +
          '<div class="field" style="flex:1"><label>بحث</label>' +
            '<input id="f-q" type="text" placeholder="اسم المدرّس أو اسم الملف" value="' + esc(state.q) + '" oninput="App.search(this.value)"></div>' +
        '</div>' +
        table(rows) +
      '</div>' +
      '<div class="card">' +
        '<h2 class="title">توزيع نسخ النهاردة على الصفوف</h2>' +
        '<p class="sub">إجمالي النسخ المطلوبة لكل صف في تاريخ ' + today + '</p>' +
        gradeTotals(todayRows) +
      '</div>';
  }

  function opt(value, label, current) {
    return '<option value="' + esc(value) + '"' + (String(current) === String(value) ? ' selected' : '') + '>' + esc(label) + '</option>';
  }

  function filterRows(all) {
    var today = Store.today();
    return all.filter(function (u) {
      if (state.range === 'today' && !sameDay(u.at, today)) return false;
      if (state.range === 'week') {
        var days = (Date.now() - new Date(u.at).getTime()) / 86400000;
        if (days > 7) return false;
      }
      if (state.grade && u.grade !== state.grade) return false;
      if (state.subject && u.subject !== state.subject) return false;
      if (state.status && u.status !== state.status) return false;
      if (state.q) {
        var q = state.q.toLowerCase();
        if ((u.teacher + ' ' + u.fileName).toLowerCase().indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function table(rows) {
    if (!rows.length) {
      return '<div class="empty"><b>مفيش ملفات في الفلتر ده</b>غيّر الفترة أو الصف، أو استنى المدرسين يرفعوا.</div>';
    }
    var html = '<div class="table-wrap"><table><thead><tr>' +
      '<th>الكود</th><th>المدرّس</th><th>الصف</th><th>المادة</th><th>الملف</th>' +
      '<th>النسخ</th><th>الوقت</th><th>الحالة</th><th></th></tr></thead><tbody>';
    rows.forEach(function (u) {
      html += '<tr>' +
        '<td class="num">' + esc(u.id) + '</td>' +
        '<td>' + esc(u.teacher) + '</td>' +
        '<td>' + esc(u.grade) + '</td>' +
        '<td>' + esc(u.subject) + '</td>' +
        '<td>' + esc(u.fileName) + (u.note ? '<div class="muted">' + esc(u.note) + '</div>' : '') + '</td>' +
        '<td class="num">' + u.copies + '</td>' +
        '<td>' + fmtTime(u.at) + '</td>' +
        '<td><span class="badge ' + (u.status === 'printed' ? 'printed' : 'new') + '">' +
          (u.status === 'printed' ? 'تم الطباعة' : 'في الانتظار') + '</span></td>' +
        '<td>' + (u.status === 'printed'
          ? '<button class="btn ghost small" onclick="App.mark(\'' + u.id + '\',\'new\')">إرجاع</button>'
          : '<button class="btn small" onclick="App.mark(\'' + u.id + '\',\'printed\')">تم الطباعة</button>') + '</td>' +
        '</tr>';
    });
    return html + '</tbody></table></div>';
  }

  function gradeTotals(rows) {
    var map = {};
    rows.forEach(function (u) { map[u.grade] = (map[u.grade] || 0) + u.copies; });
    var keys = Object.keys(map);
    if (!keys.length) return '<div class="empty">مفيش نسخ مسجّلة النهاردة.</div>';
    var html = '<div class="table-wrap"><table><thead><tr><th>الصف</th><th>عدد الملفات</th><th>إجمالي النسخ</th></tr></thead><tbody>';
    var files = {};
    rows.forEach(function (u) { files[u.grade] = (files[u.grade] || 0) + 1; });
    Store.GRADES.forEach(function (g) {
      if (!map[g]) return;
      html += '<tr><td>' + esc(g) + '</td><td class="num">' + files[g] + '</td><td class="num">' + map[g] + '</td></tr>';
    });
    var total = rows.reduce(function (n, u) { return n + u.copies; }, 0);
    html += '<tr><td><b>الإجمالي</b></td><td class="num"><b>' + rows.length + '</b></td><td class="num"><b>' + total + '</b></td></tr>';
    return html + '</tbody></table></div>';
  }

  function renderLogin() {
    el('view').innerHTML =
      '<div class="card login-card">' +
        '<h2 class="title">لوحة تحكم المكتب</h2>' +
        '<p class="sub">بكلمة السر بس. المدرسين مش بيدخلوا هنا.</p>' +
        '<form onsubmit="App.login(event)">' +
          '<div class="field"><label for="ad-pass">كلمة السر</label>' +
            '<input id="ad-pass" type="password" autocomplete="current-password" required></div>' +
          '<button class="btn" type="submit" style="width:100%">دخول</button>' +
        '</form>' +
        '<p class="muted" style="margin-top:14px;text-align:center">نسخة عرض — كلمة السر: <b>demo1234</b></p>' +
      '</div>';
  }

  /* ---------------- actions ---------------- */
  var searchTimer = null;

  window.App = {
    show: show,
    submitUpload: submitUpload,

    login: function (e) {
      e.preventDefault();
      var pass = el('ad-pass').value;
      if (pass !== ADMIN_PASSWORD) { toast('كلمة السر غلط'); return; }
      try { sessionStorage.setItem(SESSION, '1'); } catch (err) {}
      render();
    },

    logout: function () {
      try { sessionStorage.removeItem(SESSION); } catch (e) {}
      render();
    },

    filter: function (key, value) {
      state[key] = value;
      render();
    },

    search: function (value) {
      state.q = value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        var focus = document.activeElement && document.activeElement.id;
        render();
        if (focus === 'f-q') {
          var input = el('f-q');
          if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
        }
      }, 250);
    },

    mark: function (id, status) {
      Store.setStatus(id, status);
      render();
      toast(status === 'printed' ? 'اتعلّم كتم الطباعة' : 'رجع للانتظار');
    },

    exportCsv: function () {
      var rows = filterRows(Store.data().uploads);
      var header = ['الكود', 'المدرّس', 'الصف', 'المادة', 'الملف', 'النسخ', 'الوقت', 'الحالة', 'ملاحظات'];
      var lines = [header.join(',')];
      rows.forEach(function (u) {
        lines.push([u.id, u.teacher, u.grade, u.subject, u.fileName, u.copies,
          new Date(u.at).toLocaleString('ar-EG'), u.status === 'printed' ? 'تم الطباعة' : 'في الانتظار',
          (u.note || '').replace(/[\r\n]+/g, ' ')].map(function (v) {
          return '"' + String(v).replace(/"/g, '""') + '"';
        }).join(','));
      });
      var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'files-' + Store.today() + '.csv';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }
  };

  /* ---------------- boot ---------------- */
  Store.init(Demo.seed);
  render();
})();
