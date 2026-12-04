import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import {
	Alert,
	Button,
	Checkbox,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControlLabel,
	MenuItem,
	Stack,
	TextField,
} from '@mui/material';
import { GET_NAVIGATION } from '../../../apollo/user/query';
import { SAVE_MENU } from '../../../apollo/admin/mutation';
import { catalogExamKind, menuPath, suggestSlug } from '../../catalog/menu-path';
import type { Menu } from '../../types/catalog/menu';
import { extractGraphqlError } from '../../utils';

interface SectionDialogProps {
	menu?: Menu;
	parent?: Menu;
	menus: Menu[];
	onClose: () => void;
	onSaved: (menu: Menu) => void;
}

export default function AdminSectionDialog({ menu, parent, menus, onClose, onSaved }: SectionDialogProps) {
	const { t } = useTranslation('common');
	const [name, setName] = useState(menu?.name ?? '');
	const [customSlug, setCustomSlug] = useState(menu?.slug);
	const [parentId, setParentId] = useState(menu?.parentId ?? parent?.id ?? '');
	const [order, setOrder] = useState(
		String(
			menu?.sortOrder ??
				Math.max(-1, ...menus.filter((item) => item.parentId === (parent?.id ?? null)).map((item) => item.sortOrder)) +
					1,
		),
	);
	const [published, setPublished] = useState(menu?.published ?? false);
	const [error, setError] = useState('');
	const [saveMenu, { loading }] = useMutation<{ saveMenu: Menu }>(SAVE_MENU, { refetchQueries: [GET_NAVIGATION] });
	const byId = new Map(menus.map((item) => [item.id, item]));
	const sourceRoot = menuPath(byId, menu)[0];
	const scoped = Boolean(catalogExamKind(sourceRoot));
	const candidates = menus
		.map((item) => ({ item, path: menuPath(byId, item) }))
		.filter(({ path }) => {
			const candidateScoped = Boolean(catalogExamKind(path[0]));
			return (
				!path.some((item) => item.id === menu?.id) &&
				(!menu || (scoped ? path[0]?.id === sourceRoot?.id : !candidateScoped))
			);
		});
	const slug = customSlug ?? suggestSlug(name, 100);

	return (
		<Dialog open fullWidth maxWidth="sm" onClose={loading ? undefined : onClose}>
			<DialogTitle>{t(menu ? 'edit' : parent ? 'newSubsection' : 'newMenu')}</DialogTitle>
			<form
				onSubmit={async (event) => {
					event.preventDefault();
					if (loading) return;
					setError('');
					try {
						const { data } = await saveMenu({
							variables: {
								input: {
									id: menu?.id,
									parentId: parentId || null,
									name: name.trim(),
									slug: slug.trim().toLowerCase(),
									sortOrder: Number(order),
									published,
								},
							},
						});
						if (data?.saveMenu) onSaved(data.saveMenu);
					} catch (err) {
						setError(extractGraphqlError(err, t('error')));
					}
				}}
			>
				<DialogContent>
					<Stack spacing={2} pt={1}>
						{error && <Alert severity="error">{error}</Alert>}
						<TextField
							autoFocus
							required
							label={t('title')}
							value={name}
							inputProps={{ maxLength: 150 }}
							onChange={(e) => setName(e.target.value)}
						/>
						<TextField
							required
							label={t('slug')}
							value={slug}
							inputProps={{ maxLength: 100, pattern: '[a-z0-9]+(?:-[a-z0-9]+)*' }}
							onChange={(e) => setCustomSlug(e.target.value)}
						/>
						{menu ? (
							<TextField
								select
								label={t('parentSection')}
								value={parentId}
								onChange={(e) => setParentId(e.target.value)}
							>
								{!scoped && <MenuItem value="">{t('root')}</MenuItem>}
								{candidates.map(({ item, path }) => (
									<MenuItem key={item.id} value={item.id}>
										{path.map((part) => part.name).join(' / ')}
									</MenuItem>
								))}
							</TextField>
						) : (
							parent && (
								<div>
									{menuPath(byId, parent)
										.map((part) => part.name)
										.join(' / ')}
								</div>
							)
						)}
						<TextField
							required
							type="number"
							label={t('sectionOrder')}
							value={order}
							inputProps={{ min: 0 }}
							onChange={(e) => setOrder(e.target.value)}
						/>
						<FormControlLabel
							control={<Checkbox checked={published} onChange={(e) => setPublished(e.target.checked)} />}
							label={t('visible')}
						/>
					</Stack>
				</DialogContent>
				<DialogActions>
					<Button onClick={onClose} disabled={loading}>
						{t('cancel')}
					</Button>
					<Button type="submit" variant="contained" disabled={loading || !name.trim()}>
						{t('save')}
					</Button>
				</DialogActions>
			</form>
		</Dialog>
	);
}
