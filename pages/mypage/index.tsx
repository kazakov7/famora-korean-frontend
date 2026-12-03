import React, { useEffect } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Box, Skeleton, Stack } from '@mui/material';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import MyMenu from '../../libs/components/mypage/MyMenu';
import MyProfile from '../../libs/components/mypage/MyProfile';
import MyAttempts from '../../libs/components/mypage/MyAttempts';
import MyVocabulary from '../../libs/components/mypage/MyVocabulary';
import { authCheckingVar, userVar } from '../../apollo/store';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const MyPage: NextPage = () => {
	const router = useRouter();
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const checking = useReactiveVar(authCheckingVar);

	const category = typeof router.query.category === 'string' ? router.query.category : 'profile';

	useEffect(() => {
		if (!checking && !user) {
			void router.replace(`/account/join?referrer=${encodeURIComponent(router.asPath)}`);
		}
	}, [checking, router, user]);

	if (checking || !user) {
		return (
			<Stack className={'mypage-page'}>
				<Stack className={'container'}>
					<Skeleton variant="rounded" height={320} sx={{ borderRadius: '28px', width: '100%' }} />
				</Stack>
			</Stack>
		);
	}

	const content =
		category === 'attempts' ? (
			<MyAttempts />
		) : category === 'vocabulary' ? (
			<MyVocabulary />
		) : (
			<MyProfile />
		);

	if (device === 'mobile') {
		return (
			<Stack spacing={2}>
				<MyMenu category={category} />
				<Box className={'mobile-glass-card'}>{content}</Box>
			</Stack>
		);
	}

	return (
		<Stack className={'mypage-page'}>
			<Stack className={'container'}>
				<MyMenu category={category} />
				{content}
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(MyPage);
