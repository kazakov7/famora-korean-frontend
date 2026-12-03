import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../../libs/components/layout/LayoutBasic';
import VocabularyUnitWords from '../../../libs/components/vocabulary/VocabularyUnitWords';

export const getServerSideProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const VocabularyUnitPage: NextPage = () => {
	const router = useRouter();
	const slug = typeof router.query.slug === 'string' ? router.query.slug : '';
	return <VocabularyUnitWords slug={slug} />;
};

export default withLayoutBasic(VocabularyUnitPage);
