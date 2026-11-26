// The first 180 days: the story both versions tell, word for word: the home page's living profile
// (sections/home/LivingProfile.jsx) and the 180-days page (sections/home/orbit180). Edit it here once.
// Every figure is illustrative; followers and impressions come from lib/first180Data.js.

import photoDay0 from "../assets/profile-day0.webp";
import photoRebuild from "../assets/profile-rebuild.webp";
import photoVoice from "../assets/profile-voice.webp";

// The example person on the profile (both sections). The name is invented. Photos: three shots of one man from
// one session by Vitaly Gariev on Unsplash, free under the Unsplash License, cropped 400 x 400.
// The previous photo (assets/profile-example.webp) is unused.
export const PERSON = { name: "Daniel Brooks", initials: "DB" };

// The profile photo changes with the story: the far-off snapshot most profiles start with, the proper headshot
// from the rebuild, and a warmer one once the series is running and people know his face.
export const PHOTOS = [
  { from: 0, src: photoDay0 },
  { from: 4, src: photoRebuild },
  { from: 45, src: photoVoice },
];
// The banner changes too: LinkedIn's empty default, then three designed ones (drawn in components/ProfileMedia.jsx).
export const BANNERS = [
  { from: 0, kind: "blank" },
  { from: 4, kind: "position", title: "Cross-border tax", sub: "US · UAE · Europe" },
  { from: 45, kind: "series", title: "Tax in 60 seconds", sub: "A new episode every week" },
  { from: 138, kind: "stage", title: "Speaker · cross-border tax", sub: "Live on Luma, day 165" },
];
/** Index of the item in `list` (PHOTOS or BANNERS) that shows on `day`. */
export const mediaAt = (list, day) => { let k = 0; list.forEach((x, i) => { if (day >= x.from) k = i; }); return k; };

export const OLD_HEADLINE = "Partner at a CPA firm";   // was "a CA firm" until 7 Nov 2026
export const NEW_HEADLINE = "Cross-border tax partner · US, UAE and Europe";   // countries were India, UAE and Europe until 7 Nov 2026
export const TIER = { growth: "Practice Growth tier", addon: "Add-on, quoted separately" };

// The nine stages. Each runs from its own day to the next stage's day (the last one to day 180).
export const STAGES = [
  { day: 0, title: "Where most profiles start", see: "A job title, no story and no recent posts.",
    do: "We audit your profile and agree one clear position with you." },
  { day: 4, title: "The rebuild", see: "A new headline, banner and About, all built around that position.",
    do: "A positioning call, the rewrite, and your first posts drafted and fact-checked." },
  { day: 7, title: "First spark", see: "Your first posts reach clearly more people than usual.",
    do: "We publish on schedule and reply to every comment." },
  { day: 12, title: "The dip", see: "Reach drops for a week or two while LinkedIn learns who your audience is.",
    do: "We hold the cadence and adjust formats to what the first posts showed.",
    note: "Most people stop posting here. We don’t." },
  { day: 22, title: "Back, and steadier", see: "New followers from your own industry, and real comments from peers and prospects.",
    do: "We keep the schedule and build on the formats that worked." },
  { day: 45, title: "Your series launches", tier: "growth", see: "Your own idea with a name, posted three to five times a week.",
    do: "We build the series with you, and outreach to your target accounts begins." },
  { day: 82, title: "Inbound", tier: "growth", see: "Prospects message you. Partnership enquiries, emails and call requests follow.",
    do: "We qualify each conversation before it reaches you." },
  { day: 128, title: "Community and stage", tier: "addon", see: "A WhatsApp community of your own, and invitations to speak.",
    do: "We set up and run the community with you." },
  { day: 165, title: "Industry voice", tier: "addon", see: "Your first event on Luma. Peers treat you as a go-to voice on your subject.",
    do: "We support the event and plan the next 180 days with you." },
];
// Notifications, in day order. `tone`: the icon tile colour (navy by default).
export const NOTES = [
  { d: 7.5, app: "LinkedIn", icon: "like", title: "Your post is taking off", body: "24 people reacted to “Why most transfer pricing files fail at audit”." },
  { d: 9.5, app: "LinkedIn", icon: "up", title: "8,000 impressions", body: "Your post reached far more people than usual." },
  { d: 14, app: "LinkedIn", icon: "down", tone: "dip", title: "Reach is down this week", body: "Normal while LinkedIn learns your audience. We keep posting." },
  { d: 24, app: "LinkedIn", icon: "comment", title: "12 new comments", body: "Finance leaders are replying to your posts." },
  { d: 31, app: "LinkedIn", icon: "follow", title: "14 new followers this week", body: "From tax, finance and advisory." },
  { d: 46, app: "LinkedIn", icon: "series", title: "Your series is live", body: "“Tax in 60 seconds”, episode 1." },
  { d: 60, app: "LinkedIn", icon: "like", title: "412 reactions", body: "On “Tax in 60 seconds: Pillar Two”." },
  { d: 82, app: "LinkedIn", icon: "msg", title: "New message from a finance director", body: "“Read your series on cross-border tax. Could we talk about our US–UAE set-up?”" },
  { d: 100, app: "LinkedIn", icon: "link", title: "Partnership enquiry", body: "An advisory firm would like to explore working together." },
  { d: 108, app: "Mail", icon: "mail", title: "New email from a prospect", body: "“I have been following your posts on transfer pricing…”" },
  { d: 115, app: "Calendar", icon: "call", title: "Call request", body: "A prospect booked 30 minutes with you." },
  { d: 128, app: "Community", icon: "group", tone: "gold", title: "Your community is growing", body: "Peers and clients, in a WhatsApp group you run." },
  { d: 138, app: "LinkedIn", icon: "mic", tone: "gold", title: "Invited to speak", body: "A panel on cross-border tax." },
  { d: 165, app: "Events", icon: "ticket", tone: "gold", title: "Your first event is live", body: "Hosted on Luma. Registrations are open." },
  { d: 178, app: "LinkedIn", icon: "star", tone: "gold", title: "300K+ impressions", body: "Across your first 180 days." },
];

