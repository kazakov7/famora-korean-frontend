import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Stack } from '@mui/material';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import PauseCircleOutlineRoundedIcon from '@mui/icons-material/PauseCircleOutlineRounded';
import PlayCircleOutlineRoundedIcon from '@mui/icons-material/PlayCircleOutlineRounded';
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { GET_ATTEMPT } from '../../../apollo/user/query';
import {
	MOVE_ATTEMPT,
	PAUSE_ATTEMPT,
	RESUME_ATTEMPT,
	SAVE_VOCABULARY_WORD,
	SUBMIT_ATTEMPT,
} from '../../../apollo/user/mutation';
import { sectionKeys } from '../../config';
import { AttemptStatus, QuestionKind } from '../../enums/exam.enum';
import { useAnswerQueue } from '../../hooks/useAnswerQueue';
import { useExamTimer } from '../../hooks/useExamTimer';
import type { AttemptQuestion, AttemptSection, AttemptView } from '../../types/attempt/attempt';
import { extractGraphqlError, formatCountdown } from '../../utils';
import { sweetConfirmAlert, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import AudioPlayerBar, { type AudioControlHandle } from './AudioPlayerBar';

interface ExamPlayerProps {
	attemptId: string;
}

const ExamPlayer = ({ attemptId }: ExamPlayerProps) => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const topbarRef = useRef<HTMLDivElement | null>(null);
	const workspaceRef = useRef<HTMLDivElement | null>(null);
	const audioRef = useRef<AudioControlHandle | null>(null);
	const [changingAttempt, setChangingAttempt] = useState(false);
	const [vocabOpen, setVocabOpen] = useState(false);
	const [vocabTerm, setVocabTerm] = useState('');

	/** APOLLO REQUESTS **/
	const { data, loading, error, refetch } = useQuery<{ getAttempt: AttemptView }>(GET_ATTEMPT, {
		variables: { id: attemptId },
		skip: !attemptId,
		fetchPolicy: 'network-only',
	});

	const [moveAttempt] = useMutation(MOVE_ATTEMPT);
	const [pauseAttempt] = useMutation<{ pauseAttempt: AttemptView }>(PAUSE_ATTEMPT);
	const [resumeAttempt] = useMutation<{ resumeAttempt: AttemptView }>(RESUME_ATTEMPT);
	const [submitAttempt] = useMutation(SUBMIT_ATTEMPT);
	const [saveVocabularyWord] = useMutation(SAVE_VOCABULARY_WORD);

	const attempt = data?.getAttempt;

	useEffect(() => {
		if (attempt?.status === AttemptStatus.COMPLETED) {
			void router.replace(`/mypage/attempt/${attempt.id}`);
		}
	}, [attempt, router]);

	const flatQuestions = useMemo(() => {
		if (!attempt) return [];
		const list: { section: AttemptSection; question: AttemptQuestion; index: number }[] = [];
		let idx = 0;
		for (const section of attempt.sections) {
			for (const question of section.questions) {
				list.push({ section, question, index: idx });
				idx += 1;
			}
		}
		return list;
	}, [attempt]);

	const [activeId, setActiveId] = useState<string | null>(null);
	const timeoutSyncRef = useRef<string | null>(null);

	useEffect(() => {
		setActiveId(null);
	}, [attemptId]);

	useEffect(() => {
		if (!attempt) return;
		setActiveId((prev) => prev || attempt.currentQuestionId || flatQuestions[0]?.question.id || null);
	}, [attempt, flatQuestions]);

	const initialAnswers = useMemo(() => {
		const map: Record<string, { choiceId: string | null; text: string | null }> = {};
		for (const item of flatQuestions) {
			map[item.question.id] = {
				choiceId: item.question.selectedChoiceId ?? null,
				text: item.question.answerText ?? null,
			};
		}
		return map;
	}, [flatQuestions]);

	const { answers, saving, failed, edit, flush } = useAnswerQueue(attemptId, initialAnswers);
	const remainingMs = useExamTimer(
		attempt ?? {
			id: attemptId,
			examId: '',
			examSlug: '',
			dailyPractice: false,
			title: '',
			versionId: '',
			variantId: '',
			variantLabel: '',
			mode: 'FULL' as any,
			status: AttemptStatus.PAUSED,
			deadlineAt: null,
			serverNow: '',
			remainingMs: 0,
			elapsedMs: 0,
			createdAt: '',
			completedAt: null,
			reason: null,
			score: 0,
			maxScore: 0,
			points: 0,
			currentQuestionId: null,
			sections: [],
		},
	);

	useEffect(() => {
		if (!attempt || attempt.status !== AttemptStatus.IN_PROGRESS || !attempt.deadlineAt) {
			timeoutSyncRef.current = null;
			return;
		}
		const key = `${attempt.id}:${attempt.deadlineAt}`;
		if (remainingMs > 0) {
			if (timeoutSyncRef.current === key) timeoutSyncRef.current = null;
			return;
		}
		if (timeoutSyncRef.current === key) return;
		timeoutSyncRef.current = key;
		void flush().finally(() => {
			void refetch();
		});
	}, [attempt, flush, refetch, remainingMs]);

	const currentEntry = flatQuestions.find((item) => item.question.id === activeId) ?? flatQuestions[0];
	const currentGroup = useMemo(() => {
		if (!currentEntry?.question.groupId) return null;
		return currentEntry.section.groups.find((g) => g.id === currentEntry.question.groupId) ?? null;
	}, [currentEntry]);

	/** HANDLERS **/
	const selectQuestionHandler = async (questionId: string) => {
		await audioRef.current?.stop();
		setActiveId(questionId);
		const workspace = workspaceRef.current;
		const topbar = topbarRef.current;
		if (workspace && topbar) {
			const stickyOffset = parseFloat(window.getComputedStyle(topbar).top) || 0;
			window.scrollTo({
				top: window.scrollY + workspace.getBoundingClientRect().top - stickyOffset - topbar.offsetHeight - 12,
			});
		}
		void moveAttempt({ variables: { input: { attemptId, questionId } } }).catch(() => {});
	};

	const pauseHandler = async () => {
		setChangingAttempt(true);
		try {
			await audioRef.current?.stop();
			if (!(await flush())) {
				await sweetMixinErrorAlert(t('unsaved'));
				return;
			}
			await pauseAttempt({ variables: { id: attemptId } });
			await refetch();
			await sweetTopSmallSuccessAlert(t('paused'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setChangingAttempt(false);
		}
	};

	const resumeHandler = async () => {
		setChangingAttempt(true);
		try {
			await resumeAttempt({ variables: { id: attemptId } });
			await refetch();
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setChangingAttempt(false);
		}
	};

	const submitHandler = async () => {
		setChangingAttempt(true);
		try {
			if (!(await sweetConfirmAlert(t('submitTitle')))) return;
			await audioRef.current?.stop();
			if (!(await flush())) {
				await sweetMixinErrorAlert(t('unsaved'));
				return;
			}
			await submitAttempt({ variables: { id: attemptId } });
			await router.push(`/mypage/attempt/${attemptId}`);
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		} finally {
			setChangingAttempt(false);
		}
	};

	const saveWordHandler = async () => {
		if (!currentEntry || !vocabTerm.trim()) return;
		try {
			await saveVocabularyWord({
				variables: {
					input: {
						attemptId,
						questionId: currentEntry.question.id,
						term: vocabTerm.trim(),
					},
				},
			});
			setVocabTerm('');
			setVocabOpen(false);
			await sweetTopSmallSuccessAlert(t('addedToVocab'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	if (loading && !attempt) {
		return (
			<Stack className={'attempt-page'}>
				<Stack className={'container'}>
					<Skeleton variant="rounded" height={420} sx={{ borderRadius: '28px' }} />
				</Stack>
			</Stack>
		);
	}

	if (!attempt) {
		return (
			<Stack className={'attempt-page'}>
				<Stack className={'container'} direction="column">
					<Stack className={'glass-card'} spacing={2} alignItems="center" sx={{ p: 3 }} role={error ? 'alert' : 'status'}>
						<p>{t(error ? 'error' : 'unavailable')}</p>
						{error && (
							<button type="button" className={'glass-btn-soft'} onClick={() => void refetch().catch(() => {})}>
								{t('retry')}
							</button>
						)}
					</Stack>
				</Stack>
			</Stack>
		);
	}

	const isPaused = attempt.status === AttemptStatus.PAUSED;
	const activeAnswer = currentEntry ? answers[currentEntry.question.id] : undefined;

	return (
		<Stack className={'attempt-page'}>
			<Stack className={'container'} direction="column">
				<Box component={'div'} className={'player-topbar'} ref={topbarRef}>
					<div className={'title-col'}>
						<strong>{attempt.title}</strong>
						<span role="status">
							{attempt.variantLabel} · {saving ? t('saving') : failed ? t('unsaved') : t('saveState')}
						</span>
					</div>

					<div className={'status-col'}>
						<span className={'timer-pill'}>
							<TimerOutlinedIcon fontSize="small" />
							{formatCountdown(remainingMs)}
						</span>
						{isPaused ? (
							<button type="button" className={'glass-btn-primary'} style={{ height: 40 }} disabled={changingAttempt} onClick={() => void resumeHandler()}>
								<PlayCircleOutlineRoundedIcon fontSize="small" />
								{t('resume')}
							</button>
						) : (
							<button type="button" className={'glass-btn-soft'} style={{ height: 40 }} disabled={changingAttempt} onClick={() => void pauseHandler()}>
								<PauseCircleOutlineRoundedIcon fontSize="small" />
								{t('pause')}
							</button>
						)}
						<button
							type="button"
							disabled={changingAttempt}
							className={'glass-btn-primary'}
							style={{ height: 40 }}
							onClick={() => void submitHandler()}
						>
							<CheckCircleOutlineRoundedIcon fontSize="small" />
							{t('submit')}
						</button>
					</div>
				</Box>

				{isPaused ? (
					<Box component={'div'} className={'glass-card'} sx={{ p: 5, textAlign: 'center' }}>
						<h2>{t('paused')}</h2>
						<p style={{ marginTop: 8, color: '#51645B' }}>{t('pauseBody')}</p>
						<button
							type="button"
							className={'glass-btn-primary'}
							style={{ marginTop: 18 }}
							disabled={changingAttempt}
							onClick={() => void resumeHandler()}
						>
							{t('resume')}
						</button>
					</Box>
				) : (
					<Box component={'div'} className={'player-layout'}>
						{currentEntry && (
							<Box component={'div'} className={'question-workspace'} ref={workspaceRef}>
								<div className={'section-banner'}>
									<span>
										{currentEntry.section.title || t(sectionKeys[currentEntry.section.kind])} · {t('question')}{' '}
										{currentEntry.index + 1} / {flatQuestions.length}
									</span>
									<button
										type="button"
										onClick={() => setVocabOpen(true)}
										style={{
											border: 'none',
											background: 'rgba(255,255,255,0.8)',
											borderRadius: 999,
											padding: '5px 12px',
											display: 'inline-flex',
											alignItems: 'center',
											gap: 6,
											fontSize: 12,
											fontWeight: 700,
											color: '#155B42',
											cursor: 'pointer',
										}}
									>
										<BookmarkAddOutlinedIcon sx={{ fontSize: 16 }} />
										{t('saveWord')}
									</button>
								</div>

								{currentEntry.section.instructions && (
									<p style={{ fontSize: 14, color: '#51645B' }}>{currentEntry.section.instructions}</p>
								)}

								{currentGroup && (
									<div className={'group-box'}>
										{currentGroup.hasAudio && (
											<AudioPlayerBar key={currentGroup.id} ref={audioRef} attemptId={attemptId} group={currentGroup} />
										)}
										{currentGroup.passage && <div className={'passage-text'}>{currentGroup.passage}</div>}
										{currentGroup.imageUrl && <img src={currentGroup.imageUrl} alt={t('passage')} />}
									</div>
								)}

								<div className={'question-prompt'}>{currentEntry.question.prompt}</div>

								{currentEntry.question.imageUrl && (
									<img className={'question-image'} src={currentEntry.question.imageUrl} alt={t('question')} />
								)}

								{currentEntry.question.kind === QuestionKind.CHOICE ? (
									<div className={'choices-list'}>
										{currentEntry.question.choices.map((choice, idx) => {
											const selected = activeAnswer?.choiceId === choice.id;
											return (
												<button
													key={choice.id}
													type="button"
													className={`choice-item ${selected ? 'selected' : ''}`}
													disabled={changingAttempt}
													aria-pressed={selected}
													onClick={() =>
														edit(
															currentEntry.question.id,
															{ choiceId: selected ? null : choice.id, text: null },
															true,
														)
													}
												>
													<span className={'choice-index'}>{idx + 1}</span>
													<div className={'choice-content'}>
														{choice.text && <span>{choice.text}</span>}
														{choice.imageUrl && (
															<img src={choice.imageUrl} alt={`Option ${idx + 1}`} />
														)}
													</div>
												</button>
											);
										})}
									</div>
								) : (
									<textarea
										className={'text-answer-area'}
										disabled={changingAttempt}
										value={activeAnswer?.text ?? ''}
										placeholder={t('typeAnswer')}
										onChange={(e) =>
											edit(currentEntry.question.id, { choiceId: null, text: e.target.value }, false)
										}
									/>
								)}

								<div className={'player-nav-row'}>
									<button
										type="button"
										className={'glass-btn-soft'}
										disabled={changingAttempt || currentEntry.index === 0}
										onClick={() => {
											const prev = flatQuestions[currentEntry.index - 1];
											if (prev) void selectQuestionHandler(prev.question.id);
										}}
									>
										{t('previous')}
									</button>
									<button
										type="button"
										className={'glass-btn-primary'}
										disabled={changingAttempt || currentEntry.index >= flatQuestions.length - 1}
										onClick={() => {
											const next = flatQuestions[currentEntry.index + 1];
											if (next) void selectQuestionHandler(next.question.id);
										}}
									>
										{t('next')}
									</button>
								</div>
							</Box>
						)}

						<Box component={'aside'} className={'question-map-sidebar'}>
							<h3>{t('questionMap')}</h3>
							<div className={'map-grid'}>
								{flatQuestions.map((item) => {
									const ans = answers[item.question.id];
									const isAnswered = Boolean(ans?.choiceId || ans?.text?.trim());
									const isCurrent = currentEntry?.question.id === item.question.id;
									return (
										<button
											key={item.question.id}
											type="button"
											className={`${isAnswered ? 'answered' : ''} ${isCurrent ? 'current' : ''}`}
											disabled={changingAttempt}
											aria-current={isCurrent ? 'step' : undefined}
											onClick={() => void selectQuestionHandler(item.question.id)}
										>
											{item.index + 1}
										</button>
									);
								})}
							</div>
						</Box>
					</Box>
				)}

				<Dialog open={vocabOpen} onClose={() => setVocabOpen(false)} maxWidth="xs" fullWidth>
					<DialogTitle>{t('saveWordFromQuestion')}</DialogTitle>
					<DialogContent>
						<input
							type="text"
							value={vocabTerm}
							onChange={(e) => setVocabTerm(e.target.value)}
							placeholder={t('wordPlaceholder')}
							style={{
								width: '100%',
								padding: '12px 14px',
								borderRadius: 12,
								border: '1px solid #d5e2db',
								marginTop: 6,
							}}
						/>
					</DialogContent>
					<DialogActions>
						<button type="button" className={'glass-btn-soft'} onClick={() => setVocabOpen(false)}>
							{t('cancel')}
						</button>
						<button type="button" className={'glass-btn-primary'} onClick={() => void saveWordHandler()}>
							{t('save')}
						</button>
					</DialogActions>
				</Dialog>
			</Stack>
		</Stack>
	);
};

export default ExamPlayer;
