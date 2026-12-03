import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import VocabularyBrowser from '../../libs/components/vocabulary/VocabularyBrowser';

export const getServerSideProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const VocabularySlugPage: NextPage = () => {
	const router = useRouter();
	const segments = Array.isArray(router.query.slug) ? router.query.slug : [];
	return <VocabularyBrowser activePathSegments={segments} />;
};

export default withLayoutBasic(VocabularySlugPage);
