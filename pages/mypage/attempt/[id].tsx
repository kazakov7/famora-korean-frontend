import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../../libs/components/layout/LayoutBasic';
import ExamResultView from '../../../libs/components/attempt/ExamResultView';

export const getServerSideProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const AttemptResultPage: NextPage = () => {
	const router = useRouter();
	const attemptId = typeof router.query.id === 'string' ? router.query.id : '';

	return <ExamResultView attemptId={attemptId} />;
};

export default withLayoutBasic(AttemptResultPage);
