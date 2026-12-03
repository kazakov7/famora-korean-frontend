import { ExamKind, SectionKind } from './enums/exam.enum';

export const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const Messages = {
	error1: 'Something went wrong!',
	error2: 'Please login first!',
	error3: 'Please fulfill all inputs!',
	error4: 'Message is empty!',
	error5: 'Only images with jpeg, jpg, png, webp, avif format allowed!',
};

export const sectionKeys: Record<SectionKind, string> = {
	[SectionKind.LISTENING]: 'listening',
	[SectionKind.READING]: 'reading',
	[SectionKind.WRITING]: 'writing',
	[SectionKind.VOCABULARY]: 'vocabularyQuiz',
};

export const examKindKeys: Record<ExamKind, string> = {
	[ExamKind.OFFICIAL]: 'official',
	[ExamKind.MOCK]: 'mock',
	[ExamKind.VOCABULARY]: 'vocabularyQuiz',
};

export const PAGE_LIMIT = 12;
