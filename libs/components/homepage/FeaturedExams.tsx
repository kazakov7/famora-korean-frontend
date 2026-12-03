import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Skeleton, Stack } from '@mui/material';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import { GET_EXAM_CATALOG } from '../../../apollo/user/query';
import type { Page } from '../../types/common';
import type { ExamOverview } from '../../types/exam/exam';
import ExamCard from '../common/ExamCard';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { MotionReveal } from '../common/GlassMotion';

const FeaturedExams = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();

	/** APOLLO REQUESTS **/
	const { data, loading } = useQuery<{ getExamCatalog: Page<ExamOverview> }>(GET_EXAM_CATALOG, {
		fetchPolicy: 'cache-and-network',
		variables: { page: { offset: 0, limit: 6 } },
	});

	const exams = data?.getExamCatalog?.list ?? [];

	if (device === 'mobile') {
		return (
			<Stack spacing={1.5}>
				<Stack direction="row" justifyContent="space-between" alignItems="center">
					<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('featured')}</h2>
					<Link href={'/catalog'} style={{ fontSize: 13, fontWeight: 700, color: '#155B42' }}>
						{t('viewAll')}
					</Link>
				</Stack>
				{loading && exams.length === 0 ? (
					<Skeleton variant="rounded" height={140} />
				) : exams.length === 0 ? (
					<Box className={'mobile-glass-card'}>{t('noExams')}</Box>
				) : (
					<Stack spacing={1.5}>
						{exams.slice(0, 4).map((exam) => (
							<ExamCard key={exam.id} exam={exam} />
						))}
					</Stack>
				)}
			</Stack>
		);
	}

	return (
		<Stack className={'featured-exams-section'}>
			<Stack className={'container'} direction="column">
				<MotionReveal>
					<Box component={'div'} className={'section-head'}>
						<div className={'head-text'}>
							<h2>{t('featured')}</h2>
							<p>{t('catalogBody')}</p>
						</div>
						<div className={'swiper-controls'}>
							<button type="button" className={'nav-btn swiper-exam-prev'} aria-label={t('previous')}>
								<WestIcon fontSize="small" />
							</button>
							<button type="button" className={'nav-btn swiper-exam-next'} aria-label={t('next')}>
								<EastIcon fontSize="small" />
							</button>
							<Link href={'/catalog'}>
								<button type="button" className={'glass-btn-soft'}>
									{t('viewAll')}
								</button>
							</Link>
						</div>
					</Box>
				</MotionReveal>

				{loading && exams.length === 0 ? (
					<Box component={'div'} className={'exams-grid'}>
						{[1, 2, 3].map((item) => (
							<Skeleton key={item} variant="rounded" height={175} sx={{ borderRadius: '24px' }} />
						))}
					</Box>
				) : exams.length === 0 ? (
					<MotionReveal>
						<Box component={'div'} className={'glass-card'} sx={{ p: 4, textAlign: 'center', color: '#51645B' }}>
							{t('noExams')}
						</Box>
					</MotionReveal>
				) : (
					<MotionReveal delay={0.1}>
						<Swiper
							style={{ width: '100%', padding: '8px 4px 18px' }}
							slidesPerView={3}
							spaceBetween={20}
							modules={[Navigation]}
							navigation={{
								nextEl: '.swiper-exam-next',
								prevEl: '.swiper-exam-prev',
							}}
						>
							{exams.map((exam) => (
								<SwiperSlide key={exam.id} style={{ height: 'auto' }}>
									<ExamCard exam={exam} />
								</SwiperSlide>
							))}
						</Swiper>
					</MotionReveal>
				)}
			</Stack>
		</Stack>
	);
};

export default FeaturedExams;
