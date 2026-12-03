import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, Checkbox, Chip, FormControlLabel, MenuItem, Select, Stack } from '@mui/material';
import { GET_ADMIN_MENUS } from '../../../apollo/admin/query';
import { DELETE_MENU, SAVE_MENU } from '../../../apollo/admin/mutation';
import type { Menu } from '../../types/catalog/menu';
import { extractGraphqlError } from '../../utils';
import { sweetConfirmAlert, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

const AdminMenusManager = () => {
	const { t } = useTranslation('common');
	const [name, setName] = useState('');
	const [slug, setSlug] = useState('');
	const [parentId, setParentId] = useState<string>('');
	const [sortOrder, setSortOrder] = useState(0);
	const [published, setPublished] = useState(true);

	const { data, refetch } = useQuery<{ getAdminMenus: Menu[] }>(GET_ADMIN_MENUS, {
		fetchPolicy: 'cache-and-network',
	});

	const [saveMenu] = useMutation(SAVE_MENU);
	const [deleteMenu] = useMutation(DELETE_MENU);

	const menus = data?.getAdminMenus ?? [];

	const saveHandler = async () => {
		try {
			await saveMenu({
				variables: {
					input: {
						name: name.trim(),
						slug: slug.trim().toLowerCase(),
						parentId: parentId || null,
						sortOrder: Number(sortOrder) || 0,
						published,
					},
				},
			});
			setName('');
			setSlug('');
			await refetch();
			await sweetTopSmallSuccessAlert(t('success'));
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	const removeHandler = async (menu: Menu) => {
		const ok = await sweetConfirmAlert(t('removeConfirm'));
		if (!ok) return;
		try {
			await deleteMenu({ variables: { id: menu.id } });
			await refetch();
		} catch (err: any) {
			await sweetMixinErrorAlert(extractGraphqlError(err, t('error')));
		}
	};

	return (
		<Stack spacing={2.5}>
			<Box component={'div'} className={'admin-panel'}>
				<h2 style={{ fontSize: 22, fontWeight: 800 }}>{t('newMenu')}</h2>
				<Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
					<input
						type="text"
						placeholder={t('title')}
						value={name}
						onChange={(e) => setName(e.target.value)}
						style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
					/>
					<input
						type="text"
						placeholder={t('slug')}
						value={slug}
						onChange={(e) => setSlug(e.target.value)}
						style={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
					/>
					<Select size="small" value={parentId} onChange={(e) => setParentId(e.target.value)} displayEmpty sx={{ minWidth: 160 }}>
						<MenuItem value="">{t('root')}</MenuItem>
						{menus.map((m) => (
							<MenuItem key={m.id} value={m.id}>
								{m.name}
							</MenuItem>
						))}
					</Select>
					<input
						type="number"
						value={sortOrder}
						onChange={(e) => setSortOrder(Number(e.target.value))}
						style={{ width: 80, padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1' }}
					/>
					<FormControlLabel control={<Checkbox checked={published} onChange={(e) => setPublished(e.target.checked)} />} label={t('visible')} />
					<button type="button" className={'glass-btn-primary'} style={{ height: 40 }} onClick={() => void saveHandler()}>
						{t('save')}
					</button>
				</Stack>
			</Box>

			<Box component={'div'} className={'admin-panel'}>
				<h2 style={{ fontSize: 20, fontWeight: 800 }}>{t('menus')}</h2>
				<Stack spacing={1.2}>
					{menus.map((m) => (
						<div key={m.id} className={'admin-row-card'}>
							<div>
								<strong>{m.name}</strong>
								<span style={{ fontSize: 13, color: '#51645B', marginLeft: 8 }}>/{m.slug}</span>
							</div>
							<Stack direction="row" spacing={1} alignItems="center">
								{m.systemKey && <Chip size="small" label={t('system')} />}
								<Chip size="small" label={m.published ? t('visible') : t('hidden')} color={m.published ? 'success' : 'default'} />
								{!m.systemKey && (
									<button type="button" className={'glass-btn-soft'} style={{ height: 34, color: '#ad282c' }} onClick={() => void removeHandler(m)}>
										{t('delete')}
									</button>
								)}
							</Stack>
						</div>
					))}
				</Stack>
			</Box>
		</Stack>
	);
};

export default AdminMenusManager;
