import Swal from 'sweetalert2';
import { Messages } from './config';

export const sweetConfirmAlert = (msg: string): Promise<boolean> => {
	return new Promise((resolve) => {
		Swal.fire({
			text: msg,
			icon: 'question',
			showCancelButton: true,
			confirmButtonColor: '#155B42',
			cancelButtonColor: '#94A3B8',
			confirmButtonText: 'OK',
			cancelButtonText: 'Cancel',
			background: 'rgba(255, 255, 255, 0.92)',
		}).then((result) => {
			resolve(Boolean(result.isConfirmed));
		});
	});
};

export const sweetErrorAlert = async (msg: string, duration: number = 3000) => {
	await Swal.fire({
		icon: 'error',
		title: msg,
		showConfirmButton: false,
		timer: duration,
		background: 'rgba(255, 255, 255, 0.94)',
	});
};

export const sweetMixinErrorAlert = async (msg: string, duration: number = 3000) => {
	await Swal.fire({
		icon: 'error',
		title: msg,
		showConfirmButton: false,
		timer: duration,
		background: 'rgba(255, 255, 255, 0.94)',
	});
};

export const sweetMixinSuccessAlert = async (msg: string, duration: number = 2000) => {
	await Swal.fire({
		icon: 'success',
		title: msg,
		showConfirmButton: false,
		timer: duration,
		background: 'rgba(255, 255, 255, 0.94)',
	});
};

export const sweetBasicAlert = async (text: string) => {
	await Swal.fire({
		text,
		confirmButtonColor: '#155B42',
		background: 'rgba(255, 255, 255, 0.94)',
	});
};

export const sweetErrorHandling = async (err: any) => {
	const errorMessage = err?.message ?? Messages.error1;
	await Swal.fire({
		icon: 'error',
		text: errorMessage,
		showConfirmButton: false,
		timer: 3000,
		background: 'rgba(255, 255, 255, 0.94)',
	});
};

export const sweetTopSmallSuccessAlert = async (
	msg: string,
	duration: number = 2000,
	enableForward: boolean = false,
) => {
	const Toast = Swal.mixin({
		toast: true,
		position: 'top-end',
		showConfirmButton: false,
		timer: duration,
		timerProgressBar: true,
	});

	await Toast.fire({
		icon: 'success',
		title: msg,
	});
	if (enableForward && typeof window !== 'undefined') {
		window.location.reload();
	}
};
