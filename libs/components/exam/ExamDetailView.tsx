import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Skeleton, Stack } from '@mui/material';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import { GET_EXAM_OVERVIEW } from '../../../apollo/user/query';
import { RECORD_EXAM_OPEN, START_ATTEMPT } from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import { examKindKeys, sectionKeys } from '../../config';
import { AttemptMode, SectionKind } from '../../enums/exam.enum';
import type { AttemptView } from '../../types/attempt/attempt';
import type { ExamOverview } from '../../types/exam/exam';
import { extractGraphqlError, formatMinutes } from '../../utils';
import { sweetMixinErrorAlert } from '../../sweetAlert';

interface ExamDetailViewProps {
	slug: string;
}

const ExamDetailView = ({ slug }: ExamDetailViewProps) => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [startingMode, setStartingMode] = useState<AttemptMode | null>(null);
	const recordedExamRef = useRef<string | null>(null);

	/** APOLLO REQUESTS **/
	const { data, loading, error } = useQuery<{ getExamOverview: ExamOverview }>(GET_EXAM_OVERVIEW, {
		variables: { slug },
		skip: !slug,
		fetchPolicy: 'cache-and-network',
	});

	const [startAttempt] = useMutation<{ startAttempt: AttemptView }>(START_ATTEMPT);
	const [recordExamOpen] = useMutation(RECORD_EXAM_OPEN);

	useEffect(() => {
		const examId = data?.getExamOverview?.id;
		if (!user?.id || !examId || recordedExamRef.current === examId) return;
		recordedExamRef.current = examId;
		void recordExamOpen({ variables: { examId } }).catch(() => {});
	}, [data?.getExamOverview?.id, recordExamOpen, user?.id]);

	/** HANDLERS **/
	const startExamHandler = async (mode: AttemptMode) => {
		const exam = data?.getExamOverview;
		if (!exam) return;
		if (!user) {
			await router.push(`/account/join?referrer=${encodeURIComponent(router.asPath)}`);
			return;
		}
		try {
			setStartingMode(mode);
			const res = await startAttempt({
				variables: { input: { examId: exam.id, mode } },
			});
			const attempt = res.data?.startAttempt;
			if (attempt?.id) {
				await router.push(`/attempt/${attempt.id}`);
			}
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setStartingMode(null);
		}
	};

	if (loading && !data?.getExamOverview) {
		return (
			<Stack className={'exam-detail-page'}>
				<Stack className={'container'}>
					<Skeleton variant="rounded" height={280} sx={{ borderRadius: '28px' }} />
				</Stack>
			</Stack>
		);
	}

	const exam = data?.getExamOverview;
	if (error || !exam) {
		return (
			<Stack className={'exam-detail-page'}>
				<Stack className={'container'}>
					<Box component={'div'} className={'glass-card'} sx={{ p: 5, textAlign: 'center' }}>
						<h2>{t('notFound')}</h2>
						<Link href={'/catalog'} style={{ display: 'inline-block', marginTop: 16 }}>
							<button type="button" className={'glass-btn-primary'}>
								{t('backToExams')}
							</button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	const availableModes: { mode: AttemptMode; label: string; desc: string; primary?: boolean }[] = [
		{
			mode: AttemptMode.FULL,
			label: t('full'),
			desc: `${formatMinutes(exam.durationSeconds)} ${t('minute')} · ${t('fullDescription')}`,
			primary: true,
		},
		...exam.sections
			.filter((s) => s.kind !== SectionKind.VOCABULARY)
			.map((s) => ({
				mode: s.kind as unknown as AttemptMode,
				label: s.title || t(sectionKeys[s.kind]),
				desc: `${formatMinutes(s.durationSeconds)} ${t('minute')}`,
			})),
	];

	return (
		<Stack className={'exam-detail-page'}>
			<Stack className={'container'} direction="column">
				<Box>
					<Link href={'/catalog'}>
						<button type="button" className={'glass-btn-soft'} style={{ height: 40, padding: '0 16px' }}>
							<ArrowBackIcon sx={{ fontSize: 17 }} />
							{t('backToExams')}
						</button>
					</Link>
				</Box>

				<Box component={'div'} className={'exam-hero-card'}>
					<div className={'info-col'}>
						<span className={'glass-pill'} style={{ alignSelf: 'flex-start' }}>
							{t(examKindKeys[exam.kind])}
						</span>
						<h2 lang={exam.languageCode}>{exam.title}</h2>
						{exam.description && <p>{exam.description}</p>}
						<Stack direction="row" spacing={2} alignItems="center" color="#51645B" fontSize={14} fontWeight={600}>
							<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
								<TimerOutlinedIcon sx={{ fontSize: 18, color: '#155B42' }} />
								{formatMinutes(exam.durationSeconds)} {t('minute')}
							</span>
							<span>·</span>
							<span>
								{exam.sections.length} {t('sections').toLowerCase()}
							</span>
						</Stack>

						<div className={'section-chips'}>
							{exam.sections.map((section) => (
								<div key={section.kind} className={'chip'}>
									<strong>{section.title || t(sectionKeys[section.kind])}</strong>
									<span>
										{formatMinutes(section.durationSeconds)} {t('minute')}
									</span>
								</div>
							))}
						</div>
					</div>

					<div className={'mode-col'}>
						<h3>{t('modeTitle')}</h3>
						{!user && (
							<p style={{ fontSize: 13, color: '#51645B', marginBottom: 4 }}>{t('signInForTest')}</p>
						)}
						{availableModes.map((item) => (
							<button
								key={item.mode}
								type="button"
								disabled={startingMode !== null}
								className={`mode-btn ${item.primary ? 'primary' : ''}`}
								onClick={() => void startExamHandler(item.mode)}
							>
								<div style={{ textAlign: 'left' }}>
									<strong style={{ display: 'block', fontSize: 15 }}>{item.label}</strong>
									<span style={{ fontSize: 12, opacity: item.primary ? 0.85 : 0.7 }}>{item.desc}</span>
								</div>
								<PlayArrowRoundedIcon />
							</button>
						))}
					</div>
				</Box>
			</Stack>
		</Stack>
	);
};

export default ExamDetailView;
