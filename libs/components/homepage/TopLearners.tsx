import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Avatar, Box, Stack } from '@mui/material';
import { GET_LEADERBOARD } from '../../../apollo/user/query';
import type { Page } from '../../types/common';
import type { RankedMember } from '../../types/member/member';
import { AnimatedCounter, GlassTiltCard, MotionReveal } from '../common/GlassMotion';

const TopLearners = () => {
	const { t } = useTranslation('common');
	const { data } = useQuery<{ getLeaderboard: Page<RankedMember> }>(GET_LEADERBOARD, {
		fetchPolicy: 'cache-and-network',
		variables: { page: { offset: 0, limit: 4 } },
	});

	const learners = data?.getLeaderboard?.list ?? [];
	if (learners.length === 0) return null;

	return (
		<Stack className={'top-learners-section'}>
			<Stack className={'container'} direction="column">
				<MotionReveal>
					<Box component={'div'} className={'section-head'}>
						<div>
							<h2>{t('topLearners')}</h2>
							<p>{t('topLearnersBody')}</p>
						</div>
						<Link href={'/leaderboard'}>
							<button type="button" className={'glass-btn-soft'}>
								{t('viewAll')}
							</button>
						</Link>
					</Box>
				</MotionReveal>

				<Box component={'div'} className={'learners-grid'}>
					{learners.map((member, idx) => (
						<MotionReveal key={member.id} delay={idx * 0.08}>
							<GlassTiltCard intensity={5}>
								<Box component={'article'} className={'learner-card'}>
									<div className={'rank-badge'}>#{member.rank}</div>
									<Avatar src={member.memberImage || undefined} sx={{ bgcolor: '#155B42', width: 42, height: 42 }}>
										{member.memberNick.slice(0, 1).toUpperCase()}
									</Avatar>
									<div className={'learner-info'}>
										<strong>{member.memberNick}</strong>
										<span>
											<AnimatedCounter value={member.memberPoints} /> {t('points')}
										</span>
									</div>
								</Box>
							</GlassTiltCard>
						</MotionReveal>
					))}
				</Box>
			</Stack>
		</Stack>
	);
};

export default TopLearners;
