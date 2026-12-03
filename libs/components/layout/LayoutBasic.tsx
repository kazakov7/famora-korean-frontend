import React, { useEffect, useMemo } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import Top from '../Top';
import Footer from '../Footer';
import { AmbientMotionBackdrop } from '../common/GlassMotion';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { hydrateSession } from '../../auth';

const withLayoutBasic = (Component: any) => {
	return (props: any) => {
		const router = useRouter();
		const { t } = useTranslation('common');
		const device = useDeviceDetect();

		/** LIFECYCLES **/
		useEffect(() => {
			void hydrateSession();
		}, []);

		const headerInfo = useMemo(() => {
			const path = router.pathname;
			if (path.startsWith('/topik')) {
				return {
					eyebrow: t('heroTag'),
					title: t('topik'),
					desc: t('optionsBody'),
				};
			}
			if (path.startsWith('/mock-exam')) {
				return {
					eyebrow: t('practice'),
					title: t('mock'),
					desc: t('mockInfo'),
				};
			}
			if (path.startsWith('/catalog') || path.startsWith('/exam')) {
				return {
					eyebrow: t('categories'),
					title: t('catalog'),
					desc: t('catalogBody'),
				};
			}
			if (path.startsWith('/vocabulary')) {
				return {
					eyebrow: t('vocabularyLibrary'),
					title: t('vocabularyPageTitle'),
					desc: t('vocabularyLibraryInfo'),
				};
			}
			if (path.startsWith('/daily-practice')) {
				return {
					eyebrow: t('dailyGoalTag'),
					title: t('dailyPractice'),
					desc: t('dailyPracticeInfo'),
				};
			}
			if (path.startsWith('/leaderboard')) {
				return {
					eyebrow: 'FAMORA Korean',
					title: t('leaderboard'),
					desc: t('leaderboardInfo'),
				};
			}
			if (path.startsWith('/mypage') || path === '/my') {
				return {
					eyebrow: 'FAMORA Korean',
					title: t('my'),
					desc: t('historyEmpty'),
				};
			}
			if (path.startsWith('/help')) {
				return {
					eyebrow: t('support'),
					title: t('help'),
					desc: t('faqTitle'),
				};
			}
			return null;
		}, [router.pathname, t]);

		if (device === 'mobile') {
			return (
				<>
					<Head>
						<title>{headerInfo ? `${headerInfo.title} · FAMORA Korean` : 'FAMORA Korean'}</title>
					</Head>
					<Stack id={'mobile-wrap'} className={'ambient-canvas'}>
						<AmbientMotionBackdrop />
						<Stack id={'top'}>
							<Top />
						</Stack>
						<Stack id={'main'} className={'mobile-page'}>
							<Component {...props} />
						</Stack>
						<Stack id={'footer'}>
							<Footer />
						</Stack>
					</Stack>
				</>
			);
		}

		return (
			<>
				<Head>
					<title>{headerInfo ? `${headerInfo.title} · FAMORA Korean` : 'FAMORA Korean'}</title>
				</Head>
				<Stack id={'pc-wrap'} className={'ambient-canvas'}>
					<AmbientMotionBackdrop />
					<Stack id={'top'}>
						<Top />
					</Stack>

					{headerInfo && !router.pathname.startsWith('/account') && !router.pathname.startsWith('/attempt') && (
						<Stack className={'header-basic'}>
							<Stack className={'container'}>
								<Box component={'div'} className={'header-basic-card'}>
									<div className={'header-copy'}>
										<span className={'eyebrow'}>{headerInfo.eyebrow}</span>
										<h1>{headerInfo.title}</h1>
										<p>{headerInfo.desc}</p>
									</div>
								</Box>
							</Stack>
						</Stack>
					)}

					<Stack id={'main'}>
						<Component {...props} />
					</Stack>

					<Stack id={'footer'}>
						<Footer />
					</Stack>
				</Stack>
			</>
		);
	};
};

export default withLayoutBasic;
