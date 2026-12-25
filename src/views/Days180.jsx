import { memo } from 'react';
import ObsidianParticles from '../sections/home/ObsidianParticles';
import LivingProfile from '../sections/home/LivingProfile';

function Days180() {
  return (
    <>
      <div className="lp-canvas">
        <div className="ho-gridlines" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <LivingProfile />
      </div>

      <ObsidianParticles />
    </>
  );
}

export default memo(Days180);