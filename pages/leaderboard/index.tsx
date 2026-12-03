import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Avatar, Box, Pagination, Skeleton, Stack } from '@mui/material';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_LEADERBOARD } from '../../apollo/user/query';
import type { Page } from '../../libs/types/common';
import type { RankedMember } from '../../libs/types/member/member';
import { formatterStr } from '../../libs/utils';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const LeaderboardPage: NextPage = () => {
	const { t } = useTranslation('common');
	const [page, setPage] = useState(1);

	const { data, loading } = useQuery<{ getLeaderboard: Page<RankedMember> }>(GET_LEADERBOARD, {
		variables: { page: { offset: (page - 1) * 20, limit: 20 } },
		fetchPolicy: 'cache-and-network',
	});

	const list = data?.getLeaderboard?.list ?? [];
	const totalPages = Math.max(1, Math.ceil((data?.getLeaderboard?.total ?? 0) / 20));

	return (
		<Stack className={'leaderboard-page'}>
			<Stack className={'container'} direction="column">
				<Box component={'div'} className={'glass-card'} sx={{ p: 2.5, fontSize: 14, color: '#51645B' }}>
					{t('rankHelp')}
				</Box>

				<Box component={'div'} className={'rank-table-card'}>
					{loading && list.length === 0 ? (
						<Skeleton variant="rounded" height={240} />
					) : list.length === 0 ? (
						<p style={{ color: '#51645B' }}>{t('noRanking')}</p>
					) : (
						list.map((item) => (
							<div key={item.id} className={'rank-row'}>
								<div className={'rank-num'}>#{item.rank}</div>
								<div className={'user-cell'}>
									<Avatar src={item.memberImage || undefined} sx={{ bgcolor: '#155B42' }}>
										{item.memberNick.slice(0, 1).toUpperCase()}
									</Avatar>
									<strong>{item.memberNick}</strong>
								</div>
								<div className={'points-cell'}>
									{formatterStr(item.memberPoints)} {t('points')}
								</div>
							</div>
						))
					)}
				</Box>

				{totalPages > 1 && (
					<Stack alignItems="center">
						<Pagination count={totalPages} page={page} onChange={(_, val) => setPage(val)} color="primary" />
					</Stack>
				)}
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(LeaderboardPage);
