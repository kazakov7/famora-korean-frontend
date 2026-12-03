import type { NextPage } from 'next';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Box, Stack } from '@mui/material';
import withAdminLayout from '../../libs/components/layout/LayoutAdmin';
import { GET_ADMIN_EXAMS, GET_ADMIN_MEDIA, GET_ADMIN_MENUS } from '../../apollo/admin/query';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const AdminHomePage: NextPage = () => {
	const { t } = useTranslation('common');
	const { data: exams } = useQuery(GET_ADMIN_EXAMS, { variables: { page: { offset: 0, limit: 1 } } });
	const { data: menus } = useQuery(GET_ADMIN_MENUS);
	const { data: media } = useQuery(GET_ADMIN_MEDIA, { variables: { page: { offset: 0, limit: 1 } } });

	return (
		<Stack spacing={3}>
			<Box component={'div'} className={'admin-panel'}>
				<h2 style={{ fontSize: 24, fontWeight: 800 }}>{t('adminHome')}</h2>
				<p style={{ color: '#51645B' }}>{t('adminBody')}</p>
			</Box>

			<div className={'admin-grid'}>
				<Link href={'/_admin/exams'}>
					<div className={'admin-panel'} style={{ cursor: 'pointer' }}>
						<span style={{ fontSize: 13, color: '#51645B' }}>{t('tests')}</span>
						<strong style={{ fontSize: 32, color: '#155B42' }}>{exams?.getAdminExams?.total ?? 0}</strong>
					</div>
				</Link>
				<Link href={'/_admin/menus'}>
					<div className={'admin-panel'} style={{ cursor: 'pointer' }}>
						<span style={{ fontSize: 13, color: '#51645B' }}>{t('menus')}</span>
						<strong style={{ fontSize: 32, color: '#155B42' }}>{menus?.getAdminMenus?.length ?? 0}</strong>
					</div>
				</Link>
				<Link href={'/_admin/media'}>
					<div className={'admin-panel'} style={{ cursor: 'pointer' }}>
						<span style={{ fontSize: 13, color: '#51645B' }}>{t('media')}</span>
						<strong style={{ fontSize: 32, color: '#155B42' }}>{media?.getAdminMedia?.total ?? 0}</strong>
					</div>
				</Link>
			</div>
		</Stack>
	);
};

export default withAdminLayout(AdminHomePage);
