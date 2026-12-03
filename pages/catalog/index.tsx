import type { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import CatalogBoard from '../../libs/components/exam/CatalogBoard';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const CatalogPage: NextPage = () => {
	return <CatalogBoard />;
};

export default withLayoutBasic(CatalogPage);
