import { useCallback } from 'react';
import { useMutation } from '@apollo/client';
import { COMPLETE_MEDIA_UPLOAD, CREATE_MEDIA_UPLOAD } from '../../apollo/user/mutation';
import type { Media, MediaUpload } from '../types/media/media';

export function useMediaUpload() {
	const [createMediaUpload] = useMutation<{ createMediaUpload: MediaUpload }>(CREATE_MEDIA_UPLOAD);
	const [completeMediaUpload] = useMutation<{ completeMediaUpload: Media }>(COMPLETE_MEDIA_UPLOAD);

	return useCallback(
		async (file: File, durationMs?: number): Promise<Media> => {
			const contentType = file.type === 'audio/x-wav' ? 'audio/wav' : file.type;
			const createRes = await createMediaUpload({
				variables: { input: { contentType, sizeBytes: file.size, durationMs } },
			});
			const upload = createRes.data?.createMediaUpload;
			if (!upload) throw new Error('Could not initialize media upload');
			const putResponse = await fetch(upload.uploadUrl, {
				method: 'PUT',
				headers: { 'content-type': upload.contentType },
				body: file,
			});
			if (!putResponse.ok) throw new Error('File upload failed');
			const completeRes = await completeMediaUpload({ variables: { id: upload.id } });
			if (!completeRes.data?.completeMediaUpload) throw new Error('Could not finalize upload');
			return completeRes.data.completeMediaUpload;
		},
		[completeMediaUpload, createMediaUpload],
	);
}
