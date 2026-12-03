import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, IconButton, Skeleton, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { GET_VOCABULARY_UNIT } from '../../../apollo/user/query';
import { SAVE_VOCABULARY_UNIT_WORD } from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import type { VocabularyUnit } from '../../types/vocabulary/vocabulary';
import { extractGraphqlError } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

interface VocabularyUnitWordsProps {
	slug: string;
}

const VocabularyUnitWords = ({ slug }: VocabularyUnitWordsProps) => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

	const { data, loading } = useQuery<{ getVocabularyUnit: VocabularyUnit }>(GET_VOCABULARY_UNIT, {
		variables: { slug },
		skip: !slug,
		fetchPolicy: 'cache-and-network',
	});

	const [saveUnitWord] = useMutation(SAVE_VOCABULARY_UNIT_WORD);

	const speakWord = (term: string) => {
		if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
		window.speechSynthesis.cancel();
		const utter = new SpeechSynthesisUtterance(term);
		utter.lang = 'ko-KR';
		utter.rate = 0.9;
		window.speechSynthesis.speak(utter);
	};

	const saveHandler = async (id: string) => {
		if (!user) {
			await router.push(`/account/join?referrer=${encodeURIComponent(router.asPath)}`);
			return;
		}
		try {
			await saveUnitWord({ variables: { id } });
			setSavedIds((prev) => ({ ...prev, [id]: true }));
			await sweetTopSmallSuccessAlert(t('addedToVocab'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	if (loading && !data?.getVocabularyUnit) {
		return (
			<Stack className={'vocabulary-page'}>
				<Stack className={'container'}>
					<Skeleton variant="rounded" height={280} sx={{ borderRadius: '26px' }} />
				</Stack>
			</Stack>
		);
	}

	const unit = data?.getVocabularyUnit;
	if (!unit) {
		return (
			<Stack className={'vocabulary-page'}>
				<Stack className={'container'}>
					<Box component={'div'} className={'glass-card'} sx={{ p: 4 }}>
						{t('unavailable')}
					</Box>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'vocabulary-page'}>
			<Stack className={'container'} direction="column">
				<Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
					<Link href={'/vocabulary'}>
						<button type="button" className={'glass-btn-soft'} style={{ height: 40, padding: '0 16px' }}>
							<ArrowBackIcon sx={{ fontSize: 17 }} />
							{t('vocabularyCollection')}
						</button>
					</Link>
					<Link href={`/exam/${encodeURIComponent(slug)}`}>
						<button type="button" className={'glass-btn-primary'} style={{ height: 40 }}>
							{t('vocabularyQuiz')}
						</button>
					</Link>
				</Stack>

				<Box component={'div'} className={'words-grid'}>
					{unit.words.map((word) => (
						<Box key={word.id} component={'article'} className={'word-card'}>
							<div className={'word-main'}>
								<strong lang={unit.languageCode}>{word.term}</strong>
								<span>{word.translation}</span>
							</div>
							<Stack direction="row" spacing={1}>
								<IconButton onClick={() => speakWord(word.term)} size="small" aria-label={t('play')}>
									<VolumeUpRoundedIcon sx={{ color: '#155B42' }} />
								</IconButton>
								<IconButton onClick={() => void saveHandler(word.id)} size="small" aria-label={t('saveWord')}>
									{savedIds[word.id] ? (
										<CheckRoundedIcon sx={{ color: '#155B42' }} />
									) : (
										<BookmarkAddOutlinedIcon sx={{ color: '#155B42' }} />
									)}
								</IconButton>
							</Stack>
						</Box>
					))}
				</Box>
			</Stack>
		</Stack>
	);
};

export default VocabularyUnitWords;
