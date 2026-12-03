export enum ExamKind {
	OFFICIAL = 'OFFICIAL',
	MOCK = 'MOCK',
	VOCABULARY = 'VOCABULARY',
}

export enum SectionKind {
	LISTENING = 'LISTENING',
	READING = 'READING',
	WRITING = 'WRITING',
	VOCABULARY = 'VOCABULARY',
}

export enum AttemptMode {
	FULL = 'FULL',
	LISTENING = 'LISTENING',
	READING = 'READING',
	WRITING = 'WRITING',
}

export enum QuestionKind {
	CHOICE = 'CHOICE',
	TEXT = 'TEXT',
}

export enum AttemptStatus {
	IN_PROGRESS = 'IN_PROGRESS',
	PAUSED = 'PAUSED',
	COMPLETED = 'COMPLETED',
}

export enum SubmissionReason {
	MANUAL = 'MANUAL',
	TIMEOUT = 'TIMEOUT',
}
