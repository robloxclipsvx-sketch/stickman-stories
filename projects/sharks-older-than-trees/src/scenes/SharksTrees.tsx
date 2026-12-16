import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, interpolate} from 'remotion';
import {Box, Cyl, Blob, noiseTex, rng} from '../shared/Toon3D';
import {smoother, mixCam, push, projector, depth, type Cam, type V} from '../shared/cam';
import {Person, Inked, type Look} from '../shared/Person';
import {Burst, Sparkle, Dust, Question} from '../shared/Critters';
import {Shell, flashAt} from '../shared/Shell';
import {GLB} from '../shared/GLB';
import {Backdrop} from '../shared/Backdrop';
import timeline from '../../TIMELINE.json';
import alignment from '../../ALIGNMENT.json';

const ci = (f: number, a: number[], b: number[]) => interpolate(f, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

type Shot = {id: string; a: number; b: number; beat: string};
const shots = timeline.shots as unknown as Shot[];
const phrases = (alignment as unknown as {phrases: {s: number; e: number; beat: string}[]}).phrases;
const FULL = timeline.durationInFrames;

// ---------------------------------------------------------------- sections
type Key = 'ocean' | 'barren' | 'gag' | 'extinction' | 'mystery' | 'soil' | 'pool' | 'deepLife' | 'deepGlide' | 'forest';
const phraseAt = (f: number): number => {
	const i = phrases.findIndex((p) => f < p.e * 30);
	return i === -1 ? phrases.length - 1 : i;
};
const escRange = (() => {
	const s = shots.filter((x) => x.beat === 'escalation');
	return s.length ? {a: s[0].a, b: s[s.length - 1].b} : {a: 0, b: 1};
})();
const sceneKey = (f: number): Key => {
	const pi = phraseAt(f);
	const beat = phrases[pi].beat;
	if (beat === 'hook' || beat === 'setup') return 'ocean';
	if (beat === 'escalation') {
		const len = escRange.b - escRange.a;
		if (f < escRange.a + len * 0.45) return 'barren';
		if (f < escRange.a + len * 0.75) return 'gag';
		return 'extinction';
	}
	if (beat === 'mystery') return 'mystery';
	if (beat === 'explanation') {
		if (pi === 7) return 'deepLife';
		if (pi === 8) return 'soil';
		if (pi === 9) return 'pool';
		return 'deepGlide';
	}
	return 'forest';
};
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

// ---------------------------------------------------------------- cameras
const cams: Record<Key, Cam[]> = {
	ocean: [
		{pos: [0.6, 1.1, 7.5], look: [0, 1.0, 0], fov: 36, roll: 0},
		{pos: [-4, 4.5, 13], look: [-2, 1, -14], fov: 50, roll: 0},
		{pos: [2.2, 1.6, 7], look: [1.2, 1.1, -1], fov: 38, roll: -2},
	],
	barren: [
		{pos: [1.5, 1.0, 5.4], look: [0.7, 0.7, 0], fov: 34, roll: 0},
		{pos: [-3, 3.2, 11], look: [-2, 0.9, -8], fov: 48, roll: 0},
	],
	gag: [
		{pos: [1.3, 1.6, 6.4], look: [0.3, 1.1, 0], fov: 36, roll: -3},
		{pos: [0.9, 1.2, 5.6], look: [0.1, 0.7, 0.4], fov: 35, roll: 0},
	],
	extinction: [
		{pos: [1.1, 1.7, 6.8], look: [0.2, 1.4, -1], fov: 40, roll: 3},
		{pos: [-2.4, 2.6, 9], look: [-1, 1.2, -6], fov: 46, roll: -2},
	],
	mystery: [
		{pos: [1.2, 1.7, 6.6], look: [0.3, 1.3, 0], fov: 36, roll: -3},
		{pos: [-1.6, 2.4, 8.4], look: [-0.4, 1.2, -3], fov: 42, roll: 2},
	],
	soil: [
		{pos: [1.4, 1.4, 5.6], look: [0.4, 0.6, 0], fov: 34, roll: 0},
		{pos: [-1.2, 2.4, 6.6], look: [-0.2, 0.4, 0], fov: 40, roll: 2},
	],
	pool: [
		{pos: [1.6, 1.9, 7.4], look: [0, 1.0, 0], fov: 38, roll: 0},
		{pos: [0.7, 1.3, 5.2], look: [-0.2, 0.7, 0], fov: 34, roll: 2},
	],
	deepLife: [
		{pos: [-2, 2.6, 10], look: [-1, 1.2, -6], fov: 46, roll: 0},
		{pos: [1.2, 1.6, 6.6], look: [0.2, 1.1, 0], fov: 36, roll: -3},
	],
	deepGlide: [
		{pos: [0.4, 1.3, 6.2], look: [0, 1.1, 0], fov: 35, roll: -4},
		{pos: [-2.6, 2.2, 9], look: [-0.6, 1.2, -4], fov: 44, roll: 2},
	],
	forest: [
		{pos: [-3, 3.0, 10.5], look: [-2, 1.1, -7], fov: 48, roll: 0},
		{pos: [1.2, 1.7, 7], look: [0.2, 1.25, 0], fov: 36, roll: -3},
		{pos: [-1.2, 1.1, 6], look: [-0.4, 1.3, -2], fov: 40, roll: 3},
	],
};
const camAt = (f: number): Cam => {
	const sec = sectionAt(f);
	const list = cams[sec.key];
	const base = list[0];
	const prev = SECTIONS.indexOf(sec) > 0 ? cams[SECTIONS[SECTIONS.indexOf(sec) - 1].key][0] : base;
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

// ---------------------------------------------------------------- shark rig (2D, house ink)
const Shark: React.FC<{x: number; y: number; h: number; facing?: 1 | -1; t?: number; fin?: boolean; tint?: string; wake?: boolean}> = ({
	x, y, h, facing = 1, t = 0, fin = false, tint, wake = false,
}) => {
	const s = h / 300;
	const bob = Math.sin(t * 0.07) * 5;
	const sway = Math.sin(t * 0.14) * 9;
	const body = tint ?? '#6d8299';
	const finC = tint ? new THREE.Color(tint).multiplyScalar(0.85).getStyle() : '#5f7f9c';
	if (fin) {
		return (
			<g transform={`translate(${x},${y + bob}) scale(${facing * s},${s})`}>
				<Inked d="M-16,2 C-8,-44 12,-58 46,-64 C36,-42 30,-16 30,2 Z" fill={finC} thin={3} heavy={4} />
				{wake ? (
					<path d="M-76,8 q28,-9 58,0 M-104,18 q38,-10 78,0" stroke="#eaf6fb" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
				) : null}
			</g>
		);
	}
	return (
		<g transform={`translate(${x},${y + bob}) scale(${facing * s},${s})`}>
			<g transform={`rotate(${sway}, -118, 0)`}>
				<Inked d="M-116,0 C-146,-8 -168,-36 -178,-56 C-162,-40 -148,-22 -140,-8 C-148,12 -160,34 -168,54 C-154,34 -136,12 -114,4 Z" fill={finC} thin={3} heavy={4} />
			</g>
			<Inked d="M-4,14 C-22,34 -44,46 -68,50 C-50,30 -32,16 -14,8 Z" fill={finC} thin={2.4} heavy={3.4} />
			<Inked d="M176,0 C158,-30 116,-50 58,-52 C2,-54 -52,-40 -98,-18 C-118,-8 -128,0 -130,6 C-108,20 -58,42 2,46 C72,50 140,32 176,6 C182,4 182,-2 176,0 Z" fill={body} thin={3.4} heavy={4.6} />
			<path d="M150,12 C120,30 60,42 -4,42 C-52,40 -92,26 -118,12 C-84,28 -26,42 30,40 C88,38 132,26 150,12 Z" fill="#dfe9f0" opacity={0.95} />
			<Inked d="M38,-50 C44,-76 58,-92 80,-102 C74,-80 72,-62 74,-48 Z" fill={finC} thin={2.8} heavy={3.8} />
			<path d="M118,-24 v32 M106,-28 v34 M94,-30 v34" stroke="#2a1a26" strokeWidth={3} strokeLinecap="round" opacity={0.75} />
			<path d="M170,10 q-16,10 -34,11" stroke="#2a1a26" strokeWidth={3.4} fill="none" strokeLinecap="round" />
			<circle cx={140} cy={-14} r={8} fill="#fffefc" stroke="#2a1a26" strokeWidth={2.6} />
			<circle cx={143} cy={-13} r={4} fill="#2a1a26" />
		</g>
	);
};

// ---------------------------------------------------------------- cast looks
const EXPLORER: Look = {
	skin: '#f7e3cf',
	outfit: {style: 'shirt', main: '#2f8f83', second: '#e8f2ee', trim: '#2b3a55'},
	boots: '#22303f',
};

// ---------------------------------------------------------------- world pieces
const Water: React.FC<{f: number; tone?: string; dark?: boolean}> = ({f, tone = '#2e8fae', dark = false}) => {
	const map = useMemo(
		() => noiseTex(tone, dark ? ['#0f4d6c', '#17618a', '#0a3c58', '#2b7fa6'] : ['#267ba0', '#3aa3c4', '#1f6f94', '#59bbd6'], 43, [8, 8], 300, 8, 46, 0.32),
		[tone, dark],
	);
	useLayoutEffect(() => {
		map.offset.x = (f * 0.0009) % 1;
		map.offset.y = Math.sin(f * 0.02) * 0.012;
	}, [f, map]);
	return (
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<planeGeometry args={[500, 500]} />
			<meshStandardMaterial map={map} roughness={0.85} />
		</mesh>
	);
};

const Rock: React.FC<{p: V; s: V; tone?: string; ry?: number}> = ({p, s, tone = '#8b8f96', ry = 0}) => (
	<Box s={s} p={p} r={[0.06, ry, 0.05]} color={tone} />
);

const Sapling: React.FC<{p: V; grow: number}> = ({p, grow}) => {
	const g = Math.max(0.05, grow);
	return (
		<group position={p} scale={[g, g, g]}>
			<Cyl p={[0, 0.3, 0]} rt={0.035} rb={0.05} h={0.6} color="#7a5a3a" seg={8} />
			<Blob p={[0, 0.72, 0]} r={0.3} color="#5faf52" detail={2} />
			<Blob p={[0.2, 0.58, 0.05]} r={0.16} color="#6fc05e" detail={2} />
		</group>
	);
};

const SOIL_A = SECTIONS.find((s) => s.key === 'soil')?.a ?? 0;

const OceanWorld: React.FC<{f: number}> = ({f}) => {
	return (
		<group>
			<directionalLight position={[-10, 14, 6]} intensity={3.3} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} />
			<hemisphereLight args={['#bcd8ff', '#8a6aa8', 0.55]} />
			<fog attach="fog" args={['#cfe0ef', 45, 260]} />
			<Backdrop file="bg/primordial-sea.jpg" radius={380} horizon={0} hFrac={0.35} />
			<Water f={f} />
			{/* barren rock islets - nothing green */}
			<Rock p={[3.4, 0.2, -3]} s={[2.6, 0.5, 2]} tone="#8b8f96" ry={0.4} />
			<Rock p={[4.6, 0.35, -4.4]} s={[1.6, 0.7, 1.4]} tone="#7d818a" ry={-0.3} />
			<Rock p={[-5.5, 0.15, -6]} s={[3, 0.4, 2.2]} tone="#93979e" ry={0.8} />
		</group>
	);
};

const ShoreWorld: React.FC<{f: number; variant: 'barren' | 'gag' | 'extinction' | 'mystery' | 'soil'}> = ({f, variant}) => {
	const soil = variant === 'soil';
	const dark = variant === 'extinction';
	const sun = dark ? ci(f, [escRange.b - 45, escRange.b - 12], [3.3, 1.1]) : 3.4;
	const fogC = dark ? '#5a4358' : soil ? '#b9a9c4' : '#e3d4b8';
	const u1 = ci(f, [SOIL_A + 10, SOIL_A + 40], [0, 1]);
	const u2 = ci(f, [SOIL_A + 35, SOIL_A + 65], [0, 1]);
	return (
		<group>
			<directionalLight position={[-11, 13, 7]} intensity={sun} color={dark ? '#ff9a5a' : '#ffe9bd'} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} />
			<hemisphereLight args={[dark ? '#6a5a8a' : '#bcd8ff', '#8a6aa8', dark ? 0.35 : 0.55]} />
			<fog attach="fog" args={[fogC, 40, 240]} />
			<Backdrop file="bg/barren-coast.jpg" radius={380} horizon={0} hFrac={0.38} />
			{soil ? (
				<group>
					{/* cross-section cutaway: rock then building soil layers */}
					<Box s={[6, 0.5, 4]} p={[0.4, 0.25, 0]} color="#8b8f96" />
					<Box s={[5.6, 0.34 * u1 + 0.01, 3.7]} p={[0.4, 0.5 + 0.17 * u1, 0]} color="#a97f4e" />
					<Box s={[5.2, 0.3 * u2 + 0.01, 3.4]} p={[0.4, 0.67 * u1 + 0.16, 0]} color="#6b4a2f" />
					<Blob p={[0.4, 0.85 * u1 + 0.2 + 0.3 * u2, 0]} r={0.09} color="#5a3d24" detail={2} />
				</group>
			) : (
				<group>
					<Water f={f} tone="#3fa8c9" />
					{[[ -3.4, 0.3, -1.5, 3.2, 0.6, 2.4], [2.8, 0.25, -2.6, 2.6, 0.5, 2], [0.9, 0.2, 2.6, 2, 0.4, 1.6], [-6, 0.4, -5, 3.6, 0.8, 3]].map((r, i) => (
						<Rock key={i} p={[r[0], r[1], r[2]]} s={[r[3], r[4], r[5]]} tone={i % 2 ? '#8b8f96' : '#9a8d74'} ry={i * 0.9} />
					))}
					{/* tide pool inset */}
					<Box s={[2.6, 0.14, 1.8]} p={[0.6, 0.32, 0.8]} color="#49b6d8" ink={false} />
					<Box s={[3.0, 0.1, 2.2]} p={[0.6, 0.24, 0.8]} color="#7d818a" ink={false} />
					{variant !== 'extinction' ? <Sapling p={[1.9, 0.45, -0.4]} grow={ci(f, [escRange.a, escRange.a + 45], [0.1, 1])} /> : null}
				</group>
			)}
		</group>
	);
};

const PoolWorld: React.FC<{f: number}> = ({f}) => (
	<group>
		<directionalLight position={[-9, 13, 7]} intensity={3.2} color="#fff0c8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} />
		<hemisphereLight args={['#cfe8ff', '#7a9a6a', 0.6]} />
		<fog attach="fog" args={['#d6ecf7', 40, 240]} />
		<Backdrop file="bg/ancient-forest.jpg" radius={380} horizon={0} hFrac={0.4} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<planeGeometry args={[300, 300]} />
			<meshStandardMaterial map={useMemo(() => noiseTex('#5faf52', ['#4f9a46', '#6fc05e', '#468a40', '#82cf6e'], 12, [14, 14], 260, 8, 40, 0.3), [])} roughness={1} />
		</mesh>
		{/* pool first, garden after */}
		<Box s={[4.4, 0.3, 2.8]} p={[-0.6, 0.15, 0.6]} color="#dfe6ea" />
		<Box s={[4.0, 0.34, 2.4]} p={[-0.6, 0.2, 0.6]} color="#3fb8e0" ink={false} />
		<GLB file="models/bench.glb" p={[2.6, 0, -1.2]} r={[0, -0.6, 0]} fit={2.2} />
		<GLB file="models/umbrella.glb" p={[3.4, 0, 0.8]} r={[0, 0.3, 0]} height={2.4} />
		<Sapling p={[1.6, 0, 2.6]} grow={ci(f, [phrases[9].s * 30, phrases[9].s * 30 + 50], [0.35, 1])} />
	</group>
);

const DeepWorld: React.FC<{f: number; variant: 'life' | 'glide'}> = ({f, variant}) => (
	<group>
		<directionalLight position={[-6, 12, 4]} intensity={variant === 'life' ? 2.2 : 1.7} color="#9fd8f0" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} />
		<hemisphereLight args={['#2b7fa6', '#05283f', 0.7]} />
		<fog attach="fog" args={['#0a3550', 14, 90]} />
		{/* surface light from above */}
		<mesh position={[0, 7.5, -6]} rotation={[Math.PI / 2, 0, 0]}>
			<planeGeometry args={[120, 80]} />
			<meshStandardMaterial color="#5fc6e8" transparent opacity={0.55} side={THREE.DoubleSide} roughness={0.6} />
		</mesh>
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<planeGeometry args={[400, 400]} />
			<meshStandardMaterial map={useMemo(() => noiseTex('#17415c', ['#12354c', '#1d5070', '#0e2c40', '#27618a'], 66, [12, 12], 260, 10, 50, 0.35), [])} roughness={1} />
		</mesh>
		<Rock p={[-2.6, 0.4, -3]} s={[3, 0.8, 2.4]} tone="#1d5070" ry={0.5} />
		<Rock p={[3, 0.3, -5]} s={[2.4, 0.6, 2]} tone="#12354c" ry={-0.7} />
		{variant === 'life'
			? [0, 1, 2, 3, 4].map((i) => {
					const ph = f * 0.03 + i * 1.7;
					return (
						<group key={i} position={[-4 + i * 2.1 + Math.sin(ph) * 0.6, 1.4 + (i % 3) * 0.9 + Math.cos(ph * 0.7) * 0.3, -3 - i]}>
							<mesh>
								<sphereGeometry args={[0.3, 10, 8]} />
								<meshStandardMaterial color="#2b7fa6" roughness={1} />
							</mesh>
						</group>
					);
			  })
			: null}
		{/* drifting motes */}
		{[0, 1, 2, 3, 4, 5].map((i) => {
			const r = rng(100 + i);
			const x = -5 + r() * 10;
			const z = -6 + r() * 6;
			const y = 0.8 + r() * 4 + Math.sin(f * 0.03 + i) * 0.3;
			return <Blob key={i} p={[x, y, z]} r={0.05} color="#9fd8f0" detail={1} />;
		})}
	</group>
);

const ForestWorld: React.FC<{f: number}> = ({f}) => (
	<group>
		<directionalLight position={[-14, 8, 8]} intensity={3.5} color="#ffb36b" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-bias={-0.0006} />
		<hemisphereLight args={['#ffd9a8', '#6a5a8a', 0.55]} />
		<fog attach="fog" args={['#e8c9a0', 35, 240]} />
		<Backdrop file="bg/ancient-forest.jpg" radius={380} horizon={0} hFrac={0.4} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<planeGeometry args={[400, 400]} />
			<meshStandardMaterial map={useMemo(() => noiseTex('#5aa04c', ['#4f9a46', '#6fc05e', '#3f8a3c', '#82cf6e'], 21, [16, 16], 280, 8, 44, 0.3), [])} roughness={1} />
		</mesh>
		{/* sea strip in the foreground: the shark's seat of ownership */}
		<Box s={[70, 0.2, 6]} p={[0, 0.1, 4.6]} color="#2e8fae" ink={false} />
		<GLB file="models/pine.glb" p={[-6, 0, -9]} r={[0, 0.4, 0]} height={7} ink={0.7} />
		<GLB file="models/pine.glb" p={[1.5, 0, -11]} r={[0, -0.7, 0]} height={8} ink={0.7} />
		<GLB file="models/pine.glb" p={[7, 0, -8]} r={[0, 1.1, 0]} height={6.4} ink={0.7} />
		<GLB file="models/gumtree.glb" p={[-3, 0, -6]} r={[0, 2.1, 0]} height={6.6} ink={0.7} tint="#c9d9a8" />
		<GLB file="models/gumtree.glb" p={[4.6, 0, -5]} r={[0, -1.4, 0]} height={5.8} ink={0.7} tint="#c9d9a8" />
		<Rock p={[-7.5, 0.3, 1.4]} s={[2.4, 0.6, 1.8]} tone="#9a8d74" ry={0.5} />
		<Rock p={[8.5, 0.3, 0.6]} s={[2.2, 0.5, 1.6]} tone="#8b8f96" ry={-0.6} />
		{void f}
	</group>
);

// ---------------------------------------------------------------- meteors (extinction beat)
const Meteors: React.FC<{f: number; a: number}> = ({f, a}) => (
	<>
		{[0, 1, 2, 3].map((i) => {
			const u = Math.min(1, Math.max(0, (f - a - i * 7) / 26));
			if (u <= 0 || u >= 1) return null;
			const x = 9 - i * 4.5 - u * 7;
			const y = 15 - u * 17;
			const z = -15 - i * 3 + u * 7;
			return (
				<group key={i} position={[x, y, z]} rotation={[0, 0, 0.75]}>
					<Box s={[0.16, 2.6, 0.16]} p={[0, 0, 0]} color="#ff7a2e" ink={false} shadow={false} />
					<Blob p={[0, -1.5, 0]} r={0.36} color="#ffd34d" detail={2} />
				</group>
			);
		})}
	</>
);

// ---------------------------------------------------------------- main
export const SharksTrees: React.FC = () => {
	const f = useCurrentFrame();
	const c = shotCamAt(f);
	const P = projector(c);
	const sec = sectionAt(f);
	const key = sec.key;
	const cast: {d: number; n: React.ReactNode}[] = [];
	const add = (p: V, n: React.ReactNode, order = 0) => cast.push({d: depth(c, p) - order, n});

	// --- ocean: cruising fin (paradox hook)
	if (key === 'ocean') {
		const fx = interpolate(f, [0, FULL], [-7, 7]);
		add([fx, 0, -1.5], <Shark key="fin" x={0} y={0} h={P([fx, 0, -1.5]).ppm * 4.4} fin wake facing={1} t={f} />, 0);
	}
	// --- barren: nothing but the first sapling
	// (sapling is 3D; no cast needed)
	// --- gag / extinction: presenter measures the tide-pool shark; meteors later
	if (key === 'gag' || key === 'extinction') {
		const duck = key === 'extinction' && f > escRange.b - 30;
		const ep: V = [-1.6, 0, 1.6];
		const e = P(ep);
		add(ep, (
			<Person
				key="exp"
				x={e.x}
				y={e.y}
				h={e.ppm * 1.72}
				look={EXPLORER}
				t={f}
				pose={
					duck
						? {facing: 1, eyes: 'wide', mouth: 'o', armL: -60, armR: -60, lean: -6, bob: 2}
						: {facing: 1, eyes: 'open', mouth: 'dash', lookX: 0.9, armR: 18, armL: 10, lean: 2}
				}
				holdR={duck ? undefined : <g><rect x={2} y={-150} width={7} height={150} rx={3} fill="#c9a26a" stroke="#2a1a26" strokeWidth={4} /><rect x={-6} y={-150} width={40} height={26} rx={4} fill="#e8f2ee" stroke="#2a1a26" strokeWidth={4} /></g>}
			/>
		));
		const sp: V = [0.6, 0.45, 0.8];
		const s = P(sp);
		add(sp, <Shark key="pool" x={s.x} y={s.y} h={s.ppm * 1.9} t={f * 1.3} facing={Math.sin(f * 0.05) > 0 ? 1 : -1} />, 1);
		if (key === 'extinction') {
			const mp: V = [0, 0, -8];
			add(mp, <Meteors key="met" f={f} a={escRange.b - 44} />, -100);
			const impact = escRange.b - 18;
			if (f >= impact && f < impact + 14) {
				const ip: V = [3.4, 1.2, -6];
				const i2 = P(ip);
				add(ip, <Burst key="imp" x={i2.x} y={i2.y} o={ci(f, [impact, impact + 3, impact + 12], [0, 1, 0])} r={46 + (f - impact) * 4} color="#ffb34d" />);
			}
			if (f >= escRange.b - 26 && f < escRange.b - 12) {
				const dp: V = [-3.5, 0.5, -2];
				const d2 = P(dp);
				add(dp, <Dust key="dst" x={d2.x} y={d2.y} s={d2.ppm / 220} o={0.8} />);
			}
		}
	}
	// --- mystery: puzzled presenter + question mark
	if (key === 'mystery') {
		const ep: V = [-0.9, 0, 1.2];
		const e = P(ep);
		const lookSea = Math.sin(f * 0.08) > 0;
		add(ep, (
			<Person
				key="exp"
				x={e.x}
				y={e.y}
				h={e.ppm * 1.74}
				look={EXPLORER}
				t={f}
				pose={{
					facing: 1,
					eyes: 'wide',
					mouth: 'o',
					lookX: lookSea ? 1 : -0.6,
					armR: lookSea ? -46 : 30,
					armL: 24,
					headTilt: lookSea ? -4 : 5,
					lean: 1,
				}}
			/>
		));
		const qp: V = [0.4, 2.9, 1];
		const q = P(qp);
		add(qp, <Question key="q" x={q.x} y={q.y} s={q.ppm * 1.5} o={ci(f, [sec.a, sec.a + 8], [0, 1])} />);
		const fp: V = [2.6, 0, -2.4];
		const fr = P(fp);
		add(fp, <Shark key="fin2" x={fr.x} y={fr.y} h={fr.ppm * 3.4} fin wake t={f} facing={-1} />);
	}
	// --- soil: cutaway is 3D only
	// --- pool: presenter gesturing at the analogy
	if (key === 'pool') {
		const ep: V = [2.2, 0, 2.2];
		const e = P(ep);
		add(ep, (
			<Person
				key="exp"
				x={e.x}
				y={e.y}
				h={e.ppm * 1.72}
				look={EXPLORER}
				t={f}
				pose={{facing: -1, eyes: 'open', mouth: 'smile', lookX: -0.9, armR: -52, armL: 8, lean: -2}}
			/>
		));
	}
	// --- deep life: fish school; deep glide: the shark itself
	if (key === 'deepLife' || key === 'deepGlide') {
		if (key === 'deepGlide') {
			const sp: V = [-0.4, 1.5, 0.5];
			const s = P(sp);
			add(sp, <Shark key="big" x={s.x} y={s.y} h={s.ppm * 4.6} t={f} facing={1} />, 0);
		} else {
			[0, 1, 2].map((i) => {
				const ph = f * 0.035 + i * 2.1;
				const sp: V = [-3.5 + i * 2.6 + Math.sin(ph) * 0.7, 1.6 + i * 0.7 + Math.cos(ph * 0.8) * 0.3, -2.5 - i * 1.4];
				const s = P(sp);
				add(sp, <Shark key={`fish${i}`} x={s.x} y={s.y} h={s.ppm * 1.6} t={f + i * 9} facing={Math.cos(ph) > 0 ? 1 : -1} tint="#2b7fa6" />);
				return null;
			});
		}
	}
	// --- forest finale: presenter + the landlord shark in the sea strip
	if (key === 'forest') {
		const ep: V = [1.4, 0, 1.4];
		const e = P(ep);
		const shrug = f > sec.a + (sec.b - sec.a) * 0.55;
		add(ep, (
			<Person
				key="exp"
				x={e.x}
				y={e.y}
				h={e.ppm * 1.74}
				look={EXPLORER}
				t={f}
				pose={
					shrug
						? {facing: -1, eyes: 'lidded', mouth: 'dash', armL: 46, armR: 46, lean: 0}
						: {facing: -1, eyes: 'open', mouth: 'smile', lookX: -0.8, armR: -40, armL: 14, lean: -2}
				}
			/>
		));
		const sp: V = [-1.2, 0.2, 4.2];
		const s = P(sp);
		add(sp, <Shark key="landlord" x={s.x} y={s.y} h={s.ppm * 5.4} t={f} facing={1} />, 3);
		if (f < sec.a + 26) {
			const bp: V = [1.4, 2.4, 1.4];
			const b = P(bp);
			add(bp, <Burst key="fb" x={b.x} y={b.y} o={ci(f, [sec.a, sec.a + 3, sec.a + 20], [0, 1, 0])} r={34 + (f - sec.a) * 3} />);
		}
		const spk: V = [-3.4, 2.2, 1];
		const k = P(spk);
		add(spk, <Sparkle key="spk" x={k.x} y={k.y} s={ci(f, [sec.a + 30, sec.a + 36, sec.a + 50], [0, 2, 0])} o={ci(f, [sec.a + 30, sec.a + 36, sec.a + 52], [0, 1, 0])} rot={f * 5} />);
	}

	cast.sort((a, b) => b.d - a.d);

	const sky =
		key === 'ocean'
			? 'linear-gradient(180deg,#2f78d6 0%,#7fb4ec 46%,#ffe6c4 72%)'
			: key === 'barren'
			? 'linear-gradient(180deg,#7fb1e0 0%,#cfe3f2 52%,#ffe9c9 74%)'
			: key === 'gag'
			? 'linear-gradient(180deg,#7fb1e0 0%,#cfe3f2 52%,#ffe9c9 74%)'
			: key === 'extinction'
			? 'linear-gradient(180deg,#3a2c4e 0%,#8a5a5e 55%,#e8873f 78%)'
			: key === 'mystery'
			? 'linear-gradient(180deg,#3e7fd2 0%,#8fb8e8 50%,#dfe9f2 72%)'
			: key === 'soil'
			? 'linear-gradient(180deg,#5a4a6a 0%,#9a8aa8 55%,#d8c8d8 78%)'
			: key === 'pool'
			? 'linear-gradient(180deg,#8ec6ef 0%,#d6ecf7 55%,#f2f7e8 78%)'
			: key === 'deepLife' || key === 'deepGlide'
			? 'linear-gradient(180deg,#0a4a6e 0%,#083a5c 55%,#05283f 100%)'
			: 'linear-gradient(180deg,#ffc47c 0%,#e8a878 45%,#8a6f8a 78%)';
	const blur =
		key === 'ocean'
			? 2.6
			: key === 'barren'
			? 1.2
			: key === 'gag' || key === 'extinction'
			? 2.2
			: key === 'mystery'
			? 2.6
			: key === 'soil'
			? 2.0
			: key === 'pool'
			? 2.6
			: key === 'deepLife' || key === 'deepGlide'
			? 3.0
			: 1.6;
	const tint =
		key === 'deepLife' || key === 'deepGlide'
			? '1.0 0 0 0 0.01  0 1.02 0 0 0.02  0 0 1.14 0 0.04  0 0 0 1 0'
			: key === 'forest'
			? '1.08 0 0 0 0.02  0 1.0 0 0 0.01  0 0 0.94 0 0  0 0 0 1 0'
			: key === 'extinction'
			? '1.06 0 0 0 0.02  0 0.96 0 0 0  0 0 0.9 0 0.02  0 0 0 1 0'
			: '1.03 0 0 0 0.01  0 0.98 0 0 0  0 0 0.9 0 0  0 0 0 1 0';

	const world =
		key === 'ocean' ? <OceanWorld f={f} />
		: key === 'pool' ? <PoolWorld f={f} />
		: key === 'deepLife' ? <DeepWorld f={f} variant="life" />
		: key === 'deepGlide' ? <DeepWorld f={f} variant="glide" />
		: key === 'forest' ? <ForestWorld f={f} />
		: <ShoreWorld f={f} variant={key === 'barren' ? 'barren' : key === 'gag' ? 'gag' : key === 'extinction' ? 'extinction' : key === 'mystery' ? 'mystery' : 'soil'} />;

	// flash on every section change except the opening frame (house: 4-8 frame white flash)
	const flash = sec.a === 0 ? 0 : flashAt(f, sec.a);

	return <Shell cam={c} sky={sky} blur={blur} world={world} cast={cast.map((x) => x.n)} flash={flash} tint={tint} audio="film-audio.mp3" />;
};

export const SHARKS_TREES_FRAMES = FULL;
