import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import { GET_ADMIN_MEDIA } from '../../../apollo/admin/query';
import { useMediaUpload } from '../../hooks/useMediaUpload';
import type { Page } from '../../types/common';
import type { Media } from '../../types/media/media';
import { extractGraphqlError } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

const AdminMediaManager = () => {
	const { t } = useTranslation('common');
	const uploadMedia = useMediaUpload();
	const [uploading, setUploading] = useState(false);

	const { data, refetch } = useQuery<{ getAdminMedia: Page<Media> }>(GET_ADMIN_MEDIA, {
		variables: { page: { offset: 0, limit: 40 } },
		fetchPolicy: 'cache-and-network',
	});

	const uploadHandler = async (file: File | undefined) => {
		if (!file) return;
		try {
			setUploading(true);
			await uploadMedia(file);
			await refetch();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('uploadError')));
		} finally {
			setUploading(false);
		}
	};

	const list = data?.getAdminMedia?.list ?? [];

	return (
		<Box component={'div'} className={'admin-panel'}>
			<Stack direction="row" justifyContent="space-between" alignItems="center">
				<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('media')}</h2>
				<label style={{ cursor: 'pointer' }}>
					<input
						type="file"
						accept="image/*,audio/*"
						hidden
						disabled={uploading}
						onChange={(e) => void uploadHandler(e.target.files?.[0])}
					/>
					<span className={'glass-btn-primary'} style={{ height: 40 }}>
						{t('upload')}
					</span>
				</label>
			</Stack>

			{list.length === 0 ? (
				<p style={{ color: '#51645B' }}>{t('mediaEmpty')}</p>
			) : (
				<div className={'admin-grid'}>
					{list.map((item) => (
						<div key={item.id} className={'admin-row-card'} style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
							<strong style={{ fontSize: 13 }}>{item.contentType}</strong>
							<span style={{ fontSize: 12, color: '#51645B' }}>{Math.round(item.sizeBytes / 1024)} KB</span>
							{item.url && item.contentType.startsWith('image/') && (
								<img src={item.url} alt="" style={{ width: '100%', maxHeight: 130, objectFit: 'cover', borderRadius: 12 }} />
							)}
						</div>
					))}
				</div>
			)}
		</Box>
	);
};

export default AdminMediaManager;
