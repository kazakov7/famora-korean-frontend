import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import AppsRoundedIcon from '@mui/icons-material/AppsRounded';
import HeadphonesRoundedIcon from '@mui/icons-material/HeadphonesRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { MotionReveal } from '../common/GlassMotion';

const ToolRibbon = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();
	const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

	const tools = [
		{ label: t('allTests'), href: '/catalog', icon: <AppsRoundedIcon /> },
		{ label: `${t('listening')} · 듣기`, href: '/topik', icon: <HeadphonesRoundedIcon /> },
		{ label: `${t('reading')} · 읽기`, href: '/topik/topik-2', icon: <MenuBookRoundedIcon /> },
		{ label: `${t('writing')} · 쓰기`, href: '/mock-exam', icon: <EditNoteRoundedIcon /> },
		{ label: `${t('vocabularyLibrary')} · 어휘`, href: '/vocabulary', icon: <TranslateRoundedIcon /> },
	];

	if (device === 'mobile') {
		return (
			<Box component={'div'} sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5 }}>
				{tools.map((item) => (
					<Link
						key={item.href + item.label}
						href={item.href}
						style={{
							flexShrink: 0,
							padding: '9px 14px',
							borderRadius: 999,
							background: 'rgba(255,255,255,0.62)',
							border: '1px solid rgba(255,255,255,0.88)',
							display: 'inline-flex',
							alignItems: 'center',
							gap: 6,
							fontSize: 13,
							fontWeight: 600,
						}}
					>
						{item.icon}
						<span>{item.label}</span>
					</Link>
				))}
			</Box>
		);
	}

	return (
		<Box component={'section'} className={'container'}>
			<MotionReveal className={''} delay={0.05}>
				<Box
					component={'div'}
					className={'tool-ribbon'}
					onMouseLeave={() => setHoveredIdx(null)}
					sx={{ width: '100%' }}
				>
					{tools.map((item, idx) => (
						<Link key={item.href + item.label} href={item.href}>
							<div
								className={'tool-item'}
								onMouseEnter={() => setHoveredIdx(idx)}
							>
								{hoveredIdx === idx && (
									<motion.span
										layoutId="tool-hover-pill"
										className={'tool-hover-pill'}
										transition={{ type: 'spring', stiffness: 360, damping: 28 }}
									/>
								)}
								{item.icon}
								<span>{item.label}</span>
							</div>
						</Link>
					))}
				</Box>
			</MotionReveal>
		</Box>
	);
};

export default ToolRibbon;
