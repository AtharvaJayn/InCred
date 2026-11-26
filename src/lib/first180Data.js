// "The First 180 Days" — every word and number the section shows lives here, and stateAt(day) is the only way the
// page turns a day into what the profile card shows. Ported verbatim from the original page script.
// All figures are illustrative and are labelled as such wherever they appear.
const First180 = (function(){
  'use strict';

  var COPY = {
    eyebrow: 'The first 180 days',
    h2: 'What the first six months look like.',
    h2em: 'From an empty profile to a voice in your field.',
    lede: 'Move through an example engagement, day by day: what you would see on your profile, and what we would be doing behind it. The profile is an illustration, not a client.',
    illustrative: 'Illustrative',
    seeLabel: 'What you see',
    doLabel: 'What we do',
    phaseOf: 'Phase {n} of {total}',
    days: 'Days {from}–{to}',
    byDay: 'By day {day}',
    newOnCard: 'New on the profile',
    followers: 'Followers',
    impressions: 'Impressions since day 0',
    reach: 'Daily reach',
    activity: 'Activity',
    noActivity: 'No activity yet.',
    dayWord: 'Day',
    sliderLabel: 'Day 0 → 180',
    sliderHint: 'Drag, or use the arrow keys to move one phase at a time.',
    announce: 'Days {from} to {to}: {title}',
    valuetext: 'Day {day}, {title}',
    disclaimer: 'Illustrative journey. Real results depend on your niche, starting point and consistency.',
    tiers: {
      growth: 'Practice Growth tier',
      addon: 'Add-on, quoted separately'
    }
  };

  // Profile card text. "before" applies until the day-4 rebuild.
  var PROFILE = {
    name: 'Your name',
    initials: 'YN',
    headlineBefore: 'Partner',
    headlineAfter: 'Partner · Cross-border tax',
    aboutBefore: 'No About section yet.',
    aboutAfter: 'Transfer pricing and cross-border tax for groups growing between the US, the UAE and Europe.',
    rebuildDay: 4
  };

  // Phases. "to" is also the day of the matching profile target below.
  var PHASES = [
    { from: 0, to: 4, title: 'Foundation',
      see: ['Your profile rebuilt around one clear position', 'Three or four content pillars drawn from your own work'],
      do: ['An audit of your profile and a positioning call', 'Your first posts, drafted and tested before they go live'],
      newOnCard: 'Rebuilt banner, headline and About; a tested draft' },
    { from: 5, to: 10, title: 'First spark',
      see: ['Your first posts reach clearly more people than your usual'],
      do: ['We publish on the agreed schedule', 'We reply to every comment'],
      newOnCard: '24 reactions on your post' },
    { from: 11, to: 20, title: 'The settle', dip: true,
      see: ['Reach dips while LinkedIn learns who your audience is', 'This is expected, and it passes'],
      do: ['We hold the cadence', 'We adjust formats to what the first posts showed'],
      newOnCard: 'The reach dip, and why it happens' },
    { from: 21, to: 30, title: 'Stabilise', tier: 'addon',
      see: ['New followers from your own industry', 'Real comments from peers and prospects, not just friends'],
      do: ['Daily comments on the accounts your buyers follow'],
      newOnCard: '12 new comments from finance leaders' },
    { from: 31, to: 60, title: 'Recognised expertise', tier: 'growth',
      see: ['Your own idea with a name: a framework or a recurring series', 'Three to five posts a week'],
      do: ['We build your framework or series with you', 'Outreach to your target accounts begins'],
      newOnCard: 'Your series: ‘Tax in 60 seconds’' },
    { from: 61, to: 90, title: 'Momentum', tier: 'growth',
      see: ['Followers growing by a clear percentage each month', 'Replies to outreach', 'Your first messages from prospects who found you'],
      do: ['We qualify each conversation before it reaches you'],
      newOnCard: 'A first message from a prospect; 3 outreach replies' },
    { from: 91, to: 120, title: 'Inbound', tier: 'growth',
      see: ['Partnership enquiries', 'People share their situation and ask for your view', 'Leads arrive by message, email and phone'],
      do: ['We route qualified leads to you'],
      newOnCard: 'A partnership enquiry, an email and a call request' },
    { from: 121, to: 150, title: 'Community and stage', tier: 'addon',
      see: ['A WhatsApp community of your own', 'Invitations to speak'],
      do: ['We set up and run the community with you'],
      newOnCard: 'Invited to speak; WhatsApp community · 140 members' },
    { from: 151, to: 180, title: 'Industry voice', tier: 'addon',
      see: ['Your first event, hosted on Luma', 'Peers treat you as a go-to voice on your subject', '300K+ impressions across the 180 days'],
      do: ['We support the event', 'We plan the next 180 days with you'],
      newOnCard: 'Your event ticket on Luma' }
  ];

  // Illustrative profile targets at the end of each phase.
  var TARGETS = [
    // followers: uneven on purpose. Quiet weeks, then jumps after the posts that travel (day 45),
    // the series finding its audience (day 90), the speaking invite (day 138) and the event (day 165).
    { day: 0, followers: 1000, impressions: 0 },
    { day: 4, followers: 1000, impressions: 0 },
    { day: 10, followers: 1080, impressions: 8000 },
    { day: 20, followers: 1110, impressions: 13000 },
    { day: 30, followers: 1260, impressions: 22000 },
    { day: 45, followers: 1650, impressions: 40000 },
    { day: 60, followers: 1820, impressions: 60000 },
    { day: 75, followers: 2050, impressions: 82000 },
    { day: 90, followers: 2700, impressions: 105000 },
    { day: 105, followers: 2950, impressions: 130000 },
    { day: 120, followers: 3250, impressions: 160000 },
    { day: 135, followers: 4100, impressions: 190000 },
    { day: 150, followers: 4500, impressions: 225000 },
    { day: 165, followers: 5300, impressions: 262000 },
    { day: 180, followers: 6000, impressions: 300000 }
  ];

  // Daily reach, relative units (no axis is shown). A sharp spike on day 7, down to 40% of it by day 15,
  // recovered by day 25, then an uneven climb. Linear between points, so it is never a smooth curve.
  var REACH = [
    [0, 0], [3, 2], [4, 3], [5, 30], [6, 68], [7, 100], [8, 81], [9, 66], [11, 54], [13, 45], [15, 40], [17, 44],
    [19, 55], [21, 70], [23, 86], [25, 98], [28, 92], [31, 101], [35, 96], [40, 109], [45, 104], [50, 118], [55, 113],
    [60, 126], [66, 121], [72, 135], [78, 131], [84, 146], [90, 141], [97, 156], [104, 151], [111, 166], [118, 162],
    [125, 175], [132, 170], [139, 184], [146, 180], [153, 193], [160, 188], [167, 202], [174, 198], [180, 210]
  ];

  // Activity feed (top three newest show) and highlight cards (two newest show). "day" = first day it appears.
  var ACTIVITY = [
    { day: 8, text: '24 reactions on your post' },
    { day: 25, text: '12 new comments from finance leaders' },
    { day: 75, text: '3 replies to your outreach' },
    { day: 100, text: 'Partnership enquiry' },
    { day: 108, text: 'New email from a prospect' },
    { day: 115, text: 'Call request from a prospect' }
  ];
  var FEATURES = [
    { day: 4, kind: 'post', title: 'Draft post', chip: 'Tested before posting ✓', publishedDay: 6,
      publishedTitle: 'Your post', reactionsLabel: '{n} reactions', reactionsFrom: 6, reactionsTo: 10, reactions: 24 },
    { day: 45, kind: 'series', title: 'Your series: ‘Tax in 60 seconds’', sub: 'A named, recurring series' },
    { day: 82, kind: 'dm', title: 'Message from a finance director', sub: '“Read your series on cross-border tax. Could we talk about our US–UAE set-up?”' },
    { day: 128, kind: 'community', title: 'WhatsApp community · {n} members', sub: 'Your own group of peers and clients',
      membersFrom: 121, membersTo: 150, members: 140 },
    { day: 138, kind: 'speak', title: 'Invited to speak', sub: 'A panel on cross-border tax' },
    { day: 165, kind: 'event', title: 'Hosting on Luma', sub: 'Your first event · Ticket' }
  ];

  var DIP = { from: 11, to: 20, label: 'The settle',
    text: 'LinkedIn is learning who your audience is. This is where most people stop posting. We don\'t.' };

  var FINALE = {
    title: 'Day 0 and day 180',
    em: 'side by side.',
    before: 'Day 0', after: 'Day 180',
    rows: [
      { label: 'Followers', before: '1,000', after: '6,000' },
      { label: 'Impressions', before: '0', after: '300K+' },
      { label: 'Inbound messages', before: 'None', after: 'Messages, emails and calls from prospects' },
      { label: 'Community', before: 'None', after: 'WhatsApp community · 140 members' },
      { label: 'Invitations', before: 'None', after: 'Invited to speak; hosting your own event' }
    ],
    cta: { label: 'Get a free profile audit', href: '#audit' }
  };

  // Scroll share per phase on desktop, so short phases (days 0–4) are not a blink. The settle gets a little more.
  // HOLD is extra scroll spent at day 180 before the pin releases.
  var WEIGHTS = [1.1, 1, 1.5, 1, 1, 1, 1, 1, 1.1];
  var HOLD = 0.4;

  // Snap points for the phone slider and arrow keys: day 0 and the end of each phase.
  var SNAPS = [0].concat(PHASES.map(function(p){ return p.to; }));

  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function fill(s, o){ return s.replace(/\{(\w+)\}/g, function(m, k){ return k in o ? o[k] : m; }); }
  function fmtInt(n){ return Math.round(n).toLocaleString('en-US'); }
  function fmtCompact(n, atEnd){
    if (atEnd) return '300K+';
    if (n < 1000) return String(Math.round(n));
    return Math.round(n / 1000) + 'K';
  }

  function interpTargets(day, key){
    for (var i = 1; i < TARGETS.length; i++) {
      var a = TARGETS[i - 1], b = TARGETS[i];
      if (day <= b.day) return lerp(a[key], b[key], (day - a.day) / (b.day - a.day || 1));
    }
    return TARGETS[TARGETS.length - 1][key];
  }

  function reachAt(day){
    for (var i = 1; i < REACH.length; i++) {
      var a = REACH[i - 1], b = REACH[i];
      if (day <= b[0]) return lerp(a[1], b[1], (day - a[0]) / (b[0] - a[0]));
    }
    return REACH[REACH.length - 1][1];
  }
  var REACH_MAX = REACH.reduce(function(m, p){ return Math.max(m, p[1]); }, 0);

  // SVG path for the whole 180 days in a w×h box (drawn once; the page reveals it up to the current day).
  function sparkPath(w, h, pad){
    pad = pad || 2;
    return REACH.map(function(p, i){
      var x = (p[0] / 180) * w, y = h - pad - (p[1] / REACH_MAX) * (h - pad * 2);
      return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }).join(' ');
  }

  // The reach line drawn so far, as points normalised to 0..1. Both axes grow with time: early on, the first weeks
  // fill the width (so the spike and the settle are unmistakable); later they compress as the line extends.
  var SPARK_MIN_SPAN = 30;
  function sparkWindow(input){
    var day = clamp(Number(input) || 0, 0, 180);
    var span = Math.max(day, SPARK_MIN_SPAN);
    var pts = REACH.filter(function(p){ return p[0] < day; }).map(function(p){ return [p[0], p[1]]; });
    pts.push([day, reachAt(day)]);
    var top = Math.max(10, pts.reduce(function(m, p){ return Math.max(m, p[1]); }, 0)) * 1.1;
    return pts.map(function(p){ return [p[0] / span, p[1] / top]; });
  }

  function phaseIndexAt(day){
    var d = Math.floor(day);
    for (var i = 0; i < PHASES.length; i++) if (d <= PHASES[i].to) return i;
    return PHASES.length - 1;
  }

  // Desktop scroll progress (0..1) <-> day. Phase i spans from the previous phase's end (0 for the first) to its own end.
  var TOTAL_W = WEIGHTS.reduce(function(s, w){ return s + w; }, 0) + HOLD;
  function dayAtProgress(p){
    var x = clamp(p, 0, 1) * TOTAL_W, start = 0;
    for (var i = 0; i < PHASES.length; i++) {
      var end = PHASES[i].to;
      if (x <= WEIGHTS[i]) return lerp(start, end, x / WEIGHTS[i]);
      x -= WEIGHTS[i]; start = end;
    }
    return 180;
  }
  function progressAtDay(day){
    day = clamp(day, 0, 180);
    var acc = 0, start = 0;
    for (var i = 0; i < PHASES.length; i++) {
      var end = PHASES[i].to;
      if (day <= end) return (acc + WEIGHTS[i] * (day - start) / (end - start)) / TOTAL_W;
      acc += WEIGHTS[i]; start = end;
    }
    return (TOTAL_W - HOLD) / TOTAL_W;
  }

  function stateAt(input){
    var day = clamp(Number(input) || 0, 0, 180);
    var whole = Math.floor(day);
    var pi = phaseIndexAt(day);
    var rebuilt = day >= PROFILE.rebuildDay;
    var atEnd = day >= 180;
    var followers = interpTargets(day, 'followers');
    var impressions = interpTargets(day, 'impressions');

    var activity = ACTIVITY.filter(function(a){ return day >= a.day; }).map(function(a){ return a.text; }).reverse().slice(0, 3);

    var features = FEATURES.filter(function(f){ return day >= f.day; }).map(function(f){
      if (f.kind === 'post') {
        var published = day >= f.publishedDay;
        var n = Math.round(f.reactions * clamp((day - f.reactionsFrom) / (f.reactionsTo - f.reactionsFrom), 0, 1));
        return { kind: 'post', id: 'post', title: published ? f.publishedTitle : f.title,
          chip: published ? null : f.chip, sub: published ? fill(f.reactionsLabel, { n: n }) : null };
      }
      if (f.kind === 'community') {
        var m = Math.round(f.members * clamp((day - f.membersFrom) / (f.membersTo - f.membersFrom), 0, 1));
        return { kind: 'community', id: 'community', title: fill(f.title, { n: m }), sub: f.sub, members: m };
      }
      return { kind: f.kind, id: f.kind, title: f.title, sub: f.sub || null };
    }).reverse().slice(0, 2);

    var dip = whole >= DIP.from && whole <= DIP.to;
    var reach = reachAt(day);
    var p = PHASES[pi];
    return {
      day: day,
      dayInt: whole,
      dayLabel: ('00' + whole).slice(-3),
      phaseIndex: pi,
      phaseTitle: p.title,
      phaseFrom: p.from,
      phaseTo: p.to,
      rebuilt: rebuilt,
      headline: rebuilt ? PROFILE.headlineAfter : PROFILE.headlineBefore,
      about: rebuilt ? PROFILE.aboutAfter : PROFILE.aboutBefore,
      followers: Math.round(followers),
      followersLabel: fmtInt(followers),
      impressions: Math.round(impressions),
      impressionsLabel: fmtCompact(impressions, atEnd),
      reach: reach,
      reachShare: reach / REACH_MAX,
      spark: sparkWindow(day),
      activity: activity,
      features: features,
      dip: dip,
      atmosphere: day / 180,
      finale: atEnd,
      progress: progressAtDay(day)
    };
  }

  return {
    COPY: COPY, PROFILE: PROFILE, PHASES: PHASES, TARGETS: TARGETS, REACH: REACH, ACTIVITY: ACTIVITY,
    FEATURES: FEATURES, DIP: DIP, FINALE: FINALE, WEIGHTS: WEIGHTS, HOLD: HOLD, SNAPS: SNAPS,
    stateAt: stateAt, reachAt: reachAt, sparkPath: sparkPath, sparkWindow: sparkWindow, phaseIndexAt: phaseIndexAt,
    dayAtProgress: dayAtProgress, progressAtDay: progressAtDay, fill: fill, fmtInt: fmtInt
  };
})();

export default First180;
