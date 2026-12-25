import { memo, useEffect, useRef } from "react";
import F from "../../lib/first180Data";
import { enabled, whileVisible, onLayout } from "../../lib/motion";
import { RevealWords } from "../../hooks/useWordReveal";
import CallButton from "../../components/CallButton";
import {
  PERSON,
  PHOTOS,
  BANNERS,
  mediaAt,
  OLD_HEADLINE,
  NEW_HEADLINE,
  TIER,
  STAGES,
  NOTES,
} from "../../lib/first180Story";
import { PhotoStack, BannerStack } from "../../components/ProfileMedia";

const stageEnd = (i) => (i + 1 < STAGES.length ? STAGES[i + 1].day : 180);

// On the profile card. Newest two of each show.
const FEATURED = [
  { d: 46, icon: "series", tag: "Series", text: "Tax in 60 seconds" },
  { d: 128, icon: "group", tag: "Community", text: "WhatsApp community", members: true },
  { d: 138, icon: "mic", tag: "Speaker", text: "Cross-border tax panel" },
  { d: 165, icon: "ticket", tag: "Event", text: "Your first event, on Luma" },
];
const POSTS = [
  { d: 7, tag: "Post", text: "Why most transfer pricing files fail at audit", to: 10, likes: 24 },
  { d: 46, tag: "Series", text: "Tax in 60 seconds: Pillar Two", to: 60, likes: 412 },
  { d: 64, tag: "Series", text: "Tax in 60 seconds: UAE corporate tax", to: 90, likes: 367 },
  { d: 96, tag: "Series", text: "Tax in 60 seconds: US tax for UAE residents", to: 130, likes: 528 },
];
const INBOUND = [82, 100, 108, 115];

const ICONS = {
  like: "M7 10v10H4V10h3Zm0 0 4-7c1.6 0 2.6 1.1 2.2 2.7L12.6 9H18a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 16.8 20H7",
  up: "M3 17l6-6 4 4 8-8M15 7h6v6",
  down: "M3 7l6 6 4-4 8 8M15 17h6v-6",
  comment: "M4 5h16v11H9l-5 4V5Z",
  follow: "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20c0-3.5 3-6 7-6s7 2.5 7 6M19 8v6M16 11h6",
  series: "M4 5h16v14H4ZM10 9l5 3-5 3V9Z",
  msg: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  mail: "M3 6h18v12H3ZM3 7l9 6 9-6",
  call: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  group: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5M17 11.5a2.5 2.5 0 1 0 0-5M17.5 14.5c2.4.4 4 2 4 4.5",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3",
  ticket: "M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7ZM14 7v10",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
};
const Icon = ({ n }) => (
  <svg className="lp-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={ICONS[n]} />
  </svg>
);

// Scroll share per stage, plus a brief hold at day 180 before the stage lets go.
const WEIGHTS = [0.6, 1.2, 1, 1.2, 1, 1.1, 1.2, 1.1, 1];
const HOLD = 0.45;
const TOTAL = WEIGHTS.reduce((a, b) => a + b, 0) + HOLD;

// Must match @media (min-height: 500px) in living-profile.css.
const LIVE = "(min-height: 500px)";

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function dayAt(p) {
  let x = p * TOTAL;
  for (let i = 0; i < STAGES.length; i++) {
    if (x <= WEIGHTS[i]) {
      return STAGES[i].day + (stageEnd(i) - STAGES[i].day) * (x / WEIGHTS[i]);
    }
    x -= WEIGHTS[i];
  }
  return 180;
}

function progressAt(day) {
  let acc = 0;
  for (let i = 0; i < STAGES.length; i++) {
    const a = STAGES[i].day;
    const b = stageEnd(i);
    if (day < b || i === STAGES.length - 1) {
      return (acc + WEIGHTS[i] * clamp01((day - a) / (b - a))) / TOTAL;
    }
    acc += WEIGHTS[i];
  }
  return 1;
}

const stageAt = (day) => {
  let s = 0;
  STAGES.forEach((st, i) => {
    if (day >= st.day) s = i;
  });
  return s;
};

const newest = (list, day, n) =>
  new Set(
    list
      .map((it, i) => [it.d, i])
      .filter(([d]) => day >= d)
      .slice(-n)
      .map(([, i]) => i)
  );

function LivingProfile() {
  const ref = useRef(null);
  const headWrapRef = useRef(null);
  const headRef = useRef(null);

  useEffect(() => {
    const sec = ref.current;
    if (!sec) return undefined;
    const q = (s) => sec.querySelector(s);
    const qa = (s) => Array.from(sec.querySelectorAll(s));
    const track = q(".lp-track");
    const pin = q(".lp-pin");
    const card = q(".lp-card");
    const photoStack = card.querySelector(".pm-photos");
    const bannerStack = card.querySelector(".pm-banners");
    const stages = qa(".lp-stage");
    const months = qa(".lp-ax");
    const notes = qa(".lp-note");
    const feats = qa(".lp-feat li");
    const posts = qa(".lp-act li");
    const out = (k) => q(`[data-out="${k}"]`);
    const o = {
      day: out("day"),
      head: out("headline"),
      followers: out("followers"),
      imp: out("impressions"),
      members: out("members"),
      inbox: out("inbox"),
      announce: out("announce"),
    };
    const likes = qa("[data-out='likes']");
    const st = { prev: {}, live: false, timer: 0, raf: 0 };
    const put = (k, v, fn) => {
      if (st.prev[k] !== v) {
        st.prev[k] = v;
        fn(v);
      }
    };
    const mq = enabled ? window.matchMedia(LIVE) : null;

    function render(day) {
      sec.style.setProperty("--p", (day / 180).toFixed(4));
      const s = F.stateAt(day);
      put("day", s.dayInt, (v) => {
        o.day.textContent = v;
      });
      put("followers", s.followersLabel, (v) => {
        o.followers.textContent = v;
      });
      put("imp", s.impressionsLabel, (v) => {
        o.imp.textContent = v;
      });

      const typed = Math.round(clamp01((day - 4) / 1.6) * NEW_HEADLINE.length);
      put("typed", typed, (n) => {
        o.head.textContent = NEW_HEADLINE.slice(0, n);
      });
      put(
        "typing",
        day >= 4 && day < 6 ? (typed < NEW_HEADLINE.length ? 2 : 1) : day >= 6 ? 3 : 0,
        (v) => {
          card.classList.toggle("is-striking", v === 1 || v === 2);
          card.classList.toggle("is-typing", v === 2);
          card.classList.toggle("is-headlined", v === 3);
        }
      );
      put("built", day >= 5, (v) => card.classList.toggle("is-built", v));
      put("photo", mediaAt(PHOTOS, day), (k) => {
        photoStack.dataset.at = k;
      });
      put("banner", mediaAt(BANNERS, day), (k) => {
        bannerStack.dataset.at = k;
      });
      put("about", day >= 5.5, (v) => card.classList.toggle("has-about", v));
      put("dip", day >= 12 && day < 21, (v) => card.classList.toggle("is-dip", v));
      put("speaker", day >= 138, (v) => card.classList.toggle("is-speaker", v));
      put("final", day >= 178, (v) => card.classList.toggle("is-final", v));
      put("inbox", INBOUND.filter((d) => day >= d).length, (n) => {
        o.inbox.textContent = n;
        card.classList.toggle("has-inbox", n > 0);
      });
      put("members", Math.round(140 * clamp01((day - 121) / 29)), (n) => {
        o.members.textContent = n;
      });

      const fOn = newest(FEATURED, day, 2);
      const pOn = newest(POSTS, day, 2);
      const fLatest = fOn.size ? Math.max(...fOn) : -1;
      const pLatest = pOn.size ? Math.max(...pOn) : -1;

      put("feats", [...fOn].join(), () => {
        feats.forEach((li, i) => {
          li.classList.toggle("is-on", fOn.has(i));
          li.classList.toggle("is-newest", i === fLatest);
        });
        card.classList.toggle("has-feat", fOn.size > 0);
      });
      put("posts", [...pOn].join(), () => {
        posts.forEach((li, i) => {
          li.classList.toggle("is-on", pOn.has(i));
          li.classList.toggle("is-newest", i === pLatest);
        });
        card.classList.toggle("has-posts", pOn.size > 0);
      });
      POSTS.forEach((p, i) =>
        put("likes" + i, Math.round(p.likes * clamp01((day - p.d) / (p.to - p.d))), (n) => {
          likes[i].textContent = n;
        })
      );

      put("notes", NOTES.filter((n) => day >= n.d).length, (k) => {
        notes.forEach((li, i) => {
          li.classList.toggle("is-on", i < k);
          li.classList.toggle("is-latest", i === k - 1);
        });
      });

      put("stage", stageAt(day), (k) => {
        stages.forEach((el, i) => el.classList.toggle("is-on", i === k));
        if (st.prev.spoken && st.live) {
          clearTimeout(st.timer);
          st.timer = setTimeout(() => {
            o.announce.textContent = `Stage ${k + 1} of 9: ${STAGES[k].title}`;
          }, 450);
        }
        st.prev.spoken = true;
      });
      put("month", day <= 30 ? 0 : Math.min(5, Math.ceil(day / 30) - 1), (m) =>
        months.forEach((el, i) => {
          el.classList.toggle("is-on", i === m);
          el.classList.toggle("is-past", i < m);
        })
      );
    }

    function update() {
      st.raf = 0;
      if (!st.live) return;
      const tr = track.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const run = tr.height - pin.offsetHeight;
      render(dayAt(run > 0 ? clamp01((top - tr.top) / run) : 0));
    }

    function scheduleUpdate() {
      if (!st.live || st.raf) return;
      st.raf = window.requestAnimationFrame(update);
    }

    function setMode() {
      const next = !!(mq && mq.matches);
      if (next !== st.live || !st.prev.mode) {
        st.live = next;
        st.prev = { mode: true };
        sec.classList.toggle("is-live", next);
        if (!next) {
          render(180);
          stages.forEach((el) => el.classList.remove("is-on"));
        }
        if (window.__lenis) window.__lenis.resize();
      }
      update();
    }

    const offs = [];
    if (mq) {
      offs.push(whileVisible(sec, scheduleUpdate, 200), onLayout(setMode));
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("resize", setMode, { passive: true });
      offs.push(() => {
        window.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", setMode);
      });
      if (mq.addEventListener) {
        mq.addEventListener("change", setMode);
        offs.push(() => mq.removeEventListener("change", setMode));
      } else {
        mq.addListener(setMode);
        offs.push(() => mq.removeListener(setMode));
      }
    }

    setMode();
    const initRaf = window.requestAnimationFrame(() => {
      if (window.__lenis) window.__lenis.resize();
      update();
    });

    return () => {
      window.cancelAnimationFrame(initRaf);
      if (st.raf) window.cancelAnimationFrame(st.raf);
      offs.forEach((f) => f());
      clearTimeout(st.timer);
      sec.classList.remove("is-live");
      sec.style.removeProperty("--p");
    };
  }, []);

  const scrollToDay = (day) => {
    const sec = ref.current;
    if (!sec) return;
    if (sec.classList.contains("is-live")) {
      const track = sec.querySelector(".lp-track");
      const pin = sec.querySelector(".lp-pin");
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const run = track.offsetHeight - pin.offsetHeight;
      const y =
        track.getBoundingClientRect().top + window.scrollY - top + progressAt(day) * run;
      const targetY = Math.max(0, Math.round(y) + 1);
      if (window.__lenis) {
        window.__lenis.scrollTo(targetY, { duration: 0.85 });
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    } else {
      sec.querySelector("#lp-s" + (stageAt(day) + 1))?.scrollIntoView({ block: "start" });
    }
  };

  const goMonth = (m) => {
    const day = m * 30 + (m ? 1 : 0);
    scrollToDay(day);
  };

  const onLineClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = clamp01((e.clientX - rect.left) / rect.width);
    scrollToDay(Math.round(ratio * 180));
  };

  return (
    <section className="lp" id="first-180" aria-labelledby="lp-h" ref={ref}>
      <div className="lp-track">
        <div className="lp-pin">
          <div className="lp-aura" aria-hidden="true">
            <span className="lp-blob lp-blob--a" />
            <span className="lp-blob lp-blob--b" />
            <span className="lp-blob lp-blob--c" />
          </div>

          <div className="wrap lp-head" ref={headWrapRef}>
            <span className="marker lp-marker" aria-hidden="true">#8</span>
            <p className="lp-kicker">The first 180 days</p>
            <h2
              id="lp-h"
              className="lp-h"
              ref={headRef}
              aria-label="How would your profile transform in 180 days?"
            >
              <RevealWords text="How would your profile transform in 180 days?" />
            </h2>
          </div>

          <div className="wrap lp-stagebox">
            {/* Story: day counter + active stage */}
            <div className="lp-story">
              <p className="lp-day" aria-hidden="true">
                <span className="lp-day__word">Day</span>{" "}
                <span data-out="day">0</span>
                <span className="lp-day__of"> of 180</span>
              </p>
              <ol className="lp-stages">
                {STAGES.map((s, i) => (
                  <li className="lp-stage" id={"lp-s" + (i + 1)} key={s.title}>
                    <p className="lp-stage__when">
                      <span className="lp-num" aria-hidden="true">{i + 1}</span>
                      {i ? `Days ${s.day}–${stageEnd(i)}` : "Day 0"}
                    </p>
                    <h3 className="lp-stage__title">{s.title}</h3>
                    <p className="lp-stage__see">{s.see}</p>
                    <p className="lp-stage__do">
                      <span className="lp-stage__label">
                        What we do
                        {s.tier ? <span className="lp-tier">{TIER[s.tier]}</span> : null}
                      </span>
                      {s.do}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* The living profile */}
            <div className="lp-cardbox" aria-hidden="true">
              <div className="lp-card lp-glass">
                <span className="lp-tag">Illustrative</span>
                <div className="lp-banner">
                  <BannerStack />
                </div>
                <span className="lp-inbox">
                  <Icon n="msg" />
                  <b data-out="inbox">0</b>
                </span>
                <div className="lp-id">
                  <span className="lp-avatar">
                    <PhotoStack />
                  </span>
                  <p className="lp-name">
                    {PERSON.name}
                    <span className="lp-badge">Speaker</span>
                  </p>
                  <p className="lp-headline">
                    <span className="lp-headline__old">{OLD_HEADLINE}</span>
                    <span className="lp-headline__new">
                      <span data-out="headline" />
                      <span className="lp-caret" />
                    </span>
                  </p>
                  <p className="lp-stats">
                    <span>
                      <b data-out="followers">1,000</b> followers
                    </span>
                    <span className="lp-stats__imp">
                      <b data-out="impressions">0</b> impressions
                    </span>
                    <span className="lp-dipchip">
                      <Icon n="down" />
                      Reach down this week
                    </span>
                  </p>
                </div>
                <dl className="lp-rows">
                  <div className="lp-row">
                    <dt>About</dt>
                    <dd>
                      <span className="lp-empty lp-empty--about">No About section yet.</span>
                      <span className="lp-about">{F.PROFILE.aboutAfter}</span>
                    </dd>
                  </div>
                  <div className="lp-row">
                    <dt>Featured</dt>
                    <dd>
                      <span className="lp-add">+ Add featured</span>
                      <ul className="lp-feat">
                        {FEATURED.map((f) => (
                          <li key={f.tag}>
                            <Icon n={f.icon} />
                            <span className="lp-pill">{f.tag}</span>
                            <span className="lp-feat__text">
                              {f.text}
                              {f.members ? (
                                <>
                                  {" "}
                                  · <b data-out="members">0</b> members
                                </>
                              ) : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div className="lp-row">
                    <dt>Activity</dt>
                    <dd>
                      <span className="lp-empty lp-empty--posts">No recent posts</span>
                      <ul className="lp-act">
                        {POSTS.map((p) => (
                          <li key={p.text}>
                            <span className="lp-pill">{p.tag}</span>
                            <span className="lp-act__text">{p.text}</span>
                            <span className="lp-likes">
                              <Icon n="heart" />
                              <b data-out="likes">0</b>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Notifications (newest on top) */}
            <div className="lp-notes" aria-hidden="true">
              <ol className="lp-notes__list">
                {NOTES.map((n, i) => (
                  <li
                    className={"lp-note" + (n.tone ? " lp-note--" + n.tone : "")}
                    key={n.title}
                    style={{ order: -i }}
                  >
                    <div className="lp-note__in lp-glass">
                      <span className="lp-note__icon">
                        <Icon n={n.icon} />
                      </span>
                      <div className="lp-note__text">
                        <p className="lp-note__top">
                          <span>{n.app}</span>
                          <span>Day {Math.floor(n.d)}</span>
                        </p>
                        <p className="lp-note__title">{n.title}</p>
                        <p className="lp-note__body">{n.body}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Interactive timeline */}
            <div className="lp-time">
              <div
                className="lp-time__line"
                aria-hidden="true"
                onClick={onLineClick}
              >
                {STAGES.map((s) => (
                  <span
                    className="lp-time__dot"
                    key={s.day}
                    style={{ "--at": (s.day / 180).toFixed(4) }}
                  />
                ))}
              </div>
              <ol className="lp-axis">
                {[0, 1, 2, 3, 4, 5].map((m) => (
                  <li key={m}>
                    <button
                      type="button"
                      className="lp-ax"
                      onClick={() => goMonth(m)}
                      aria-label={`Go to month ${m + 1}`}
                    >
                      <span className="lp-ax__long">Month </span>
                      <span className="lp-ax__short">M</span>
                      {m + 1}
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <p className="lp-sr" aria-live="polite" data-out="announce" />
          </div>
        </div>
      </div>

      {/* Day 0 and Day 180 side by side */}
      <div className="wrap lp-end">
        <h3 className="lp-end__h">
          Day 0 and day 180, <em>side by side.</em>
        </h3>
        <div className="lp-vs">
          <div className="lp-mini lp-glass lp-mini--before">
            <p className="lp-mini__day">Day 0</p>
            <div className="lp-mini__banner">
              <BannerStack at={0} />
            </div>
            <span className="lp-mini__avatar">
              <PhotoStack at={0} />
            </span>
            <p className="lp-mini__name">{PERSON.name}</p>
            <p className="lp-mini__head">{OLD_HEADLINE}</p>
            <dl className="lp-mini__rows">
              {F.FINALE.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.before}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lp-mini lp-glass lp-mini--after">
            <p className="lp-mini__day">Day 180</p>
            <div className="lp-mini__banner">
              <BannerStack />
            </div>
            <span className="lp-mini__avatar">
              <PhotoStack />
            </span>
            <p className="lp-mini__name">{PERSON.name}</p>
            <p className="lp-mini__head">{NEW_HEADLINE}</p>
            <dl className="lp-mini__rows">
              {F.FINALE.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.after}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="lp-end__cta">
          <CallButton className="lp-callwide">Book a call</CallButton>
          <p className="lp-end__note">
            Illustrative journey. Real results depend on your niche, starting point and consistency.
          </p>
        </div>
      </div>
    </section>
  );
}

export default memo(LivingProfile);