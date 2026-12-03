import { useMemo } from 'react';
import { ApolloClient, ApolloLink, HttpLink, InMemoryCache, NormalizedCacheObject, Observable, from } from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { apiUnavailableVar } from './store';

let apolloClient: ApolloClient<NormalizedCacheObject> | undefined;
let refreshRequest: Promise<boolean> | null = null;

export function isUnauthenticatedError(error: any): boolean {
	const gqlErrors = error?.graphQLErrors ?? error?.errors ?? [];
	return gqlErrors.some(
		(item: any) =>
			item?.extensions?.code === 'UNAUTHENTICATED' || item?.message === 'Sign in to continue',
	);
}

function refreshSession(): Promise<boolean> {
	refreshRequest ??= fetch('/api/graphql', {
		method: 'POST',
		credentials: 'include',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ query: 'mutation RefreshSession { refreshSession }' }),
	})
		.then(async (response) => {
			if (!response.ok) return false;
			const body = await response.json();
			return body?.data?.refreshSession === true;
		})
		.catch(() => false)
		.finally(() => {
			refreshRequest = null;
		});
	return refreshRequest;
}

function createIsomorphicLink(): ApolloLink {
	const httpLink = new HttpLink({
		uri: typeof window === 'undefined' ? `${process.env.QUIZ_API_URL || 'http://localhost:4000'}/graphql` : '/api/graphql',
		credentials: 'include',
	});

	if (typeof window === 'undefined') {
		return httpLink;
	}

	const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
		if (networkError) {
			apiUnavailableVar(true);
		}
		const unauthenticated = Boolean(
			graphQLErrors?.some(
				(err) => err?.extensions?.code === 'UNAUTHENTICATED' || err?.message === 'Sign in to continue',
			),
		);
		if (!unauthenticated || operation.getContext()?.skipRefresh || operation.operationName === 'RefreshSession') {
			return;
		}
		return new Observable((observer) => {
			let stopped = false;
			let sub: { unsubscribe: () => void } | undefined;
			void refreshSession().then((ok) => {
				if (stopped) return;
				if (!ok) {
					observer.error(graphQLErrors?.[0] ?? new Error('Sign in to continue'));
				} else {
					sub = forward(operation).subscribe({
						next: (result) => observer.next(result),
						error: (err) => observer.error(err),
						complete: () => observer.complete(),
					});
				}
			});
			return () => {
				stopped = true;
				sub?.unsubscribe();
			};
		});
	});

	return from([errorLink, httpLink]);
}

function createApolloClient() {
	return new ApolloClient({
		ssrMode: typeof window === 'undefined',
		link: createIsomorphicLink(),
		cache: new InMemoryCache({
			typePolicies: {
				ExamOverview: { keyFields: ['id'] },
				Member: { keyFields: ['id'] },
				Menu: { keyFields: ['id'] },
				VocabularyWord: { keyFields: ['id'] },
			},
		}),
		defaultOptions: {
			watchQuery: { notifyOnNetworkStatusChange: true },
		},
	});
}

export function initializeApollo(initialState: NormalizedCacheObject | null = null) {
	const _apolloClient = apolloClient ?? createApolloClient();
	if (initialState) {
		_apolloClient.cache.restore(initialState);
	}
	if (typeof window === 'undefined') return _apolloClient;
	if (!apolloClient) apolloClient = _apolloClient;
	return _apolloClient;
}

export function useApollo(initialState: NormalizedCacheObject | null = null) {
	return useMemo(() => initializeApollo(initialState), [initialState]);
}
