import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import { motion } from 'framer-motion';
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { GlassTiltCard, MotionReveal } from '../common/GlassMotion';

const tracks = [
	{ title: 'TOPIK I', levelKey: 'beginner', descKey: 'topikOneInfo', href: '/topik/topik-1', glyph: '읽', tone: 'sage' },
	{ title: 'TOPIK II', levelKey: 'advanced', descKey: 'topikTwoInfo', href: '/topik/topik-2', glyph: '쓰', tone: 'lavender' },
	{ title: 'Mock Exam', levelKey: 'practice', descKey: 'mockInfo', href: '/mock-exam', glyph: '모', tone: 'peach' },
] as const;

const CategoryTracks = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();

	if (device === 'mobile') {
		return (
			<Stack spacing={1.5}>
				<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('optionsTitle')}</h2>
				{tracks.map((item) => (
					<Link key={item.title} href={item.href}>
						<Box
							component={'div'}
							className={'mobile-glass-card'}
							sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
						>
							<div>
								<span style={{ fontSize: 11, fontWeight: 700, color: '#155B42' }}>{t(item.levelKey)}</span>
								<h3 style={{ fontSize: 19, marginTop: 2 }}>{item.href === '/mock-exam' ? t('mock') : item.title}</h3>
								<p style={{ fontSize: 13, color: '#51645B', marginTop: 4 }}>{t(item.descKey)}</p>
							</div>
							<span style={{ fontSize: 34, fontWeight: 800, color: 'rgba(18,37,27,0.14)' }}>{item.glyph}</span>
						</Box>
					</Link>
				))}
			</Stack>
		);
	}

	return (
		<Stack className={'category-tracks-section'}>
			<Stack className={'container'} direction="column">
				<MotionReveal>
					<Box component={'div'} className={'section-head'}>
						<div>
							<h2>{t('optionsTitle')}</h2>
							<p>{t('optionsBody')}</p>
						</div>
						<Link href={'/catalog'}>
							<button type="button" className={'glass-btn-soft'}>
								{t('viewAll')}
							</button>
						</Link>
					</Box>
				</MotionReveal>

				<Box component={'div'} className={'category-grid'}>
					{tracks.map((item, idx) => (
						<MotionReveal key={item.title} delay={idx * 0.09}>
							<Link href={item.href}>
								<GlassTiltCard intensity={8}>
									<Box component={'article'} className={`category-card ${item.tone}`}>
										<motion.span
											className={'glyph-watermark'}
											aria-hidden="true"
											whileHover={{ scale: 1.08, rotate: -4 }}
										>
											{item.glyph}
										</motion.span>

										<div className={'card-top'}>
											<span className={'level-tag'}>{t(item.levelKey)}</span>
											<span className={'arrow-circle'}>
												<NorthEastRoundedIcon sx={{ fontSize: 18 }} />
											</span>
										</div>

										<div className={'card-body'}>
											<h3>{item.href === '/mock-exam' ? t('mock') : item.title}</h3>
											<p>{t(item.descKey)}</p>
										</div>
									</Box>
								</GlassTiltCard>
							</Link>
						</MotionReveal>
					))}
				</Box>
			</Stack>
		</Stack>
	);
};

export default CategoryTracks;
