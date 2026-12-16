import React, {useMemo} from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {Box, Cyl, Blob, Prism, checkerTex, rng} from '../shared/Toon3D';
import {smoother, mixCam, push, projector, depth, type Cam, type V} from '../shared/cam';
import {Person, Inked, type Look, type Pose} from '../shared/Person';
import {Burst, Sparkle, Dust, Question} from '../shared/Critters';
import {Shell, flashAt} from '../shared/Shell';
import {GLB} from '../shared/GLB';
import {Backdrop} from '../shared/Backdrop';
import {CaptionsOverlay} from '../components/CaptionsOverlay';
import timeline from '../../TIMELINE.json';
import alignment from '../../ALIGNMENT.json';

const ci = (f: number, a: number[], b: number[]) => interpolate(f, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const FPS = 24;
const W = 720;
const H = 1280;

type Shot = {id: string; a: number; b: number; beat: string};
const shots = timeline.shots as unknown as Shot[];
const phrases = (alignment as unknown as {phrases: {s: number; e: number; beat: string}[]}).phrases;
const FULL = timeline.durationInFrames;

// ---------------------------------------------------------------- sections
type Key = 'room' | 'cup' | 'ant' | 'mystery' | 'explain' | 'shoe' | 'final';
const phraseAt = (f: number): number => {
	const i = phrases.findIndex((p) => f < p.e * FPS);
	return i === -1 ? phrases.length - 1 : i;
};
// phrase index -> world key: L1-3 room, L4 cup, L5-6 ant, L7 mystery, L8-9 explain, L10-11 shoe, L12-13 final
const PI_KEY: Key[] = ['room', 'room', 'room', 'cup', 'ant', 'ant', 'mystery', 'explain', 'explain', 'shoe', 'shoe', 'final', 'final'];
const sceneKey = (f: number): Key => PI_KEY[Math.min(phraseAt(f), PI_KEY.length - 1)];
const SECTIONS: {key: Key; a: number; b: number}[] = (() => {
	const out: {key: Key; a: number; b: number}[] = [];
	for (let f = 0; f < FULL; f++) {
		const k = sceneKey(f);
		const last = out[out.length - 1];
		if (last && last.key === k) last.b = f + 1;
		else out.push({key: k, a: f, b: f + 1});
	}
	return out;
})();
const sectionAt = (f: number): {key: Key; a: number; b: number} => SECTIONS.find((s) => f >= s.a && f < s.b) ?? SECTIONS[SECTIONS.length - 1];

// ---------------------------------------------------------------- story clocks (frames)
const span = (i: number) => ({a: phrases[i].s * FPS, b: phrases[i].e * FPS});
const LIE1 = span(2).a + (span(2).b - span(2).a) * 0.45; // "أنا لم ألمسه" -> half height
const LIE2 = span(3).a + (span(3).b - span(3).a) * 0.72; // cat excuse -> cup size
const LIE3 = span(4).a + (span(4).b - span(4).a) * 0.55; // blame the neighbor -> ant size
const TRUTH = span(9).a + (span(9).b - span(9).a) * 0.62; // confession -> full height
const FALL = span(1).a + (span(1).b - span(1).a) * 0.35; // trophy slips

const leoScale = (f: number): number => {
	if (f < LIE1) return 1;
	if (f < LIE2) return ci(f, [LIE1, LIE1 + 7, LIE1 + 14], [1, 0.44, 0.5]);
	if (f < LIE3) return ci(f, [LIE2, LIE2 + 7, LIE2 + 14], [0.5, 0.19, 0.22]);
	if (f < TRUTH) return ci(f, [LIE3, LIE3 + 7, LIE3 + 14], [0.22, 0.1, 0.12]);
	return ci(f, [TRUTH, TRUTH + 8, TRUTH + 15], [0.12, 1.14, 1.0]);
};
const LEO_HOME: Record<Key, V> = {
	room: [-0.35, 0, 0.4],
	cup: [0.0, 0, 0.5],
	ant: [0.0, 0, 0.3],
	mystery: [-0.1, 0, 0.25],
	explain: [0.45, 0, 0.3],
	shoe: [-0.45, 0, 0.55],
	final: [-0.35, 0, 0.5],
};

// ---------------------------------------------------------------- cameras (dist 5.5-8.0, look centred)
const cams: Record<Key, Cam[]> = {
	room: [
		{pos: [1.9, 1.85, 6.1], look: [0.1, 1.15, 0.1], fov: 36, roll: 0},
		{pos: [-2.2, 2.3, 6.4], look: [-0.2, 1.2, -0.2], fov: 44, roll: -2},
		{pos: [2.6, 1.5, 5.9], look: [0.3, 1.0, 0.2], fov: 33, roll: 2.5},
	],
	cup: [
		{pos: [1.6, 1.35, 6.0], look: [0.15, 0.55, 0.3], fov: 34, roll: 0},
		{pos: [-1.8, 1.7, 6.2], look: [-0.1, 0.7, 0.1], fov: 40, roll: -2.5},
	],
	ant: [
		{pos: [1.4, 0.75, 5.7], look: [0.0, 0.14, 0.2], fov: 30, roll: 2},
		{pos: [-1.5, 0.9, 5.8], look: [-0.05, 0.16, 0.1], fov: 34, roll: -3},
	],
	mystery: [
		{pos: [1.5, 1.15, 6.0], look: [-0.05, 0.3, 0.15], fov: 33, roll: -2.5},
		{pos: [-1.7, 1.5, 6.3], look: [-0.1, 0.35, 0.0], fov: 40, roll: 2},
	],
	explain: [
		{pos: [1.7, 1.3, 5.9], look: [0.3, 0.4, 0.1], fov: 32, roll: 2},
		{pos: [-1.6, 1.6, 6.1], look: [0.2, 0.5, 0.0], fov: 38, roll: -2},
	],
	shoe: [
		{pos: [1.8, 1.5, 6.2], look: [0.1, 0.7, 0.4], fov: 35, roll: -2},
		{pos: [-1.9, 1.2, 5.8], look: [-0.2, 0.6, 0.3], fov: 31, roll: 2.5},
		{pos: [1.3, 2.1, 6.5], look: [0.0, 0.9, 0.2], fov: 42, roll: 0},
	],
	final: [
		{pos: [-2.0, 1.9, 6.4], look: [-0.15, 1.0, 0.1], fov: 40, roll: 0},
		{pos: [2.3, 1.55, 6.6], look: [0.2, 1.05, 0.0], fov: 36, roll: -2},
	],
};
const camAt = (f: number): Cam => {
	const sec = sectionAt(f);
	const list = cams[sec.key];
	const base = list[0];
	const idx = SECTIONS.indexOf(sec);
	const prev = idx > 0 ? cams[SECTIONS[idx - 1].key][0] : base;
	const u = smoother(Math.min(1, Math.max(0, (f - sec.a) / 24)));
	const eased = mixCam(prev, base, u);
	const drift = Math.min(1, (f - sec.a) / Math.max(1, sec.b - sec.a));
	return push(eased, drift * 0.06);
};
const shotCamAt = (f: number): Cam => {
	const idx = Math.max(0, shots.findIndex((s) => s.a <= f && s.b > f));
	const sec = sectionAt(f);
	const target = cams[sec.key][idx % cams[sec.key].length];
	const shot = shots[idx] ?? {a: 0};
	const glide = smoother(Math.min(1, Math.max(0, (f - shot.a) / 12)));
	return mixCam(camAt(f), target, glide);
};

// ---------------------------------------------------------------- cast looks
const LEO: Look = {
	skin: '#f7e3cf',
	outfit: {style: 'shirt', main: '#e05a47', second: '#fff3e6', trim: '#3a2b45'},
	boots: '#3a2b45',
};
const ROOMIE: Look = {
	skin: '#e8c9a8',
	outfit: {style: 'sweater', main: '#4a6fd4', second: '#e8eefc', trim: '#2b3a55'},
	boots: '#22303f',
};

const leoPose = (f: number, key: Key): Pose => {
	const justShrunk = (m: number) => f >= m && f < m + 16;
	if (justShrunk(LIE1)) return {facing: 1, eyes: 'wide', mouth: 'o', armL: -64, armR: -64, lean: -5, bob: 2};
	if (justShrunk(LIE2)) return {facing: 1, eyes: 'wide', mouth: 'o', armL: -58, armR: -58, lean: 4, bob: 2};
	if (justShrunk(LIE3)) return {facing: 1, eyes: 'wide', mouth: 'o', armL: -50, armR: -50, lean: -3, bob: 2};
	if (f >= TRUTH && f < TRUTH + 22) return {facing: -1, eyes: 'wide', mouth: 'grin', armL: -70, armR: -70, lean: 0};
	switch (key) {
		case 'room':
			return f < FALL
				? {facing: 1, eyes: 'open', mouth: 'smile', armR: -26, armL: 8, lookX: 0.6}
				: {facing: 1, eyes: 'wide', mouth: 'o', armR: -40, armL: 22, lean: 6};
		case 'cup':
			return {facing: 1, eyes: 'wide', mouth: 'o', armL: 34, armR: 34, lean: 4, bob: 1};
		case 'ant':
			return {facing: -1, eyes: 'wide', mouth: 'o', armL: 44, armR: 44, lean: -4};
		case 'mystery':
			return {facing: 1, eyes: 'wide', mouth: 'o', lookX: 0.4, armR: -30, armL: 26, headTilt: -4};
		case 'explain':
			return {facing: 1, eyes: 'lidded', mouth: 'wobble', lean: 7, armL: 16, armR: 16, headTilt: 5};
		case 'shoe':
			return f < TRUTH
				? {facing: 1, eyes: 'angry', mouth: 'o', armR: -72, armL: 20, lean: -4}
				: {facing: -1, eyes: 'open', mouth: 'grin', armL: -56, armR: -56, lean: 0};
		case 'final':
			return f < span(12).a + 34
				? {facing: -1, eyes: 'lidded', mouth: 'wobble', lean: 7, headTilt: 8, armL: 10, armR: 10}
				: {facing: -1, eyes: 'lidded', mouth: 'dash', armL: 48, armR: 48, lean: 0};
	}
};

const roomiePose = (f: number): Pose =>
	f < FALL
		? {facing: -1, eyes: 'open', mouth: 'smile', armL: -16, armR: -10, lookX: -0.5}
		: f < span(3).b
		? {facing: -1, eyes: 'angry', mouth: 'frown', armR: -52, armL: 24, lean: 3, lookX: -0.7}
		: {facing: -1, eyes: 'angry', mouth: 'frown', armL: 44, armR: 44, lean: 2, lookX: -0.6};

// ---------------------------------------------------------------- 2D cast rigs
const Cat: React.FC<{x: number; y: number; h: number; facing: 1 | -1; t: number}> = ({x, y, h, facing, t}) => {
	const s = h / 160;
	const bob = Math.sin(t * 0.55) * 4;
	return (
		<g transform={`translate(${x},${y + bob}) scale(${facing * s},${s})`}>
			<path d="M-58,-10 C-80,-18 -88,-42 -74,-58" stroke="#2a1a26" strokeWidth={7} fill="none" strokeLinecap="round" />
			<Inked d="M-56,-4 C-56,-30 -30,-46 4,-46 C40,-46 64,-30 64,-8 C64,10 40,22 4,22 C-30,22 -56,12 -56,-4 Z" fill="#3a3f52" thin={3} heavy={4} />
			<Inked d="M44,-48 L42,-74 L66,-58 Z" fill="#3a3f52" thin={3} heavy={3.6} />
			<Inked d="M76,-54 L90,-76 L92,-50 Z" fill="#3a3f52" thin={3} heavy={3.6} />
			<circle cx={70} cy={-32} r={27} fill="#3a3f52" stroke="#2a1a26" strokeWidth={4} />
			<circle cx={63} cy={-36} r={4.6} fill="#fffefc" />
			<circle cx={79} cy={-36} r={4.6} fill="#fffefc" />
			<circle cx={64} cy={-35} r={2.3} fill="#2a1a26" />
			<circle cx={80} cy={-35} r={2.3} fill="#2a1a26" />
			<path d="M68,-24 l7,0 l-3.5,6 Z" fill="#e8a0b4" />
			<path d="M-24,-42 q7,16 3,34 M2,-46 q7,16 3,34" stroke="#2a1a26" strokeWidth={4} fill="none" opacity={0.55} />
			<path d="M-32,16 l-10,24 M0,18 l7,24 M36,14 l13,22 M52,6 l15,18" stroke="#2a1a26" strokeWidth={7} strokeLinecap="round" fill="none" />
		</g>
	);
};

// ---------------------------------------------------------------- 3D props
const TrophyBody: React.FC = () => (
	<group>
		<Cyl p={[0, 0.3, 0]} rt={0.12} rb={0.075} h={0.22} color="#e8b23a" seg={16} />
		<Cyl p={[0, 0.15, 0]} rt={0.03} rb={0.05} h={0.1} color="#d9a233" seg={10} />
		<Box s={[0.22, 0.05, 0.22]} p={[0, 0.025, 0]} color="#8a5a3a" />
		<Blob p={[0, 0.42, 0]} r={0.045} color="#ffd75e" detail={2} />
	</group>
);

const HeldTrophy: React.FC<{f: number}> = ({f}) => {
	const u = ci(f, [FALL, FALL + 15], [0, 1]);
	if (u >= 1) return null;
	const x = -0.07 + u * 0.5;
	const y = 1.02 - (1.02 - 0.15) * u * u;
	const rot = u * 5.2;
	return (
		<group position={[x, y, 0.55]} rotation={[rot * 0.7, rot * 0.35, rot]}>
			<TrophyBody />
		</group>
	);
};

const Shards: React.FC<{f: number}> = ({f}) => {
	const on = f >= FALL + 14;
	const pieces = useMemo(
		() =>
			Array.from({length: 9}, (_, i) => {
				const r = rng(40 + i);
				const ang = r() * Math.PI * 2;
				const rad = 0.12 + r() * 0.5;
				return {
					x: 0.43 + Math.cos(ang) * rad,
					z: 0.55 + Math.sin(ang) * rad * 0.7,
					ry: r() * Math.PI,
					s: 0.1 + r() * 0.16,
					gold: i % 4 === 0,
				};
			}),
		[],
	);
	if (!on) return null;
	return (
		<group>
			{pieces.map((p, i) => (
				<Box
					key={i}
					s={[p.s, 0.03, p.s * 0.75]}
					p={[p.x, 0.02, p.z]}
					r={[0, p.ry, (i % 2 ? 1 : -1) * 0.06]}
					color={p.gold ? '#e8b23a' : '#f2ede4'}
				/>
			))}
		</group>
	);
};

const CoffeeCup: React.FC = () => (
	<group position={[0.66, 0, 0.78]}>
		<Cyl p={[0, 0.02, 0]} rt={0.3} rb={0.3} h={0.04} color="#f2ede4" seg={20} />
		<Cyl p={[0, 0.24, 0]} rt={0.22} rb={0.16} h={0.42} color="#f7f3ea" seg={20} />
		<Cyl p={[0, 0.43, 0]} rt={0.195} rb={0.195} h={0.03} color="#4a2f1e" seg={20} />
		<mesh position={[0.26, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
			<torusGeometry args={[0.11, 0.035, 8, 16]} />
			<meshStandardMaterial color="#f7f3ea" roughness={0.9} />
		</mesh>
	</group>
);

const GiantShoe: React.FC = () => (
	<group position={[0.6, 0, 1.4]} rotation={[0, -0.55, 0]} scale={[1.35, 1.35, 1.35]}>
		<Box s={[0.5, 0.1, 1.6]} p={[0, 0.05, 0]} color="#f2ede4" />
		<Box s={[0.46, 0.34, 1.02]} p={[0, 0.27, -0.2]} color="#33415e" />
		<Blob p={[0, 0.24, 0.48]} r={0.26} color="#33415e" detail={2} />
		<Blob p={[0, 0.42, -0.52]} r={0.2} color="#3d4d70" detail={2} />
		{[0.16, -0.02, -0.2].map((z) => (
			<Box key={z} s={[0.34, 0.03, 0.05]} p={[0, 0.44, z]} color="#f2ede4" ink={false} />
		))}
	</group>
);

const Balance: React.FC<{f: number}> = ({f}) => {
	const tip = ci(f, [span(8).a, span(8).b], [0.12, 0.42]);
	return (
		<group position={[-0.75, 0, 0.3]}>
			<Prism w={0.5} h={0.44} d={0.16} p={[0, 0, 0]} color="#5a4a7a" />
			<group position={[0, 0.5, 0]} rotation={[0, 0, tip]}>
				<Box s={[1.7, 0.06, 0.22]} p={[0, 0, 0]} color="#8a7a9a" />
				<Blob p={[-0.72, 0.17, 0]} r={0.18} color="#2a1f3d" detail={2} />
				<Blob p={[0.72, 0.1, 0]} r={0.09} color="#e8b23a" detail={2} />
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- world
type Mood = 'day' | 'mystery' | 'night' | 'golden';
const MOODS: Record<Mood, {file: string; key: number[]; hemi: [string, string, number]; fog: [string, number, number]} > = {
	day: {file: 'bg/city-day.jpg', key: [-7, 8, 4], hemi: ['#cfe0ff', '#9a7a5f', 0.55], fog: ['#e8dcc8', 34, 150]},
	mystery: {file: 'bg/city-dusk.jpg', key: [-6, 7, 3], hemi: ['#a8b4ff', '#5a4a7a', 0.5], fog: ['#c9cbe8', 30, 140]},
	night: {file: 'bg/city-dusk.jpg', key: [4, 8, 5], hemi: ['#5a6adf', '#241a3a', 0.45], fog: ['#2a2450', 26, 130]},
	golden: {file: 'bg/city-dusk.jpg', key: [-8, 5, 6], hemi: ['#ffd9b0', '#7a5a8a', 0.5], fog: ['#e8b98c', 32, 150]},
};
const MOOD_LIGHT: Record<Mood, number> = {day: 3.2, mystery: 2.2, night: 1.9, golden: 3.0};
const MOOD_KEY_COLOR: Record<Mood, string> = {day: '#ffe9c4', mystery: '#cfd8ff', night: '#8fa8ff', golden: '#ffcf8a'};

const RoomWorld: React.FC<{f: number; mood: Mood; shoe: boolean; balance: boolean}> = ({f, mood, shoe, balance}) => {
	const floorMap = useMemo(() => checkerTex('#e8d7bd', '#d9c1a2', 5, [14, 14]), []);
	const m = MOODS[mood];
	return (
		<group>
			<directionalLight
				position={m.key as [number, number, number]}
				intensity={MOOD_LIGHT[mood]}
				color={MOOD_KEY_COLOR[mood]}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-bias={-0.0006}
			/>
			<hemisphereLight args={m.hemi} />
			<fog attach="fog" args={m.fog} />
			<Backdrop file={m.file} radius={70} horizon={1.6} hFrac={0.36} copies={3} />
			{/* floor tiles */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[40, 40]} />
				<meshStandardMaterial map={floorMap} roughness={0.95} />
			</mesh>
			{/* back wall with a window opening (x -1.4..1.4, y 1.0..2.6) */}
			<Box s={[4.6, 3.4, 0.2]} p={[-3.7, 1.7, -4.5]} color="#f3ead8" />
			<Box s={[4.6, 3.4, 0.2]} p={[3.7, 1.7, -4.5]} color="#f3ead8" />
			<Box s={[2.8, 1.0, 0.2]} p={[0, 0.5, -4.5]} color="#f3ead8" />
			<Box s={[2.8, 0.8, 0.2]} p={[0, 3.0, -4.5]} color="#f3ead8" />
			{/* window frame */}
			<Box s={[0.08, 1.6, 0.26]} p={[-1.44, 1.8, -4.5]} color="#fbf6ee" ink={false} />
			<Box s={[0.08, 1.6, 0.26]} p={[1.44, 1.8, -4.5]} color="#fbf6ee" ink={false} />
			<Box s={[2.96, 0.08, 0.26]} p={[0, 1.04, -4.5]} color="#fbf6ee" ink={false} />
			<Box s={[2.96, 0.08, 0.26]} p={[0, 2.56, -4.5]} color="#fbf6ee" ink={false} />
			<Box s={[0.06, 1.6, 0.24]} p={[0, 1.8, -4.5]} color="#fbf6ee" ink={false} />
			<Box s={[2.8, 0.06, 0.24]} p={[0, 1.8, -4.5]} color="#fbf6ee" ink={false} />
			{/* side walls + neighbor door */}
			<Box s={[0.2, 3.4, 7]} p={[-5.6, 1.7, -1.0]} color="#efe3cf" />
			<Box s={[0.2, 3.4, 7]} p={[5.6, 1.7, -1.0]} color="#efe3cf" />
			<Box s={[0.24, 2.3, 1.15]} p={[-5.44, 1.15, -1.2]} color="#9a6a42" />
			<Blob p={[-5.28, 1.15, -0.82]} r={0.05} color="#e8b23a" detail={2} />
			{/* shelf with books */}
			<Box s={[2.0, 0.1, 0.45]} p={[1.55, 1.35, -3.9]} color="#a97f4e" />
			<Box s={[0.08, 0.3, 0.36]} p={[0.8, 1.1, -3.9]} color="#8a6a42" />
			<Box s={[0.08, 0.3, 0.36]} p={[2.3, 1.1, -3.9]} color="#8a6a42" />
			<Box s={[0.16, 0.34, 0.3]} p={[1.1, 1.57, -3.9]} color="#c96f5a" />
			<Box s={[0.14, 0.3, 0.3]} p={[1.3, 1.55, -3.9]} color="#4a6fd4" />
			<Box s={[0.18, 0.32, 0.3]} p={[1.5, 1.56, -3.9]} color="#5aa04c" />
			{/* sofa */}
			<group position={[-2.5, 0, -1.3]} rotation={[0, 0.35, 0]}>
				<Box s={[1.7, 0.5, 0.75]} p={[0, 0.35, 0]} color="#c96f5a" />
				<Box s={[1.7, 0.55, 0.2]} p={[0, 0.8, -0.3]} color="#b85f4b" />
				<Box s={[0.2, 0.5, 0.75]} p={[-0.85, 0.55, 0]} color="#b85f4b" />
				<Box s={[0.2, 0.5, 0.75]} p={[0.85, 0.55, 0]} color="#b85f4b" />
			</group>
			{/* reused GLB: floor lamp */}
			<GLB file="models/lamp.glb" p={[-3.7, 0, -3.3]} height={1.85} />
			{/* story props */}
			<HeldTrophy f={f} />
			<Shards f={f} />
			<CoffeeCup />
			{shoe ? <GiantShoe /> : null}
			{balance ? <Balance f={f} /> : null}
		</group>
	);
};

// ---------------------------------------------------------------- main
export const LiesShrink: React.FC = () => {
	const f = useCurrentFrame();
	const c = shotCamAt(f);
	const P = projector(c, W, H);
	const sec = sectionAt(f);
	const key = sec.key;
	const mood: Mood = key === 'room' || key === 'cup' || key === 'ant' ? 'day' : key === 'mystery' ? 'mystery' : key === 'explain' ? 'night' : 'golden';
	const cast: {d: number; n: React.ReactNode}[] = [];
	const add = (p: V, n: React.ReactNode, order = 0) => cast.push({d: depth(c, p) - order, n});

	// --- Leo, present in every shot, scaling through the lie beats
	const home = LEO_HOME[key];
	const scale = leoScale(f);
	const le = P(home);
	add(
		home,
		<Person key="leo" x={le.x} y={le.y} h={le.ppm * 1.72 * scale} look={LEO} t={f} pose={leoPose(f, key)} />,
		0,
	);

	// --- roommate only while the confrontation is live (room + cup)
	if (key === 'room' || key === 'cup') {
		const rp: V = key === 'room' ? [0.8, 0, -0.2] : [0.85, 0, -0.3];
		const re = P(rp);
		add(rp, <Person key="roomie" x={re.x} y={re.y} h={re.ppm * 1.78} look={ROOMIE} t={f} pose={roomiePose(f)} />, 1);
	}

	// --- stray cat dash during the cat excuse (line 4)
	if (key === 'cup' || (key === 'room' && f >= span(3).a)) {
		const u = ci(f, [span(3).a + 4, span(3).a + 46], [0, 1]);
		if (u > 0 && u < 1) {
			const cx = 3.9 - u * 7.8;
			const cp: V = [cx, 0, 1.7];
			const ce = P(cp);
			add(cp, <Cat key="cat" x={ce.x} y={ce.y} h={ce.ppm * 0.55} facing={-1} t={f} />, 2);
		}
	}

	// --- shrink / regrow bursts
	const burstAt = (m: number, pos: V, color?: string) => {
		if (f >= m - 2 && f < m + 16) {
			const bp = P(pos);
			add(pos, <Burst key={`b${Math.round(m)}`} x={bp.x} y={bp.y} o={ci(f, [m - 2, m + 2, m + 14], [0, 1, 0])} r={30 + (f - (m - 2)) * 3.4} color={color} />);
		}
	};
	burstAt(LIE1, [home[0], 1.05, home[2]], '#ffd34d');
	burstAt(LIE2, [home[0], 0.5, home[2]], '#ffd34d');
	burstAt(LIE3, [home[0], 0.24, home[2]], '#ffd34d');
	burstAt(TRUTH, [home[0], 1.0, home[2]], '#8ff0a0');
	if (f >= TRUTH + 14 && f < TRUTH + 40) {
		const sp: V = [home[0] + 0.4, 1.7, home[2]];
		const se = P(sp);
		add(sp, <Sparkle key="spk" x={se.x} y={se.y} s={ci(f, [TRUTH + 14, TRUTH + 20, TRUTH + 36], [0, 2, 0])} o={ci(f, [TRUTH + 14, TRUTH + 20, TRUTH + 38], [0, 1, 0])} rot={f * 5} />);
	}

	// --- trophy impact dust
	if (f >= FALL + 14 && f < FALL + 30) {
		const dp: V = [0.43, 0.1, 0.55];
		const de = P(dp);
		add(dp, <Dust key="dust" x={de.x} y={de.y} s={de.ppm / 240} o={0.85} />);
	}

	// --- mystery question mark above tiny Leo
	if (key === 'mystery') {
		const qp: V = [0.15, 1.15, 0.3];
		const qe = P(qp);
		add(qp, <Question key="q" x={qe.x} y={qe.y} s={qe.ppm * 1.4} o={ci(f, [sec.a, sec.a + 8], [0, 1])} />);
	}

	cast.sort((a, b) => b.d - a.d);

	const sky =
		mood === 'day'
			? 'linear-gradient(180deg,#8ec0f0 0%,#cfe6f7 55%,#ffe9c9 78%)'
			: mood === 'mystery'
			? 'linear-gradient(180deg,#7f93e8 0%,#b9c2f2 55%,#e2dcf4 78%)'
			: mood === 'night'
			? 'linear-gradient(180deg,#1c1a44 0%,#3a3470 55%,#6a5f9a 80%)'
			: 'linear-gradient(180deg,#ffb36b 0%,#ff9a7a 45%,#8a6f8a 78%)';
	const blur = mood === 'day' ? 1.5 : mood === 'mystery' ? 2.4 : mood === 'night' ? 2.8 : 1.9;
	const tint =
		mood === 'night'
			? '0.94 0 0 0 0  0 0.94 0 0 0.01  0 0 1.14 0 0.04  0 0 0 1 0'
			: mood === 'golden'
			? '1.1 0 0 0 0.03  0 1.0 0 0 0.01  0 0 0.9 0 0  0 0 0 1 0'
			: mood === 'mystery'
			? '1.0 0 0 0 0.01  0 0.98 0 0 0.01  0 0 1.1 0 0.02  0 0 0 1 0'
			: '1.03 0 0 0 0.01  0 0.98 0 0 0  0 0 0.92 0 0  0 0 0 1 0';

	const world = <RoomWorld f={f} mood={mood} shoe={key === 'shoe' || key === 'final'} balance={key === 'explain'} />;
	const flash = sec.a === 0 ? 0 : flashAt(f, sec.a);

	return (
		<>
			<Shell cam={c} sky={sky} blur={blur} world={world} cast={cast.map((x) => x.n)} flash={flash} tint={tint} audio="film-audio.mp3" />
			<CaptionsOverlay />
		</>
	);
};

export const LIES_SHRINK_FRAMES = FULL;
