export interface Media {
	id: string;
	contentType: string;
	sizeBytes: number;
	durationMs: number | null;
	url: string | null;
}

export interface MediaUpload {
	id: string;
	uploadUrl: string;
	contentType: string;
}
