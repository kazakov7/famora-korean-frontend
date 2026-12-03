import { ExamKind, QuestionKind, SectionKind } from '../../enums/exam.enum';

export interface ExamFilterInput {
	menuSlug?: string;
	languageCode?: string;
	kind?: ExamKind;
	search?: string;
}

export interface ExamDraftInput {
	title: string;
	description?: string | null;
	durationSeconds: number;
	coverId?: string | null;
}

export interface CreateExamInput extends ExamDraftInput {
	slug: string;
	kind: ExamKind;
	languageCode: string;
	familyId?: string | null;
}

export interface VariantInput {
	label: string;
	sortOrder: number;
}

export interface SectionInput {
	kind: SectionKind;
	title?: string | null;
	instructions?: string | null;
	sortOrder: number;
	durationSeconds: number;
	audioMaxPlays?: number | null;
}

export interface QuestionGroupInput {
	passage?: string | null;
	imageId?: string | null;
	audioId?: string | null;
	audioStartMs?: number | null;
	audioEndMs?: number | null;
	audioMaxPlays?: number | null;
}

export interface ChoiceInput {
	text?: string | null;
	imageId?: string | null;
	correct: boolean;
}

export interface QuestionInput {
	kind: QuestionKind;
	prompt: string;
	groupId?: string | null;
	imageId?: string | null;
	sortOrder: number;
	points: number;
	explanation?: string | null;
	sampleAnswer?: string | null;
	choices: ChoiceInput[];
}
