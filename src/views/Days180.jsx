// REPLACED 16 Nov 2026, on request: the Transformation tab no longer shows the ORBIT · 180 animation. Was:
// import Orbit180 from '../sections/home/orbit180/Orbit180';
// export default function Days180() {
//   return <Orbit180 id="orbit-180" />;
// }
// Now it shows "How would your profile transform in 180 days?" (the living profile, until now #8 on the home page,
// where it is removed). Its section number is hidden on this page (.view-180 .lp-marker in living-profile.css).
import LivingProfile from '../sections/home/LivingProfile';

export default function Days180() {
  return <LivingProfile />;
}
