import type { BaseModalProps } from '@/types/Components/Modals';
import { Modal } from '@egglord-discord-bot/components';
import { useState } from 'react';
import API from '@/services';

export default function ResetAPIKeyModal({ onClose }: BaseModalProps) {
	const [isResetting, setIsResetting] = useState(false);
	const [token, setToken] = useState('');

	async function resetToken() {
		setIsResetting(true);
		try {
			const data = await API.SESSION.regenerateToken();
			setToken(data.newKey);
		} catch (err) {
			console.log(err);
		} finally {
			setIsResetting(false);
		}
	}

	return (
		<Modal title={token ? 'Your new token' : 'Reset token'} onClose={onClose} size='md'>
			<Modal.Body>
				{token ? <>
					<p className="mt-3 text-sm leading-6 text-slate-600">Copy this token now. It will no longer be visible after you close this dialog.</p>
					<input className="mt-4 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-sm text-slate-700" type="text" value={token} aria-label="New API token" readOnly />
				</> :
					<p className="mt-3 text-sm leading-6 text-slate-600">Are you sure you want to reset your token? Existing integrations using this token will stop working.</p>
				}
			</Modal.Body>
			<Modal.Footer>
				{token ?
					<div className="flex justify-end">
						<button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700" type="button" onClick={onClose}>Copy</button>
					</div> :
					<div className="flex justify-end gap-3">
						<button className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50" type="button" onClick={onClose}>
            Cancel
						</button>
						<button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60" type="button" onClick={resetToken} disabled={isResetting}>{isResetting ? 'Resetting...' : 'Reset token'}</button>
					</div>
				}
			</Modal.Footer>
		</Modal>
	);
}