import type { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import VocabularyBrowser from '../../libs/components/vocabulary/VocabularyBrowser';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const VocabularyPage: NextPage = () => {
	return <VocabularyBrowser />;
};

export default withLayoutBasic(VocabularyPage);
