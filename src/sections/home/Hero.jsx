import CallButton from "../../components/CallButton";

// Hero artwork: save "Dreamy Classical Bust in a Golden Gallery.png" as public/hero-bust.png
const HERO_IMAGE = "/hero-bust.webp";

export default function Hero() {
  return (
    <section className="hero photo on-photo ha-hero" id="top">
      <div className="ha-hero__bg" aria-hidden="true">
        <img
          className="ha-hero__img"
          src={HERO_IMAGE}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
      </div>

      <div className="wrap ha-hero__inner">
        <h1>
          <span className="ha-hero__l1">You have the expertise.</span>
          <em>We make it visible.</em>
        </h1>
        <p className="ha-hero__sub">
          Strategic LinkedIn personal branding for leaders in Tax, Finance and Technology
        </p>
        <div className="cluster ha-hero__cta">
          <CallButton className="callbtn--gold ha-hero__btn" booking>
            Book a call
          </CallButton>
        </div>
      </div>
    </section>
  );
}