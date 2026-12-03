import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Chip, Pagination, Skeleton, Stack } from '@mui/material';
import { GET_ATTEMPT_HISTORY, GET_PENDING_ATTEMPTS } from '../../../apollo/user/query';
import type { AttemptHistory, AttemptSummary } from '../../types/attempt/attempt';

const MyAttempts = () => {
	const { t } = useTranslation('common');
	const [page, setPage] = useState(1);

	const { data: pendingData } = useQuery<{ getPendingAttempts: AttemptSummary[] }>(GET_PENDING_ATTEMPTS, {
		fetchPolicy: 'cache-and-network',
	});

	const { data: historyData, loading } = useQuery<{ getAttemptHistory: AttemptHistory }>(GET_ATTEMPT_HISTORY, {
		variables: { page: { offset: (page - 1) * 10, limit: 10 } },
		fetchPolicy: 'cache-and-network',
	});

	const pending = pendingData?.getPendingAttempts ?? [];
	const history = historyData?.getAttemptHistory;
	const totalPages = Math.max(1, Math.ceil((history?.total ?? 0) / 10));

	return (
		<Box component={'div'} className={'main-config'}>
			<div className={'config-header'}>
				<h2>{t('history')}</h2>
				{history && (
					<Stack direction="row" spacing={1}>
						<Chip label={`${t('testsCompleted')}: ${history.distinctCompletedTests}`} />
						<Chip label={`${t('points')}: ${history.memberPoints}`} color="primary" />
					</Stack>
				)}
			</div>

			{pending.length > 0 && (
				<Stack spacing={1.2}>
					<h3 style={{ fontSize: 16 }}>{t('pausedTests')}</h3>
					<div className={'history-list'}>
						{pending.map((item) => (
							<div key={item.id} className={'history-card'}>
								<div className={'meta'}>
									<strong>{item.title}</strong>
									<span>
										{item.variantLabel} · {item.mode} · {item.status}
									</span>
								</div>
								<Link href={`/attempt/${item.id}`}>
									<button type="button" className={'glass-btn-primary'} style={{ height: 38 }}>
										{t('resume')}
									</button>
								</Link>
							</div>
						))}
					</div>
				</Stack>
			)}

			{loading && !history ? (
				<Skeleton variant="rounded" height={180} />
			) : !history || history.list.length === 0 ? (
				<p style={{ color: '#51645B' }}>{t('historyEmpty')}</p>
			) : (
				<div className={'history-list'}>
					{history.list.map((item) => (
						<div key={item.id} className={'history-card'}>
							<div className={'meta'}>
								<strong>{item.title}</strong>
								<span>
									{item.variantLabel} · {item.score} / {item.maxScore} · +{item.points} pts
								</span>
							</div>
							<Link href={`/mypage/attempt/${item.id}`}>
								<button type="button" className={'glass-btn-soft'} style={{ height: 38 }}>
									{t('reviewResult')}
								</button>
							</Link>
						</div>
					))}
				</div>
			)}

			{totalPages > 1 && (
				<Stack alignItems="center" mt={1}>
					<Pagination count={totalPages} page={page} onChange={(_, val) => setPage(val)} color="primary" />
				</Stack>
			)}
		</Box>
	);
};

export default MyAttempts;
