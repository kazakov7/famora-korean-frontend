export interface SaveVocabularyInput {
	attemptId: string;
	questionId: string;
	term: string;
}

export interface UpdateVocabularyInput {
	id: string;
	translation?: string | null;
	note?: string | null;
}
