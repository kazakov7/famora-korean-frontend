import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import {
	Alert,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	MenuItem,
	Stack,
	TextField,
} from '@mui/material';
import { CREATE_EXAM } from '../../../apollo/admin/mutation';
import { GET_EXAM_LANGUAGES } from '../../../apollo/user/query';
import { ExamKind } from '../../enums/exam.enum';
import type { ExamLanguage, Menu } from '../../types/catalog/menu';
import type { AdminExam } from '../../types/exam/exam';
import { extractGraphqlError } from '../../utils';
import { suggestSlug } from '../../catalog/menu-path';

interface CreateExamDialogProps {
	section?: Menu;
	fixedKind?: ExamKind;
	onClose: () => void;
	onCreated: (exam: AdminExam) => void;
}

export default function AdminCreateExamDialog({ section, fixedKind, onClose, onCreated }: CreateExamDialogProps) {
	const { t } = useTranslation('common');
	const [title, setTitle] = useState('');
	const [customSlug, setCustomSlug] = useState<string>();
	const [kind, setKind] = useState(ExamKind.OFFICIAL);
	const [languageCode, setLanguageCode] = useState('ko');
	const [duration, setDuration] = useState('3600');
	const [error, setError] = useState('');
	const [createExam, { loading }] = useMutation<{ createExam: AdminExam }>(CREATE_EXAM);
	const { data } = useQuery<{ getExamLanguages: ExamLanguage[] }>(GET_EXAM_LANGUAGES);
	const languages = data?.getExamLanguages ?? [{ code: 'ko', name: '한국어', active: true }];
	const slug = customSlug ?? suggestSlug(title, 140);

	return (
		<Dialog open fullWidth maxWidth="sm" onClose={loading ? undefined : onClose}>
			<DialogTitle>{t('newExam')}</DialogTitle>
			<form
				onSubmit={async (event) => {
					event.preventDefault();
					if (loading) return;
					setError('');
					try {
						const { data } = await createExam({
							variables: {
								input: {
									title: title.trim(),
									slug: slug.trim().toLowerCase(),
									kind: fixedKind ?? kind,
									languageCode,
									durationSeconds: Number(duration),
									menuId: section?.id,
								},
							},
						});
						if (data?.createExam) onCreated(data.createExam);
					} catch (err) {
						setError(extractGraphqlError(err, t('error')));
					}
				}}
			>
				<DialogContent>
					<Stack spacing={2} pt={1}>
						{section && <div>{section.name}</div>}
						{error && <Alert severity="error">{error}</Alert>}
						<TextField
							autoFocus
							required
							label={t('title')}
							value={title}
							inputProps={{ maxLength: 250 }}
							onChange={(e) => setTitle(e.target.value)}
						/>
						<TextField
							required
							label={t('slug')}
							value={slug}
							inputProps={{ maxLength: 140, pattern: '[a-z0-9]+(?:-[a-z0-9]+)*' }}
							onChange={(e) => setCustomSlug(e.target.value)}
						/>
						{!fixedKind && (
							<TextField
								select
								label={t('examType')}
								value={kind}
								onChange={(e) => setKind(e.target.value as ExamKind)}
							>
								{Object.values(ExamKind).map((value) => (
									<MenuItem key={value} value={value}>
										{value}
									</MenuItem>
								))}
							</TextField>
						)}
						<TextField
							select
							label={t('examLanguage')}
							value={languageCode}
							onChange={(e) => setLanguageCode(e.target.value)}
						>
							{languages.map((language) => (
								<MenuItem key={language.code} value={language.code}>
									{language.name}
								</MenuItem>
							))}
						</TextField>
						<TextField
							required
							type="number"
							label={t('secondsLabel')}
							value={duration}
							inputProps={{ min: 1, max: 86400 }}
							onChange={(e) => setDuration(e.target.value)}
						/>
					</Stack>
				</DialogContent>
				<DialogActions>
					<Button onClick={onClose} disabled={loading}>
						{t('cancel')}
					</Button>
					<Button type="submit" variant="contained" disabled={loading || !title.trim()}>
						{t(section ? 'createAndEdit' : 'save')}
					</Button>
				</DialogActions>
			</form>
		</Dialog>
	);
}
