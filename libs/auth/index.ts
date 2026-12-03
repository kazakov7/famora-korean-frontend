import { initializeApollo, isUnauthenticatedError } from '../../apollo/client';
import { apiUnavailableVar, authCheckingVar, userVar } from '../../apollo/store';
import { GET_ME } from '../../apollo/user/query';
import { LOGIN, LOGOUT, SIGNUP } from '../../apollo/user/mutation';
import { extractGraphqlError } from '../utils';
import type { Member } from '../types/member/member';

let inflightHydration: Promise<Member | null> | null = null;

export const hydrateSession = (force = false): Promise<Member | null> => {
	if (inflightHydration && !force) return inflightHydration;
	const apolloClient = initializeApollo();
	authCheckingVar(true);
	const run = apolloClient
		.query<{ getMe: Member }>({
			query: GET_ME,
			fetchPolicy: 'network-only',
		})
		.then((result) => {
			const member = result?.data?.getMe ?? null;
			userVar(member);
			apiUnavailableVar(false);
			return member;
		})
		.catch((err: any) => {
			userVar(null);
			if (!isUnauthenticatedError(err)) {
				apiUnavailableVar(true);
			}
			return null;
		})
		.finally(() => {
			authCheckingVar(false);
			inflightHydration = null;
		});
	inflightHydration = run;
	return run;
};

export const logIn = async (nickname: string, password: string): Promise<Member | null> => {
	const apolloClient = initializeApollo();
	try {
		await apolloClient.mutate({
			mutation: LOGIN,
			variables: { input: { nickname: nickname.trim(), password } },
			fetchPolicy: 'no-cache',
		});
		return await hydrateSession(true);
	} catch (err: any) {
		throw new Error(extractGraphqlError(err, 'Invalid nickname or password'));
	}
};

export const signUp = async (nickname: string, fullName: string, password: string): Promise<Member | null> => {
	const apolloClient = initializeApollo();
	try {
		await apolloClient.mutate({
			mutation: SIGNUP,
			variables: { input: { nickname: nickname.trim(), fullName: fullName.trim(), password } },
			fetchPolicy: 'no-cache',
		});
		return await hydrateSession(true);
	} catch (err: any) {
		throw new Error(extractGraphqlError(err, 'Could not create account'));
	}
};

export const logOut = async (): Promise<void> => {
	const apolloClient = initializeApollo();
	try {
		await apolloClient.mutate({
			mutation: LOGOUT,
			fetchPolicy: 'no-cache',
		});
	} catch {
		// Clear local reactive session even if backend session already expired
	} finally {
		userVar(null);
		await apolloClient.clearStore().catch(() => {});
	}
};

export const oauthStartUrl = (provider: 'google' | 'telegram', returnTo = '/', link = false): string => {
	const params = new URLSearchParams({ returnTo });
	if (link) params.set('link', 'true');
	return `/auth/${provider}/start?${params.toString()}`;
};
