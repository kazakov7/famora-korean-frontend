import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { examKindKeys } from '../../config';
import { formatMinutes } from '../../utils';
import type { ExamOverview } from '../../types/exam/exam';
import { GlassTiltCard } from './GlassMotion';

interface ExamCardProps {
	exam: ExamOverview;
}

const ExamCard = ({ exam }: ExamCardProps) => {
	const { t } = useTranslation('common');

	return (
		<Link href={`/exam/${encodeURIComponent(exam.slug)}`}>
			<GlassTiltCard intensity={5}>
				<Box component={'article'} className={'exam-card'}>
					<Stack className={'exam-card-head'}>
						<div className={'exam-cover'}>
							{exam.coverUrl ? (
								<img src={exam.coverUrl} alt={exam.title} />
							) : (
								<MenuBookOutlinedIcon />
							)}
						</div>
						<div className={'exam-head-meta'}>
							<span className={'kind-pill'}>{t(examKindKeys[exam.kind] || 'official')}</span>
							<h3 lang={exam.languageCode}>{exam.title}</h3>
						</div>
					</Stack>

					{exam.description && <p className={'exam-card-desc'}>{exam.description}</p>}

					<Stack className={'exam-card-foot'}>
						<div className={'meta-items'}>
							<span>
								<TimerOutlinedIcon sx={{ fontSize: 16 }} />
								{formatMinutes(exam.durationSeconds)} {t('minute')}
							</span>
							<span>·</span>
							<span>
								{exam.sections.length} {t('sections').toLowerCase()}
							</span>
						</div>
						<ChevronRightIcon sx={{ fontSize: 20, color: '#155B42' }} />
					</Stack>
				</Box>
			</GlassTiltCard>
		</Link>
	);
};

export default ExamCard;
