export interface UpdateMemberInput {
	nickname?: string;
	fullName?: string;
	phone?: string | null;
	age?: number | null;
	imageId?: string | null;
}

export interface SignupInput {
	nickname: string;
	password: string;
	fullName: string;
}

export interface NicknameLoginInput {
	nickname: string;
	password: string;
}

export interface ChangePasswordInput {
	oldPassword: string;
	password: string;
}

export interface VerifyOtpInput {
	challengeId: string;
	code: string;
}

export interface ResetPasswordInput {
	challengeId: string;
	grant: string;
	password: string;
}
