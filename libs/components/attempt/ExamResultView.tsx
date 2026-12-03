import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Chip, Skeleton, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { GET_ATTEMPT_RESULT } from '../../../apollo/user/query';
import { sectionKeys } from '../../config';
import type { AttemptResult } from '../../types/attempt/attempt';
import { formatCountdown } from '../../utils';

interface ExamResultViewProps {
	attemptId: string;
}

const ExamResultView = ({ attemptId }: ExamResultViewProps) => {
	const { t } = useTranslation('common');
	const { data, loading } = useQuery<{ getAttemptResult: AttemptResult }>(GET_ATTEMPT_RESULT, {
		variables: { id: attemptId },
		skip: !attemptId,
		fetchPolicy: 'cache-and-network',
	});

	if (loading && !data?.getAttemptResult) {
		return (
			<Stack className={'attempt-page'}>
				<Stack className={'container'}>
					<Skeleton variant="rounded" height={240} sx={{ borderRadius: '28px' }} />
				</Stack>
			</Stack>
		);
	}

	const result = data?.getAttemptResult;
	if (!result) {
		return (
			<Stack className={'attempt-page'}>
				<Stack className={'container'}>
					<Box component={'div'} className={'glass-card'} sx={{ p: 4 }}>
						{t('unavailable')}
					</Box>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'attempt-page'}>
			<Stack className={'container'} direction="column">
				<Stack direction="row" justifyContent="space-between" alignItems="center">
					<Link href={'/mypage?category=attempts'}>
						<button type="button" className={'glass-btn-soft'} style={{ height: 40, padding: '0 16px' }}>
							<ArrowBackIcon sx={{ fontSize: 17 }} />
							{t('history')}
						</button>
					</Link>
					<Link href={`/exam/${encodeURIComponent(result.examSlug)}`}>
						<button type="button" className={'glass-btn-primary'} style={{ height: 40 }}>
							{t('retake')}
						</button>
					</Link>
				</Stack>

				<Box component={'div'} className={'result-summary-card'}>
					<div className={'metric-box'}>
						<span>{t('score')}</span>
						<strong>
							{result.score} / {result.maxScore}
						</strong>
					</div>
					<div className={'metric-box'}>
						<span>{t('points')}</span>
						<strong>+{result.points}</strong>
					</div>
					<div className={'metric-box'}>
						<span>{t('timeUsed')}</span>
						<strong>{formatCountdown(result.elapsedMs)}</strong>
					</div>
					<div className={'metric-box'}>
						<span>{t('sections')}</span>
						<strong>{result.sectionResults.length}</strong>
					</div>
				</Box>

				<Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
					{result.sectionResults.map((sec) => (
						<Box key={sec.section} component={'div'} className={'glass-card'} sx={{ p: 2, minWidth: 220 }}>
							<strong style={{ display: 'block', marginBottom: 6 }}>{t(sectionKeys[sec.section])}</strong>
							<span style={{ fontSize: 13, color: '#51645B' }}>
								{t('correct')}: {sec.correct} · {t('wrong')}: {sec.wrong} · {t('unanswered')}: {sec.unanswered}
							</span>
						</Box>
					))}
				</Stack>

				<Box component={'div'} className={'review-list'}>
					<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('review')}</h2>
					{result.review.map((q, idx) => {
						const isCorrect =
							q.correctChoiceId !== null ? q.selectedChoiceId === q.correctChoiceId : (q.earnedScore ?? 0) > 0;
						return (
							<Box
								key={q.id}
								component={'article'}
								className={`review-card ${q.correctChoiceId ? (isCorrect ? 'is-correct' : 'is-wrong') : ''}`}
							>
								<Stack direction="row" justifyContent="space-between" alignItems="center">
									<strong>
										#{idx + 1} · {t(sectionKeys[q.section])}
									</strong>
									<Chip
										size="small"
										label={
											q.correctChoiceId
												? isCorrect
													? t('correct')
													: t('wrong')
												: q.earnedScore !== null
													? `${q.earnedScore} pts`
													: t('ungraded')
										}
										color={isCorrect ? 'success' : 'default'}
									/>
								</Stack>
								<p style={{ fontWeight: 600, whiteSpace: 'pre-wrap' }}>{q.prompt}</p>
								{q.imageUrl && <img src={q.imageUrl} alt="" style={{ maxHeight: 320, borderRadius: 12, objectFit: 'contain' }} />}
								{q.choices.length > 0 && (
									<Stack spacing={0.8}>
										{q.choices.map((c, cIdx) => {
											const picked = c.id === q.selectedChoiceId;
											const right = c.id === q.correctChoiceId;
											return (
												<div
													key={c.id}
													style={{
														padding: '8px 12px',
														borderRadius: 12,
														background: right
															? 'rgba(215, 245, 233, 0.85)'
															: picked
																? 'rgba(255, 224, 224, 0.78)'
																: 'rgba(255, 255, 255, 0.5)',
														fontSize: 14,
													}}
												>
													{cIdx + 1}. {c.text} {right ? '✓' : picked ? '✕' : ''}
												</div>
											);
										})}
									</Stack>
								)}
								{q.answerText && (
									<div style={{ fontSize: 14 }}>
										<strong>{t('yourAnswer')}:</strong> {q.answerText}
									</div>
								)}
								{q.sampleAnswer && (
									<div style={{ fontSize: 14, color: '#155B42' }}>
										<strong>{t('sampleAnswer')}:</strong> {q.sampleAnswer}
									</div>
								)}
								{q.sampleAnswerImageUrl && (
									<img src={q.sampleAnswerImageUrl} alt={t('sampleAnswer')} style={{ maxHeight: 320, borderRadius: 12 }} />
								)}
								{q.explanation && (
									<div style={{ fontSize: 14, color: '#51645B' }}>
										<strong>{t('explanation')}:</strong> {q.explanation}
									</div>
								)}
							</Box>
						);
					})}
				</Box>
			</Stack>
		</Stack>
	);
};

export default ExamResultView;
