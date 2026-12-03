import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Select, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { GET_ADMIN_EXAMS } from '../../../apollo/admin/query';
import { GET_EXAM_LANGUAGES } from '../../../apollo/user/query';
import { ARCHIVE_EXAM, CREATE_EXAM } from '../../../apollo/admin/mutation';
import { ExamKind } from '../../enums/exam.enum';
import type { Page } from '../../types/common';
import type { ExamLanguage } from '../../types/catalog/menu';
import type { AdminExam } from '../../types/exam/exam';
import { extractGraphqlError } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

const AdminExamsList = () => {
	const { t } = useTranslation('common');
	const [open, setOpen] = useState(false);
	const [title, setTitle] = useState('');
	const [slug, setSlug] = useState('');
	const [kind, setKind] = useState<ExamKind>(ExamKind.OFFICIAL);
	const [languageCode, setLanguageCode] = useState('ko');
	const [durationSeconds, setDurationSeconds] = useState(3600);

	const { data, refetch } = useQuery<{ getAdminExams: Page<AdminExam> }>(GET_ADMIN_EXAMS, {
		variables: { page: { offset: 0, limit: 50 } },
		fetchPolicy: 'cache-and-network',
	});

	const { data: langData } = useQuery<{ getExamLanguages: ExamLanguage[] }>(GET_EXAM_LANGUAGES);

	const [createExam] = useMutation(CREATE_EXAM);
	const [archiveExam] = useMutation(ARCHIVE_EXAM);

	const createHandler = async () => {
		try {
			await createExam({
				variables: {
					input: {
						title: title.trim(),
						slug: slug.trim().toLowerCase(),
						kind,
						languageCode,
						durationSeconds: Number(durationSeconds) || 3600,
					},
				},
			});
			setOpen(false);
			setTitle('');
			setSlug('');
			await refetch();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const toggleArchive = async (exam: AdminExam) => {
		try {
			await archiveExam({ variables: { id: exam.id, archived: !exam.archivedAt } });
			await refetch();
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const exams = data?.getAdminExams?.list ?? [];
	const langs = langData?.getExamLanguages ?? [{ code: 'ko', name: '한국어', active: true }];

	return (
		<Box component={'div'} className={'admin-panel'}>
			<Stack direction="row" justifyContent="space-between" alignItems="center">
				<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('tests')}</h2>
				<button type="button" className={'glass-btn-primary'} style={{ height: 40 }} onClick={() => setOpen(true)}>
					<AddIcon fontSize="small" />
					{t('newExam')}
				</button>
			</Stack>

			<Stack spacing={1.5}>
				{exams.map((exam) => {
					const latest = exam.versions[0];
					return (
						<div key={exam.id} className={'admin-row-card'}>
							<div>
								<strong style={{ fontSize: 16 }}>{latest?.title ?? exam.slug}</strong>
								<div style={{ fontSize: 13, color: '#51645B', marginTop: 4 }}>
									/{exam.slug} · {exam.kind} · {exam.versions.length} {t('versions').toLowerCase()}
								</div>
							</div>
							<Stack direction="row" spacing={1} alignItems="center">
								<Chip
									size="small"
									label={exam.archivedAt ? t('archived') : exam.currentVersionId ? t('published') : t('draft')}
									color={exam.currentVersionId && !exam.archivedAt ? 'success' : 'default'}
								/>
								<button type="button" className={'glass-btn-soft'} style={{ height: 36 }} onClick={() => void toggleArchive(exam)}>
									{exam.archivedAt ? t('unarchive') : t('archive')}
								</button>
								<Link href={`/_admin/exams/detail?id=${exam.id}`}>
									<button type="button" className={'glass-btn-primary'} style={{ height: 36 }}>
										{t('edit')}
									</button>
								</Link>
							</Stack>
						</div>
					);
				})}
			</Stack>

			<Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
				<DialogTitle>{t('newExam')}</DialogTitle>
				<DialogContent>
					<Stack spacing={1.5} mt={1}>
						<input
							type="text"
							placeholder={t('title')}
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
						/>
						<input
							type="text"
							placeholder={t('slug')}
							value={slug}
							onChange={(e) => setSlug(e.target.value)}
							style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
						/>
						<Select size="small" value={kind} onChange={(e) => setKind(e.target.value as ExamKind)}>
							<MenuItem value={ExamKind.OFFICIAL}>OFFICIAL</MenuItem>
							<MenuItem value={ExamKind.MOCK}>MOCK</MenuItem>
							<MenuItem value={ExamKind.VOCABULARY}>VOCABULARY</MenuItem>
						</Select>
						<Select size="small" value={languageCode} onChange={(e) => setLanguageCode(e.target.value)}>
							{langs.map((l) => (
								<MenuItem key={l.code} value={l.code}>
									{l.name} ({l.code})
								</MenuItem>
							))}
						</Select>
						<input
							type="number"
							placeholder={t('secondsLabel')}
							value={durationSeconds}
							onChange={(e) => setDurationSeconds(Number(e.target.value))}
							style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
						/>
					</Stack>
				</DialogContent>
				<DialogActions>
					<button type="button" className={'glass-btn-soft'} onClick={() => setOpen(false)}>
						{t('cancel')}
					</button>
					<button type="button" className={'glass-btn-primary'} onClick={() => void createHandler()}>
						{t('save')}
					</button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default AdminExamsList;
