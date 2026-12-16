import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadCairo} from '@remotion/google-fonts/Cairo';
import {loadFont as loadTajawal} from '@remotion/google-fonts/Tajawal';
import subs from '../../SUBTITLES.json';

// Word-by-word yellow highlight captions: transparent overlay, no box, no card, no blue box.
// Active word = #FFD700 with a 1.08x pop and small yellow accent sparks; the rest stay white.
// CSS contract: -webkit-text-stroke: 6px #000000 with paint-order: stroke fill, hard black drop shadow.

type Word = {w: string; s: number; e: number};

const {fontFamily: cairoFamily} = loadCairo('normal', {weights: ['900']});
const {fontFamily: tajawalFamily} = loadTajawal('normal', {weights: ['800']});

const words: Word[] = (subs as unknown as {words: Word[]}).words ?? [];

// 2-4 words per chunk: break on a speech gap, on line-final punctuation, or at 4 words.
// (plain module-level build - no hooks outside the component)
const buildChunks = (): {chunks: Word[][]; chunkOf: number[]} => {
	const out: Word[][] = [];
	const indexOf = new Map<Word, number>();
	let current: Word[] = [];
	const flush = () => {
		if (!current.length) return;
		for (const cw of current) indexOf.set(cw, out.length);
		out.push(current);
		current = [];
	};
	for (let i = 0; i < words.length; i++) {
		const w = words[i];
		if (current.length > 0) {
			const prev = current[current.length - 1];
			const gap = w.s - prev.e;
			const endsPhrase = /[.!?،:؛!؟…]$/.test(prev.w);
			if (gap > 0.3 || endsPhrase || current.length >= 4) flush();
		}
		current.push(w);
	}
	flush();
	const map: number[] = [];
	out.forEach((chunk, ci) => chunk.forEach((cw) => {
		map[words.indexOf(cw)] = ci;
	}));
	return {chunks: out, chunkOf: map};
};
const {chunks, chunkOf} = buildChunks();

const clamp = (x: number) => Math.min(1, Math.max(0, x));

export const CaptionsOverlay: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	if (words.length === 0) return null;

	// active word: the one spoken now, holding briefly through short gaps
	let activeIdx = -1;
	for (let i = 0; i < words.length; i++) {
		if (t >= words[i].s && t < words[i].e + 0.12) activeIdx = i;
	}
	if (activeIdx === -1) {
		if (t < words[0].s) return null;
		return null; // past the narration tail
	}

	const active = words[activeIdx];
	const local = t - active.s;
	const pop = local < 0.25 ? 1.08 - 0.08 * clamp(local / 0.25) : 1;
	const chunk = chunks[chunkOf[activeIdx]] ?? [active];
	const sparkO = local < 0.35 ? 1 - local / 0.35 : 0;
	const sparkS = 0.7 + 0.5 * clamp(local / 0.2);
	const sparks: {dx: number; dy: number; r: number}[] = [
		{dx: -36, dy: -30, r: 15},
		{dx: 34, dy: -26, r: -20},
		{dx: -30, dy: 26, r: -35},
		{dx: 38, dy: 22, r: 25},
	];

	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				bottom: '22%',
				display: 'flex',
				justifyContent: 'center',
				pointerEvents: 'none',
			}}
		>
			<div
				dir="rtl"
				style={{
					display: 'flex',
					gap: '0.3em',
					alignItems: 'center',
					fontFamily: `'${cairoFamily}', '${tajawalFamily}', sans-serif`,
					fontWeight: 900,
					fontSize: 56,
					lineHeight: 1.35,
					direction: 'rtl',
					textAlign: 'center',
				}}
			>
				{chunk.map((w, i) => {
					const absolute = words.indexOf(w);
					const isActive = absolute === activeIdx;
					return (
						<span
							key={`${absolute}-${w.w}`}
							style={{
								position: 'relative',
								display: 'inline-block',
								color: isActive ? '#FFD700' : '#FFFFFF',
								WebkitTextStroke: '6px #000000',
								paintOrder: 'stroke fill',
								filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.95))',
								transform: isActive ? `scale(${pop})` : 'none',
								transformOrigin: 'center',
							}}
						>
							{w.w}
							{isActive && sparkO > 0
								? sparks.map((s, si) => (
										<span
											key={si}
											style={{
												position: 'absolute',
												left: `calc(50% + ${s.dx}px)`,
												top: `calc(50% + ${s.dy}px)`,
												width: 11,
												height: 11,
												marginLeft: -5,
												marginTop: -5,
												background: '#FFD700',
												borderRadius: 2,
												opacity: sparkO,
												transform: `rotate(${45 + s.r + frame * 3}deg) scale(${sparkS})`,
												boxShadow: '0 0 8px #FFD700',
											}}
										/>
								  ))
								: null}
						</span>
					);
				})}
			</div>
		</div>
	);
};

export const CAPTIONS_FRAGMENT = 'CaptionsOverlay';
