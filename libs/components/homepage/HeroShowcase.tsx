import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { useReactiveVar } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import { motion } from 'framer-motion';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import HeadphonesOutlinedIcon from '@mui/icons-material/HeadphonesOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SendIcon from '@mui/icons-material/Send';
import { userVar } from '../../../apollo/store';
import { oauthStartUrl } from '../../auth';
import { AnimatedCounter, GlassTiltCard, MagneticPill } from '../common/GlassMotion';

interface HeroShowcaseProps {
	mobile?: boolean;
}

const KOREAN_PHRASES = [
	{ ko: '안녕하세요', sub: 'Assalomu alaykum! · Hello!' },
	{ ko: '감사합니다', sub: 'Rahmat! · Thank you!' },
	{ ko: '사랑 · 공부', sub: 'Sevgi va o‘qish!' },
	{ ko: '학교 · 친구', sub: 'Maktab va do‘st!' },
];

const SAKURA_PETALS = [
	{ left: '12%', top: '-8%', driftX: 48, driftY: 220, duration: 7.5, delay: 0 },
	{ left: '24%', top: '-6%', driftX: 62, driftY: 240, duration: 8.8, delay: 1.4 },
	{ left: '38%', top: '-10%', driftX: 40, driftY: 200, duration: 6.9, delay: 2.6 },
	{ left: '16%', top: '8%', driftX: 55, driftY: 210, duration: 9.2, delay: 3.8 },
	{ left: '78%', top: '-8%', driftX: -32, driftY: 185, duration: 8.1, delay: 1.9 },
];

const containerVariants = {
	hidden: {},
	show: {
		transition: {
			staggerChildren: 0.08,
			delayChildren: 0.05,
		},
	},
};

const itemVariants = {
	hidden: { opacity: 0, y: 20, filter: 'blur(8px)' },
	show: {
		opacity: 1,
		y: 0,
		filter: 'blur(0px)',
		transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
	},
};

const HeroShowcase = ({ mobile = false }: HeroShowcaseProps) => {
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [speaking, setSpeaking] = useState(false);
	const [phraseIndex, setPhraseIndex] = useState(0);

	/** HANDLERS **/
	const speakGreetingHandler = () => {
		const nextIdx = (phraseIndex + 1) % KOREAN_PHRASES.length;
		const active = KOREAN_PHRASES[phraseIndex];
		setPhraseIndex(nextIdx);
		if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
		try {
			window.speechSynthesis.cancel();
			const utter = new SpeechSynthesisUtterance(active.ko.replace(' · ', ', '));
			utter.lang = 'ko-KR';
			utter.rate = 0.92;
			setSpeaking(true);
			utter.onend = () => setSpeaking(false);
			utter.onerror = () => setSpeaking(false);
			window.speechSynthesis.speak(utter);
		} catch {
			setSpeaking(false);
		}
	};

	const activePhrase = KOREAN_PHRASES[phraseIndex];

	if (mobile) {
		return (
			<motion.div
				className={'mobile-hero-card'}
				initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
				animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
				transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
			>
				<span className={'glass-pill'} style={{ alignSelf: 'flex-start', padding: '5px 12px', fontSize: 11, fontWeight: 700, color: '#155B42' }}>
					{t('heroTag')}
				</span>
				<h1>
					{t('heroFirst')} <span>{t('heroSecond')}</span>
				</h1>
				<p>{t('heroBody')}</p>

				<Box
					sx={{
						borderRadius: '18px',
						overflow: 'hidden',
						position: 'relative',
						aspectRatio: '16 / 10',
						border: '1px solid rgba(255,255,255,0.85)',
					}}
				>
					<motion.img
						src={'/img/hero-teacher.jpg'}
						alt={'FAMORA Korean teacher & Seoul classroom'}
						style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
						animate={{ scale: [1, 1.03, 1] }}
						transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
					/>
				</Box>

				<Stack direction="row" spacing={1.2} flexWrap="wrap" useFlexGap>
					<Link
						href={'/topik'}
						style={{
							padding: '10px 18px',
							borderRadius: 999,
							background: '#155B42',
							color: '#fff',
							fontWeight: 700,
							fontSize: 13,
						}}
					>
						{t('explore')}
					</Link>
					<Link
						href={'/daily-practice'}
						style={{
							padding: '10px 18px',
							borderRadius: 999,
							background: 'rgba(255,255,255,0.72)',
							border: '1px solid rgba(255,255,255,0.9)',
							color: '#12251B',
							fontWeight: 700,
							fontSize: 13,
						}}
					>
						{t('dailyPractice')}
					</Link>
				</Stack>
				<Box
					component={'div'}
					onClick={speakGreetingHandler}
					sx={{
						p: 1.5,
						borderRadius: '18px',
						background: 'rgba(255,255,255,0.68)',
						border: '1px solid rgba(255,255,255,0.9)',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						cursor: 'pointer',
					}}
				>
					<div>
						<strong style={{ display: 'block', fontSize: 15 }}>한국어 · {activePhrase.ko}</strong>
						<span style={{ fontSize: 12, color: '#51645B' }}>{activePhrase.sub}</span>
					</div>
					<VolumeUpRoundedIcon sx={{ color: speaking ? '#10B981' : '#155B42' }} />
				</Box>
			</motion.div>
		);
	}

	const progressPct = user ? Math.min(100, Math.max(18, (user.memberPoints % 100) || 64)) : 84;

	return (
		<Box component={'div'} className={'hero-showcase'}>
			<motion.div className={'hero-left'} variants={containerVariants} initial="hidden" animate="show">
				<motion.span className={'glass-pill'} variants={itemVariants}>
					<AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />
					{t('heroTag')}
				</motion.span>

				<motion.h1 variants={itemVariants}>
					{t('heroFirst')}
					<br />
					<span>{t('heroSecond')}</span>
				</motion.h1>

				<motion.p className={'hero-desc'} variants={itemVariants}>
					{t('heroBody')}
				</motion.p>

				<motion.div className={'hero-cta-row'} variants={itemVariants}>
					<MagneticPill>
						<Link href={'/topik'}>
							<button type="button" className={'glass-btn-primary'}>
								{t('explore')}
								<ArrowForwardIcon sx={{ fontSize: 18 }} />
							</button>
						</Link>
					</MagneticPill>
					<MagneticPill>
						<Link href={'/daily-practice'}>
							<button type="button" className={'glass-btn-soft'}>
								{t('dailyPractice')}
							</button>
						</Link>
					</MagneticPill>
				</motion.div>

				{!user && (
					<motion.div className={'hero-oauth-row'} variants={itemVariants}>
						<a href={oauthStartUrl('google', '/')}>
							<strong style={{ color: '#155B42' }}>G</strong>
							{t('google')}
						</a>
						<a href={oauthStartUrl('telegram', '/')}>
							<SendIcon sx={{ fontSize: 14, color: '#229ED9' }} />
							{t('telegram')}
						</a>
					</motion.div>
				)}

				<motion.div className={'hero-badges'} variants={itemVariants}>
					<div className={'mini-pill'}>
						<MenuBookOutlinedIcon />
						TOPIK I & II
					</div>
					<div className={'mini-pill'}>
						<AutoAwesomeOutlinedIcon />
						{t('dailyGoalTag')}
					</div>
					<div className={'mini-pill'}>
						<HeadphonesOutlinedIcon />
						{t('listening')} & {t('writing')}
					</div>
				</motion.div>
			</motion.div>

			<motion.div
				className={'hero-right'}
				initial={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
				animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
				transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
			>
				<motion.div
					className={'floating-audio-card'}
					onClick={speakGreetingHandler}
					role="button"
					tabIndex={0}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') speakGreetingHandler();
					}}
					animate={{ y: [-4, 5, -4] }}
					transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
					whileHover={{ scale: 1.04 }}
					whileTap={{ scale: 0.96 }}
				>
					<div className={'hangul-text'}>
						<motion.strong
							key={activePhrase.ko}
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.25 }}
						>
							한국어 · {activePhrase.ko}
						</motion.strong>
						<span>{activePhrase.sub}</span>
					</div>
					<div className={'audio-btn'}>
						{speaking ? (
							<div className={'audio-wave-bars'}>
								{[8, 14, 10, 15, 9].map((h, i) => (
									<motion.span
										key={i}
										animate={{ height: [4, h, 5] }}
										transition={{ duration: 0.45, repeat: Infinity, delay: i * 0.08 }}
									/>
								))}
							</div>
						) : (
							<VolumeUpRoundedIcon sx={{ fontSize: 20 }} />
						)}
					</div>
				</motion.div>

				<GlassTiltCard intensity={6}>
					<Box component={'div'} className={'hero-visual-frame'}>
						<div className={'hero-art-inner'}>
							<motion.img
								src={'/img/hero-teacher.jpg'}
								alt={'FAMORA Korean classroom & Seoul window'}
								animate={{
									scale: [1.01, 1.045, 1.01],
									x: [-4, 4, -4],
									y: [-2, 3, -2],
								}}
								transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
							/>

							<motion.div
								className={'hero-sunbeam-glaze'}
								aria-hidden="true"
								animate={{ x: ['-45%', '55%', '-45%'], opacity: [0.35, 0.72, 0.35] }}
								transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut' }}
							/>

							{SAKURA_PETALS.map((petal, idx) => (
								<motion.span
									key={idx}
									className={'hero-sakura-petal'}
									aria-hidden="true"
									style={{ left: petal.left, top: petal.top }}
									animate={{
										x: [0, petal.driftX * 0.5, petal.driftX],
										y: [0, petal.driftY * 0.55, petal.driftY],
										rotate: [0, 140, 300],
										opacity: [0, 0.88, 0],
									}}
									transition={{
										duration: petal.duration,
										delay: petal.delay,
										repeat: Infinity,
										ease: 'easeInOut',
									}}
								/>
							))}
						</div>
						<div className={'hero-scene-caption'}>
							<div className={'scene-title'}>
								<strong>FAMORA Korean</strong>
								<span>{t('optionsBody')}</span>
							</div>
							<span className={'hangul-chip'}>한국어 · TOPIK</span>
						</div>
					</Box>
				</GlassTiltCard>

				<motion.div
					className={'floating-progress-card'}
					animate={{ y: [4, -5, 4] }}
					transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
					whileHover={{ scale: 1.04 }}
				>
					<div className={'progress-head'}>
						<strong>{user ? user.memberNick : t('examProgressLabel')}</strong>
						<span>
							{user ? (
								<>
									<AnimatedCounter value={user.memberPoints} /> pts
								</>
							) : (
								<AnimatedCounter value={84} suffix="%" />
							)}
						</span>
					</div>
					<div className={'progress-track'}>
						<motion.div
							className={'progress-fill'}
							initial={{ width: 0 }}
							animate={{ width: `${progressPct}%` }}
							transition={{ duration: 1.3, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
						/>
					</div>
				</motion.div>
			</motion.div>
		</Box>
	);
};

export default HeroShowcase;
