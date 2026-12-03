import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Box, Skeleton, Stack } from '@mui/material';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_DAILY_PRACTICE } from '../../apollo/user/query';
import { START_ATTEMPT } from '../../apollo/user/mutation';
import { userVar } from '../../apollo/store';
import { AttemptMode } from '../../libs/enums/exam.enum';
import type { AttemptView } from '../../libs/types/attempt/attempt';
import type { DailyPractice } from '../../libs/types/exam/exam';
import { extractGraphqlError } from '../../libs/utils';
import { sweetMixinErrorAlert } from '../../libs/sweetAlert';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const DailyPracticePage: NextPage = () => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [busy, setBusy] = useState(false);

	const { data, loading } = useQuery<{ getDailyPractice: DailyPractice | null }>(GET_DAILY_PRACTICE, {
		fetchPolicy: 'cache-and-network',
	});

	const [startAttempt] = useMutation<{ startAttempt: AttemptView }>(START_ATTEMPT);
	const daily = data?.getDailyPractice;

	const startHandler = async () => {
		if (!daily) return;
		if (!user) {
			await router.push(`/account/join?referrer=${encodeURIComponent(router.asPath)}`);
			return;
		}
		try {
			setBusy(true);
			const res = await startAttempt({
				variables: { input: { examId: daily.exam.id, mode: AttemptMode.FULL } },
			});
			const id = res.data?.startAttempt?.id;
			if (id) await router.push(`/attempt/${id}`);
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setBusy(false);
		}
	};

	return (
		<Stack className={'catalog-page'}>
			<Stack className={'container'}>
				{loading && !data ? (
					<Skeleton variant="rounded" height={200} sx={{ borderRadius: '26px' }} />
				) : !daily ? (
					<Box component={'div'} className={'glass-card'} sx={{ p: 4, textAlign: 'center', color: '#51645B' }}>
						{t('dailyPracticeUnavailable')}
					</Box>
				) : (
					<Box component={'div'} className={'glass-card'} sx={{ p: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
						<div>
							<span className={'glass-pill'}>{daily.date}</span>
							<h2 style={{ fontSize: 28, fontWeight: 800, marginTop: 12 }}>{daily.exam.title}</h2>
							<p style={{ color: '#51645B', marginTop: 6 }}>
								{t('dailyPracticeQuestionCount').replace('{count}', String(daily.questionCount))}
							</p>
						</div>
						<button type="button" disabled={busy} className={'glass-btn-primary'} onClick={() => void startHandler()}>
							<PlayArrowRoundedIcon />
							{t('start')}
						</button>
					</Box>
				)}
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(DailyPracticePage);
