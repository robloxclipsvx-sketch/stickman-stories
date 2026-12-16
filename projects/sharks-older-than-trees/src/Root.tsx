import {Composition} from 'remotion';
import timeline from '../TIMELINE.json';
import scene from '../SCENE.json';
import {SharksTrees} from './scenes/SharksTrees';

export const Root = () => (
	<Composition
		id="SharksTrees"
		component={SharksTrees}
		width={scene.width}
		height={scene.height}
		fps={timeline.fps}
		durationInFrames={timeline.durationInFrames}
	/>
);
