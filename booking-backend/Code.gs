/**
 * Workflow Audit call booking — Google Apps Script web app.
 * Runs under Aditya's Google account. When a visitor books on the portfolio:
 *   1. checks the slot is still free in Google Calendar,
 *   2. creates the calendar event (with a Google Meet link when available),
 *   3. emails Aditya the booking details.
 * GET  ?action=slots&date=YYYY-MM-DD  -> free slots for that day (used by the form)
 * POST {name, email, ...}             -> books the slot
 * Setup steps: see SETUP.md in this folder.
 */

var CONFIG = {
  OWNER_EMAIL: 'aditya.totade@gmail.com',   // where booking emails go
  CALENDAR_ID: 'primary',                   // your main Google Calendar
  TIMEZONE: 'Asia/Kolkata',
  SLOT_MINUTES: 30,                         // length of each call
  DAY_START: '11:00',                       // first slot (IST)
  DAY_END: '19:00',                         // last slot must end by this time (IST)
  WORK_DAYS: [1, 2, 3, 4, 5, 6],            // 0=Sun ... 6=Sat
  MIN_NOTICE_HOURS: 12,                     // no bookings sooner than this
  MAX_DAYS_AHEAD: 30,
  INVITE_VISITOR: true,                     // send the visitor a calendar invite
  MAX_BOOKINGS_PER_EMAIL_PER_DAY: 3         // basic spam guard
};

// Must match the service dropdown in index.html exactly.
var SERVICES = [
  'Business Analysis & Process Improvement',
  'AI Integration & Business Automation',
  'Zoho CRM & Zoho One Implementation',
  'Data Analytics & Power BI',
  'Market Research & Business Strategy',
  'Not sure yet - help me decide'
];

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'slots') return json_(slotsFor_(p.date));
  return json_({ ok: true, service: 'booking', timezone: CONFIG.TIMEZONE });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true });              // honeypot filled: silently ignore bots
    var err = validate_(d);
    if (err) return json_({ ok: false, error: err });

    var cache = CacheService.getScriptCache();
    var key = 'n_' + d.email.toLowerCase();
    var count = Number(cache.get(key) || 0);
    if (count >= CONFIG.MAX_BOOKINGS_PER_EMAIL_PER_DAY) {
      return json_({ ok: false, error: 'Too many bookings from this email today. Please write to ' + CONFIG.OWNER_EMAIL + '.' });
    }

    lock.waitLock(20000);                                    // one booking at a time: no double-booking
    var start = toDate_(d.date, d.time);
    var end = new Date(start.getTime() + CONFIG.SLOT_MINUTES * 60000);
    if (slotsFor_(d.date).slots.indexOf(d.time) === -1) {
      return json_({ ok: false, error: 'That slot was just taken. Please pick another time.' });
    }

    var title = 'Workflow Audit call: ' + d.name + ' (' + d.service + ')';
    var desc = [
      'Booked via the portfolio website.',
      '',
      'Name: ' + d.name,
      'Email: ' + d.email,
      'Phone: ' + (d.phone || '-'),
      'Company: ' + (d.company || '-'),
      'Service: ' + d.service,
      '',
      'What is costing them the most time:',
      d.notes || '-'
    ].join('\n');

    var event = createEvent_(title, desc, start, end, d.email);
    var when = Utilities.formatDate(start, CONFIG.TIMEZONE, "EEE d MMM yyyy, HH:mm") + ' IST';

    MailApp.sendEmail({
      to: CONFIG.OWNER_EMAIL,
      replyTo: d.email,
      subject: 'New call booked: ' + d.name + ', ' + when,
      body: 'A Workflow Audit call has been booked and added to your calendar.\n\nWhen: ' + when +
            ' (' + CONFIG.SLOT_MINUTES + ' min)\n' + (event.meet ? 'Meet: ' + event.meet + '\n' : '') + '\n' + desc
    });

    cache.put(key, String(count + 1), 86400);
    return json_({ ok: true, when: when, meet: event.meet || '' });
  } catch (x) {
    return json_({ ok: false, error: 'Booking failed on the server. Please email ' + CONFIG.OWNER_EMAIL + '.' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

/* ---------- helpers ---------- */

function slotsFor_(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return { ok: false, slots: [], error: 'Bad date' };
  var dayStart = toDate_(dateStr, CONFIG.DAY_START);
  var dayEnd = toDate_(dateStr, CONFIG.DAY_END);
  var weekday = Number(Utilities.formatDate(dayStart, CONFIG.TIMEZONE, 'u')) % 7;  // u: 1=Mon..7=Sun
  var now = new Date();
  var earliest = new Date(now.getTime() + CONFIG.MIN_NOTICE_HOURS * 3600000);
  var latest = new Date(now.getTime() + CONFIG.MAX_DAYS_AHEAD * 86400000);
  if (CONFIG.WORK_DAYS.indexOf(weekday) === -1 || dayStart > latest) return { ok: true, date: dateStr, slots: [] };

  var busy = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID).getEvents(dayStart, dayEnd)
    .filter(function (ev) { return ev.getTransparency ? String(ev.getTransparency()) !== 'TRANSPARENT' : true; })
    .map(function (ev) { return [ev.getStartTime().getTime(), ev.getEndTime().getTime()]; });

  var slots = [];
  for (var t = dayStart.getTime(); t + CONFIG.SLOT_MINUTES * 60000 <= dayEnd.getTime(); t += CONFIG.SLOT_MINUTES * 60000) {
    var s = t, e = t + CONFIG.SLOT_MINUTES * 60000;
    if (s < earliest.getTime()) continue;
    var clash = busy.some(function (b) { return s < b[1] && e > b[0]; });
    if (!clash) slots.push(Utilities.formatDate(new Date(s), CONFIG.TIMEZONE, 'HH:mm'));
  }
  return { ok: true, date: dateStr, timezone: CONFIG.TIMEZONE, slots: slots };
}

function createEvent_(title, desc, start, end, guest) {
  // Advanced Calendar service (adds a Google Meet link) if enabled; plain CalendarApp otherwise.
  if (typeof Calendar !== 'undefined') {
    var res = Calendar.Events.insert({
      summary: title,
      description: desc,
      start: { dateTime: start.toISOString(), timeZone: CONFIG.TIMEZONE },
      end: { dateTime: end.toISOString(), timeZone: CONFIG.TIMEZONE },
      attendees: CONFIG.INVITE_VISITOR ? [{ email: guest }] : [],
      reminders: { useDefault: true },
      conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } }
    }, CONFIG.CALENDAR_ID, { conferenceDataVersion: 1, sendUpdates: CONFIG.INVITE_VISITOR ? 'all' : 'none' });
    return { meet: res.hangoutLink || '' };
  }
  var opts = { description: desc };
  if (CONFIG.INVITE_VISITOR) { opts.guests = guest; opts.sendInvites = true; }
  CalendarApp.getCalendarById(CONFIG.CALENDAR_ID).createEvent(title, start, end, opts);
  return { meet: '' };
}

function validate_(d) {
  if (!d.name || String(d.name).trim().length < 2) return 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '')) return 'Please enter a valid email.';
  if (SERVICES.indexOf(d.service) === -1) return 'Please choose a service.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '') || !/^\d{2}:\d{2}$/.test(d.time || '')) return 'Please choose a date and time.';
  ['name', 'company', 'phone', 'notes'].forEach(function (k) { if (d[k]) d[k] = String(d[k]).slice(0, k === 'notes' ? 1500 : 120); });
  return '';
}

function toDate_(dateStr, hhmm) {
  // Build the instant for a wall-clock time in CONFIG.TIMEZONE (India has no DST).
  return new Date(dateStr + 'T' + hhmm + ':00+05:30');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* Run once from the editor to grant permissions and check it works. */
function testSetup() {
  var d = new Date(Date.now() + 2 * 86400000);
  var ds = Utilities.formatDate(d, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  Logger.log(JSON.stringify(slotsFor_(ds)));
  MailApp.sendEmail(CONFIG.OWNER_EMAIL, 'Booking script connected', 'Your portfolio booking script can read your calendar and send email.');
}
