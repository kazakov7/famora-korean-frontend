import { AuthMethod, MemberRole } from '../../enums/member.enum';

export interface Member {
	id: string;
	memberNick: string;
	memberFullName: string;
	memberImage: string | null;
	memberPhone: string | null;
	memberAge: number | null;
	memberAuthType: AuthMethod;
	authMethod: AuthMethod;
	role: MemberRole;
	memberPoints: number;
	recoveryEmail: string | null;
	providers: AuthMethod[];
	hasPassword: boolean;
	showGmailNotice: boolean;
}

export interface RankedMember {
	id: string;
	memberNick: string;
	memberImage: string | null;
	memberPoints: number;
	rank: number;
}
