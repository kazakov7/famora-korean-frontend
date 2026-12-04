import { ExamKind } from '../enums/exam.enum';
import type { Menu } from '../types/catalog/menu';

export function menuPath(byId: ReadonlyMap<string, Menu>, menu: Menu | undefined): Menu[] {
	const path: Menu[] = [];
	const visited = new Set<string>();
	while (menu) {
		if (visited.has(menu.id)) return [];
		visited.add(menu.id);
		path.push(menu);
		if (!menu.parentId) return path.reverse();
		menu = byId.get(menu.parentId);
	}
	return [];
}

export function suggestSlug(title: string, maximumLength: number): string {
	return title
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f'’‘ʻ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-/, '')
		.slice(0, maximumLength)
		.replace(/-$/, '');
}

export function catalogExamKind(root?: Menu): ExamKind | undefined {
	if (root?.systemKey === 'TOPIK') return ExamKind.OFFICIAL;
	if (root?.systemKey === 'MOCK_EXAM') return ExamKind.MOCK;
}
