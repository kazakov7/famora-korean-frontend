import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import { motion } from 'framer-motion';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { GET_DAILY_PRACTICE } from '../../../apollo/user/query';
import type { DailyPractice } from '../../types/exam/exam';
import { MagneticPill, MotionReveal } from '../common/GlassMotion';

const DailyPracticeBanner = () => {
	const { t } = useTranslation('common');
	const { data } = useQuery<{ getDailyPractice: DailyPractice | null }>(GET_DAILY_PRACTICE, {
		fetchPolicy: 'cache-and-network',
	});
	const daily = data?.getDailyPractice;

	return (
		<Stack className={'daily-practice-banner'}>
			<Stack className={'container'} direction="column">
				<MotionReveal>
					<Box component={'div'} className={'daily-glass-card'}>
						<div className={'left-info'}>
							<div className={'meta-row'}>
								<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
									<motion.i
										style={{
											width: 7,
											height: 7,
											borderRadius: '50%',
											background: '#10B981',
											display: 'inline-block',
										}}
										animate={{ scale: [1, 1.45, 1], opacity: [1, 0.45, 1] }}
										transition={{ duration: 2, repeat: Infinity }}
									/>
									{t('dailyGoalTag')}
								</span>
								{daily && <span>{daily.date}</span>}
								{daily && (
									<span>{t('dailyPracticeQuestionCount').replace('{count}', String(daily.questionCount))}</span>
								)}
							</div>
							<h2>{daily ? daily.exam.title : t('dailyPractice')}</h2>
							<p>{t('dailyPracticeInfo')}</p>
						</div>

						<MagneticPill>
							<Link href={'/daily-practice'}>
								<button type="button" className={'glass-btn-primary'}>
									{t('start')}
									<ArrowForwardIcon sx={{ fontSize: 18 }} />
								</button>
							</Link>
						</MagneticPill>
					</Box>
				</MotionReveal>
			</Stack>
		</Stack>
	);
};

export default DailyPracticeBanner;
