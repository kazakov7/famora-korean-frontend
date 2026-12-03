import type { NextPage } from 'next';
import { Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutMain from '../libs/components/layout/LayoutHome';
import ToolRibbon from '../libs/components/homepage/ToolRibbon';
import CategoryTracks from '../libs/components/homepage/CategoryTracks';
import DailyPracticeBanner from '../libs/components/homepage/DailyPracticeBanner';
import FeaturedExams from '../libs/components/homepage/FeaturedExams';
import VocabularyCollections from '../libs/components/homepage/VocabularyCollections';
import TopLearners from '../libs/components/homepage/TopLearners';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'uz', ['common'])),
	},
});

const Home: NextPage = () => {

	return (
		<Stack className={'home-page'}>
			<ToolRibbon />
			<CategoryTracks />
			<DailyPracticeBanner />
			<FeaturedExams />
			<VocabularyCollections />
			<TopLearners />
		</Stack>
	);
};

export default withLayoutMain(Home);
