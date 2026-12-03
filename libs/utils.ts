import numeral from 'numeral';

export const formatterStr = (value: number | undefined): string => {
	return numeral(value ?? 0).format('0,0');
};

export const formatMinutes = (seconds: number): number => {
	return Math.max(1, Math.ceil(seconds / 60));
};

export const formatCountdown = (ms: number): string => {
	const totalSeconds = Math.max(0, Math.floor(ms / 1000));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	const pad = (val: number) => String(val).padStart(2, '0');
	return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
};

export const extractGraphqlError = (err: any, fallback = 'Something went wrong!'): string => {
	if (err?.graphQLErrors?.[0]?.message) return err.graphQLErrors[0].message;
	if (err?.networkError?.result?.errors?.[0]?.message) return err.networkError.result.errors[0].message;
	if (typeof err?.message === 'string' && err.message) return err.message;
	return fallback;
};

export const safeReturnTo = (value: unknown, fallback = '/'): string => {
	if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
		return fallback;
	}
	return value;
};
