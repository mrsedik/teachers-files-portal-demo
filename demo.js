/* Sample data for the demo. Every record below is invented: fake teachers,
 * fake file names, no real school, no real pupils. It is created in the
 * visitor's own browser the first time the page opens. */
(function () {
  'use strict';

  function iso(daysAgo, hour, minute) {
    var d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute || 0, 0, 0);
    return d.toISOString();
  }

  var SEED = [
    { teacher: 'أ. منى', grade: 'Year 2', subject: 'Maths', copies: 32, fileName: 'ورقة-تدريبات-جمع.pdf', fileSize: 284000, note: 'نسختين لكل طالب', at: iso(0, 7, 10), status: 'new' },
    { teacher: 'أ. أحمد', grade: 'Year 4', subject: 'Science', copies: 28, fileName: 'مراجعة-الوحدة-الرابعة.pdf', fileSize: 512000, note: '', at: iso(0, 7, 24), status: 'new' },
    { teacher: 'أ. سارة', grade: 'FS1', subject: 'Art', copies: 20, fileName: 'رسم-وتلوين.pdf', fileSize: 190000, note: 'ورق A4', at: iso(0, 6, 52), status: 'new' },
    { teacher: 'أ. خالد', grade: 'Year 3', subject: 'English', copies: 30, fileName: 'worksheet-unit3.pdf', fileSize: 341000, note: '', at: iso(0, 6, 41), status: 'new' },
    { teacher: 'أ. هدى', grade: 'Year 1', subject: 'Arabic', copies: 26, fileName: 'حروف-ومدود.pdf', fileSize: 220000, note: '', at: iso(0, 6, 30), status: 'new' },
    { teacher: 'أ. محمود', grade: 'Year 4', subject: 'Maths', copies: 34, fileName: 'امتحان-قصير-كسور.pdf', fileSize: 198000, note: 'سرّي — يتوزع في الحصة', at: iso(0, 6, 12), status: 'new' },
    { teacher: 'أ. نور', grade: 'FS2', subject: 'Discovery', copies: 22, fileName: 'أنشطة-الحواس.pdf', fileSize: 156000, note: '', at: iso(1, 7, 5), status: 'printed' },
    { teacher: 'أ. إيمان', grade: 'Year 2', subject: 'Religion', copies: 25, fileName: 'سورة-قصار.pdf', fileSize: 174000, note: '', at: iso(1, 6, 48), status: 'printed' },
    { teacher: 'أ. ياسر', grade: 'Year 3', subject: 'ICT', copies: 18, fileName: 'typing-practice.pdf', fileSize: 132000, note: '', at: iso(1, 6, 22), status: 'printed' },
    { teacher: 'أ. رشا', grade: 'Year 1', subject: 'English', copies: 24, fileName: 'phonics-a-e.pdf', fileSize: 205000, note: '', at: iso(1, 6, 9), status: 'printed' },
    { teacher: 'أ. عمرو', grade: 'Year 4', subject: 'Social Studies', copies: 30, fileName: 'خريطة-مصر.pdf', fileSize: 620000, note: 'ملوّن لو متاح', at: iso(2, 7, 2), status: 'printed' },
    { teacher: 'أ. دينا', grade: 'FS2', subject: 'Music', copies: 16, fileName: 'كلمات-أنشودة.pdf', fileSize: 98000, note: '', at: iso(2, 6, 44), status: 'printed' }
  ];

  window.Demo = {
    seed: function (data) {
      data.uploads = SEED.map(function (s, i) {
        return {
          id: 'UP-' + (1000 + SEED.length - i),
          teacher: s.teacher,
          grade: s.grade,
          subject: s.subject,
          copies: s.copies,
          fileName: s.fileName,
          fileSize: s.fileSize,
          note: s.note,
          at: s.at,
          status: s.status
        };
      });
      data.seq = 1000 + SEED.length;
      return data;
    },
    reset: function () {
      Store.reset();
      location.reload();
    }
  };
})();
