/* Data layer for the demo.
 * Everything lives in this browser's localStorage: no server, no Google Drive,
 * no Sheets, no API keys. Clear the browser data and the demo starts over. */
(function () {
  'use strict';

  var KEY = 'tfp_demo_v1';

  var GRADES = ['FS1', 'FS2', 'Year 1', 'Year 2', 'Year 3', 'Year 4'];
  var SUBJECTS = [
    'Arabic', 'English', 'Maths', 'Science', 'ICT', 'Religion',
    'Social Studies', 'French', 'Art', 'PE', 'Music', 'Discovery',
    'Global Perspectives', 'Life Skills'
  ];
  var TEACHERS = [
    'أ. أحمد', 'أ. منى', 'أ. سارة', 'أ. خالد', 'أ. هدى', 'أ. محمود',
    'أ. نور', 'أ. إيمان', 'أ. ياسر', 'أ. رشا', 'أ. عمرو', 'أ. دينا'
  ];

  function blank() {
    return { uploads: [], seq: 1000 };
  }

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.uploads)) return null;
      return data;
    } catch (e) { return null; }
  }

  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {
      // Quota hit: drop stored file bodies, keep the records.
      data.uploads.forEach(function (u) { delete u.data; });
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e2) {}
    }
  }

  window.Store = {
    GRADES: GRADES,
    SUBJECTS: SUBJECTS,
    TEACHERS: TEACHERS,

    ready: function () { return !!read(); },

    init: function (seeder) {
      var data = read();
      if (!data) {
        data = blank();
        if (seeder) data = seeder(data);
        write(data);
      }
      return data;
    },

    data: function () { return read() || blank(); },

    save: function (data) { write(data); return data; },

    addUpload: function (u) {
      var data = this.data();
      data.seq = (data.seq || 1000) + 1;
      u.id = 'UP-' + data.seq;
      data.uploads.unshift(u);
      write(data);
      return u;
    },

    setStatus: function (id, status) {
      var data = this.data();
      data.uploads.forEach(function (u) { if (u.id === id) u.status = status; });
      write(data);
    },

    remove: function (id) {
      var data = this.data();
      data.uploads = data.uploads.filter(function (u) { return u.id !== id; });
      write(data);
    },

    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
    },

    today: function () {
      var d = new Date();
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
  };

  function pad(n) { return String(n).padStart(2, '0'); }
})();
