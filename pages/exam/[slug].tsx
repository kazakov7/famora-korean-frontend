import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import ExamDetailView from '../../libs/components/exam/ExamDetailView';

export const getServerSideProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const ExamSlugPage: NextPage = () => {
	const router = useRouter();
	const slug = typeof router.query.slug === 'string' ? router.query.slug : '';

	return <ExamDetailView slug={slug} />;
};

export default withLayoutBasic(ExamSlugPage);
