import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Pagination, Skeleton, Stack } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import { GET_VOCABULARY } from '../../../apollo/user/query';
import { UPDATE_VOCABULARY_WORD } from '../../../apollo/user/mutation';
import type { Page } from '../../types/common';
import type { VocabularyWord } from '../../types/vocabulary/vocabulary';
import { extractGraphqlError } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

const MyVocabulary = () => {
	const { t } = useTranslation('common');
	const [page, setPage] = useState(1);
	const [editing, setEditing] = useState<VocabularyWord | null>(null);
	const [translation, setTranslation] = useState('');
	const [note, setNote] = useState('');

	const { data, loading, refetch } = useQuery<{ getVocabulary: Page<VocabularyWord> }>(GET_VOCABULARY, {
		variables: { page: { offset: (page - 1) * 16, limit: 16 } },
		fetchPolicy: 'cache-and-network',
	});

	const [updateVocabularyWord] = useMutation(UPDATE_VOCABULARY_WORD);

	const words = data?.getVocabulary?.list ?? [];
	const totalPages = Math.max(1, Math.ceil((data?.getVocabulary?.total ?? 0) / 16));

	const speakWord = (term: string) => {
		if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
		window.speechSynthesis.cancel();
		const utter = new SpeechSynthesisUtterance(term);
		utter.lang = 'ko-KR';
		window.speechSynthesis.speak(utter);
	};

	const openEdit = (word: VocabularyWord) => {
		setEditing(word);
		setTranslation(word.translation ?? '');
		setNote(word.note ?? '');
	};

	const saveEdit = async () => {
		if (!editing) return;
		try {
			await updateVocabularyWord({
				variables: {
					input: {
						id: editing.id,
						translation: translation.trim() || null,
						note: note.trim() || null,
					},
				},
			});
			setEditing(null);
			await refetch();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	return (
		<Box component={'div'} className={'main-config'}>
			<div className={'config-header'}>
				<h2>{t('words')}</h2>
			</div>

			{loading && words.length === 0 ? (
				<Skeleton variant="rounded" height={180} />
			) : words.length === 0 ? (
				<p style={{ color: '#51645B' }}>{t('wordsEmpty')}</p>
			) : (
				<div className={'history-list'}>
					{words.map((word) => (
						<div key={word.id} className={'history-card'}>
							<div className={'meta'}>
								<strong lang={word.languageCode}>{word.term}</strong>
								<span>{word.translation || '—'}</span>
								{word.note && <span style={{ fontSize: 12 }}>{word.note}</span>}
							</div>
							<Stack direction="row" spacing={1}>
								<IconButton size="small" onClick={() => speakWord(word.term)}>
									<VolumeUpRoundedIcon sx={{ color: '#155B42' }} />
								</IconButton>
								<IconButton size="small" onClick={() => openEdit(word)}>
									<EditOutlinedIcon sx={{ color: '#155B42' }} />
								</IconButton>
							</Stack>
						</div>
					))}
				</div>
			)}

			{totalPages > 1 && (
				<Stack alignItems="center" mt={1}>
					<Pagination count={totalPages} page={page} onChange={(_, val) => setPage(val)} color="primary" />
				</Stack>
			)}

			<Dialog open={Boolean(editing)} onClose={() => setEditing(null)} maxWidth="xs" fullWidth>
				<DialogTitle>{editing?.term}</DialogTitle>
				<DialogContent>
					<Stack spacing={1.5} mt={1}>
						<input
							type="text"
							placeholder={t('translation')}
							value={translation}
							onChange={(e) => setTranslation(e.target.value)}
							style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
						/>
						<textarea
							placeholder={t('note')}
							rows={3}
							value={note}
							onChange={(e) => setNote(e.target.value)}
							style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
						/>
					</Stack>
				</DialogContent>
				<DialogActions>
					<button type="button" className={'glass-btn-soft'} onClick={() => setEditing(null)}>
						{t('cancel')}
					</button>
					<button type="button" className={'glass-btn-primary'} onClick={() => void saveEdit()}>
						{t('save')}
					</button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default MyVocabulary;
