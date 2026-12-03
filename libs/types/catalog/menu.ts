export interface Menu {
	id: string;
	parentId: string | null;
	slug: string;
	systemKey: string | null;
	name: string;
	sortOrder: number;
	published: boolean;
}

export interface ExamLanguage {
	code: string;
	name: string;
	active: boolean;
}

export interface ExamFamily {
	id: string;
	languageCode: string;
	key: string;
	name: string;
}

export interface MenuInput {
	id?: string;
	parentId?: string | null;
	slug: string;
	name: string;
	sortOrder: number;
	published: boolean;
}

export interface ExamMenuInput {
	examId: string;
	menuId: string;
	sortOrder: number;
}
