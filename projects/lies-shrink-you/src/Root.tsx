import {Composition} from 'remotion';
import timeline from '../TIMELINE.json';
import scene from '../SCENE.json';
import {LiesShrink} from './scenes/LiesShrink';

export const Root = () => (
	<Composition
		id="LiesShrink"
		component={LiesShrink}
		width={scene.width}
		height={scene.height}
		fps={timeline.fps}
		durationInFrames={timeline.durationInFrames}
	/>
);
