import { makeVar } from '@apollo/client';
import type { Member } from '../libs/types/member/member';

export const userVar = makeVar<Member | null>(null);
export const authCheckingVar = makeVar<boolean>(true);
export const apiUnavailableVar = makeVar<boolean>(false);
export const themeVar = makeVar<'light' | 'dark'>('light');
