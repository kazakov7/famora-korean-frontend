export interface T {
	[key: string]: any;
}

export interface PageInput {
	offset: number;
	limit: number;
}

export interface Page<Item> {
	total: number;
	list: Item[];
}
