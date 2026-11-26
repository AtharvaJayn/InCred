// From incred-co-case-study-faq.zip (src/data/showcase.js), ported 8 Nov 2026: hash links instead of react-router, site colour tokens instead of the zip's hex values.
import { cases } from "./caseData";

export const showcaseItems = [
  // 01 — Featured financial expertise post
  {
    id: "showcase-01",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "featured",
    category: "Financial Expertise",
    headline:
      "EXPERIENCED SR. LEADER CHOOSING ANOTHER CA FOR HIS BRANDING",
    position: { col: 1, row: 1, colSpan: 1, rowSpan: 2 },
  },

  // 02 — Total impressions
  {
    id: "showcase-02",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "analytics",
    value: "1,005,342",
    label: "Total impressions",
    change: "+84%",
    comparison: "vs. prior our management",
    graph: "sharp-growth",
    points: [1, 8, 10, 13, 14, 24, 25, 21, 30, 72, 77, 80, 82, 83, 84, 86],
    period: ["Nov 25", "March 26", "Nov 26"],
    position: { col: 2, row: 1, colSpan: 1, rowSpan: 1 },
  },

  {
    id: "showcase-03",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "metric",
    value: "2X",
    label: "Follower growth",
    barHeights: [30, 55, 75, 100, 200, 235, 265, 280],
    description:
      "4,000 to 8,000 followers in few months.",
    position: { col: 3, row: 1, colSpan: 1, rowSpan: 2 },
  },

  // 04 — Impressions per post
  {
    id: "showcase-04",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "metric",
    value: "~75,600",
    label: "Impressions per post",
    barHeights: [150, 125, 145, 155, 160, 170, 160, 180],
    description: "Achieved for three consecutive months.",
    position: { col: 4, row: 1, colSpan: 1, rowSpan: 3 },
  },

  // 05 — New leads
  {
    id: "showcase-05",
    caseSlug: cases[4].slug,
    caseId: cases[4].id,
    type: "lead",
    label: "New Leads",
    description:
      "New prospective clients began reaching out through his pro...",
    position: { col: 5, row: 1, colSpan: 1, rowSpan: 2 },
  },

  // 06 — New client enquiry
  {
    id: "showcase-06",
    caseSlug: cases[1].slug,
    caseId: cases[1].id,
    type: "conversation",
    category: "New client enquiry",
    messages: [
      {
        sender: "Prospective client",
        text: "Yes, I did check. I am very much in. Please share the...",
        time: "3:16 PM",
        side: "left",
      },
    ],
    position: { col: 6, row: 1, colSpan: 1, rowSpan: 3 },
  },

  // 07 — Conversation leading to a call
  {
    id: "showcase-07",
    caseSlug: cases[1].slug,
    caseId: cases[1].id,
    type: "conversation",
    category: "A conversation becomes a call",
    messages: [
      {
        sender: "Prospective client",
        text: "Let's have a call regarding this tomorrow to understan...",
        time: "10:14 PM",
        side: "left",
      },
    ],
    privacy: "Contact details withheld",
    position: { col: 7, row: 1, colSpan: 1, rowSpan: 2 },
  },

  // 08 — Follower growth and impressions
  {
    id: "showcase-08",
    caseSlug: cases[2].slug,
    caseId: cases[2].id,
    type: "metric",
    value: "51,523",
    label: "Impressions",
    barHeights: [70, 75, 105, 120, 140, 175, 195, 200],
    description:
      "Within 2 weeks of posting",
    position: { col: 1, row: 3, colSpan: 1, rowSpan: 2 },
  },

  // 09 — Impressions analytics graph
  {
    id: "showcase-09",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "analytics",
    label: "Impressions",
    value: "85,434",
    change: "+595%",
    comparison: "vs. prior 28 days",
    graph: "sharp-growth",
    points: [1, 1, 1, 3, 4, 4, 5, 5, 6, 72, 77, 80, 82, 83, 84, 86],
    period: ["Jul 23", "Aug 1", "Aug 10", "Aug 19"],
    position: { col: 2, row: 2, colSpan: 1, rowSpan: 2 },
  },

 
  // 10 — Valuable comments and interactions
  {
    id: "showcase-10",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "engagement",
    category: "A valuable perspective",
    post:
      "According to me, retirement is not about stopping work. It's about having enough income coming in so that work becomes a choice, and not a necessity.",
    reactions: "11",
    description:
      "People finding our client's comments and interactions valuable.",
    position: { col: 3, row: 3, colSpan: 1, rowSpan: 2 },
  },

  // 11 — Second impressions analytics graph
// 11 — Second impressions analytics graph
{
  id: "showcase-11",
  caseSlug: cases[4].slug,
  caseId: cases[4].id,
  type: "analytics",
  label: "Impressions",
  value: "118,036",
  change: "+219%",
  comparison: "vs. prior 28 days",
  graph: "steady-growth",
  points: [1, 2, 18, 25, 32, 38, 44, 48, 51, 55, 62, 66, 70, 73, 85, 92, 96],
  period: ["Jun 2", "Jun 11", "Jun 20", "Jun 29"],
  position: { col: 4, row: 4, colSpan: 1, rowSpan: 2 },
},

  // 12 — Comment conversation
  {
    id: "showcase-12",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "engagement",
    category: "Meaningful conversations",
    post:
      "According to me, money has never been about showing success. It is about having the freedom to make choices without worrying about every financial decision. That feeling is priceless.",
    reactions: "36",
    comments: "3",
    reply: {
      sender: "Professional connection",
      text: "Money gives you the exchange power of what you need. If you have or are getting that exchange of what you need other than this medium / instrument / resource then you don't need it otherwise you definitely...",
    },
    position: { col: 5, row: 3, colSpan: 1, rowSpan: 2 },
  },

  // 13 — Search appearances
  {
    id: "showcase-13",
    caseSlug: cases[0].slug,
    caseId: cases[0].id,
    type: "metric",
    value: "402,561",
    label: "Profile views in last 90 days",
    description: "15% increase compared with the previous period.",
    position: { col: 6, row: 4, colSpan: 1, rowSpan: 1 },
  },

  // 14 — New client enquiry
  {
    id: "showcase-14",
    caseSlug: cases[1].slug,
    caseId: cases[1].id,
    type: "conversation",
    category: "New client enquiry",
    messages: [
      {
        sender: "Prospective client",
        text: "The 20th September retreat is for couples only (all kinds of). Happy to chat over WhatsApp. Please share your number.",
        time: "6:18 PM",
        side: "left",
      },
      {
        sender: "Our client",
        text: "Sure. I am available.",
        time: "8:59 AM",
        side: "right",
      },
    ],
    privacy: "Personal contact details withheld",
    position: { col: 7, row: 3, colSpan: 1, rowSpan: 2 },
  },

  // 15 — Reactions per post
  {
    id: "showcase-15",
    caseSlug: cases[3].slug,
    caseId: cases[3].id,
    type: "metric",
    value: "100+",
    barHeights: [150, 125, 135, 145, 150, 160, 160, 170],
    label: "Reactions per post",
    description: "Consistent organic engagement.",
    position: { col: 1, row: 5, colSpan: 1, rowSpan: 2 },
  },

  //   {
  //   id: "showcase-18",
  //   caseSlug: cases[3].slug,
  //   caseId: cases[3].id,
  //   type: "metric",
  //   value: "8M+",
  //   label: "LinkedIn News audience",
  //   position: { col: 4, row: 6, colSpan: 1, rowSpan: 2 },
  // },
  {
    id: "showcase-16",
    caseSlug: cases[3].slug,
    caseId: cases[3].id,
    type: "metric",
    value: "$5,000",
    label: "Cost saved on hiring",
    barHeights: [0, 0, 0, 0, 0, 0, 0, 0],
    description: "Saved through strategic hiring via LinkedIn",
    position: { col: 2, row: 5, colSpan: 1, rowSpan: 2 },
  },

  // 17 — LinkedIn News feature
  {
    id: "showcase-17",
    caseSlug: cases[3].slug,
    caseId: cases[3].id,
    type: "achievement",
    category: "The LinkedIn News moment",
    headline: "Selected for LinkedIn News",
    description:
      "One of our clients' posts was selected for LinkedIn News, giving her ideas exposure through a much larger editorial platform.",
    additionalDescription:
      "This was particularly valuable because it placed her professional perspective in front of an audience beyond her immediate network. It also generated additional enquiries and helped strengthen her credibility.",
    position: { col: 3, row: 5, colSpan: 1, rowSpan: 2 },
  },

  // 18 — LinkedIn News audience
  {
    id: "showcase-18",
    caseSlug: cases[3].slug,
    caseId: cases[3].id,
    type: "metric",
    value: "8M+",
    label: "LinkedIn News audience",
    position: { col: 4, row: 6, colSpan: 1, rowSpan: 2 },
  },

  // 19 — Transfer Pricing post
  {
    id: "showcase-19",
    caseSlug: cases[4].slug,
    caseId: cases[4].id,
    type: "metric",
    value: "250+",
    barHeights: [50, 55, 85, 100, 120, 135, 145, 160],
    label: "Reactions on a single Transfer Pricing post",
    position: { col: 5, row: 5, colSpan: 1, rowSpan: 2 },
  },

  // 20 — Organic follower growth
  {
    id: "showcase-20",
    caseSlug: cases[4].slug,
    caseId: cases[4].id,
    type: "growth",
    headline: "From 5,000 to 13,000 followers.",
    label: "Building a global professional identity organically.",
    position: { col: 6, row: 5, colSpan: 1, rowSpan: 2 },
  },

  // 21 — Calls booked
  {
    id: "showcase-21",
    caseSlug: cases[4].slug,
    caseId: cases[4].id,
    type: "metric",
    value: "8–9",
    label: "Worldwide assignments received in a month",
    barHeights: [55, 65, 85, 90, 100, 135, 155, 160],
    description: "Through LinkedIn visibility.",
    position: { col: 7, row: 5, colSpan: 1, rowSpan: 2 },
  },

  // 22 — Transfer Pricing / international business issue
  {
    id: "showcase-22",
    caseSlug: cases[5].slug,
    caseId: cases[5].id,
    type: "achievement",
    headline:
      "12,000 to 22,000 followers. One post, 4,500 reactions.",
    value: "",
    description:
      "A highly specialised technical subject connected to a live international business issue.",
    position: { col: 2, row: 7, colSpan: 2, rowSpan: 2 },
  },
];