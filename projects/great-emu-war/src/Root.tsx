import {Composition} from 'remotion';
import timeline from '../TIMELINE.json';
import {GreatEmuWar} from './scenes/GreatEmuWar';

export const Root = () => (
  <Composition
    id="GreatEmuWar"
    component={GreatEmuWar}
    width={1080}
    height={1920}
    fps={timeline.fps}
    durationInFrames={timeline.durationInFrames}
  />
);
