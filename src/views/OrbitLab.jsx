import Orbit180 from '../sections/home/orbit180/Orbit180';

// #orbit-lab: a hidden preview of the new "first 180 days" section (ORBIT · 180). Not linked from anywhere.
// The home page still shows SixMonths until the swap is approved. Add ?orbit=full|lite|static to force a tier.
export default function OrbitLab() {
  return (
    <>
      <div className="wrap" style={{ paddingBlock: 'calc(var(--nav-bottom) + 3rem) 4rem' }}>
        <p className="eyebrow">Preview · not linked from the site</p>
        <h1 style={{ marginTop: '.75rem' }}>Orbit lab</h1>
        <p className="lede" style={{ marginTop: '1rem' }}>
          The new 180-day section on its own. Scroll down to play it. Use the sun/moon button in the section to switch
          light and dark.
        </p>
      </div>
      <Orbit180 id="orbit-180" />
      <div className="wrap" style={{ paddingBlock: '6rem' }}>
        <p className="muted">End of preview.</p>
      </div>
    </>
  );
}
