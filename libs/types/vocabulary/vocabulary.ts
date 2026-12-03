import { SectionKind } from '../../enums/exam.enum';

export interface VocabularyOrigin {
	attemptId: string;
	questionId: string;
	examId: string;
	examSlug: string;
	examTitle: string;
	section: SectionKind;
	createdAt: string;
}

export interface VocabularyWord {
	id: string;
	languageCode: string;
	term: string;
	translation: string | null;
	note: string | null;
	createdAt: string;
	sources: VocabularyOrigin[];
}

export interface VocabularyUnitWord {
	id: string;
	term: string;
	translation: string;
}

export interface VocabularyUnit {
	collectionSlug: string;
	collectionPath: string[];
	languageCode: string;
	words: VocabularyUnitWord[];
}
