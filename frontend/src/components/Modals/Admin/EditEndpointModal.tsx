import { Modal, LabelledInputField, LabelledCheckBoxField, Button, Card, Row, Col } from '@egglord-discord-bot/components';
import type { AdminEndpointModalProps } from '@/types/Components/Modals';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons';
import { SubmitEvent, useState } from 'react';
import API from '@/services';

export default function AdminEndpointModal({ endpoint, refetch, onClose }: AdminEndpointModalProps) {
	const [newEndpoint, setNewEndpoint] = useState(endpoint);
	const [isSaving, setIsSaving] = useState(false);

	const updateField = <K extends keyof typeof newEndpoint>(key: K, value: typeof newEndpoint[K]) => {
		setNewEndpoint(prev => ({ ...prev, [key]: value }));
	};

	async function submitEvent(e: SubmitEvent) {
		e.preventDefault();

		setIsSaving(true);
		try {
			await API.ADMIN.updateEndpoint(newEndpoint);
			await refetch();
			onClose();
		} catch (err) {
			console.log(err);
		} finally {
			setIsSaving(false);
		}
	}

	return (
		<Modal title='Edit endpoint' onClose={onClose} size='lg'>
			<form onSubmit={submitEvent} className='flex h-full flex-col'>
				<Modal.Body className='space-y-5'>
					<div className='flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between'>
						<div>
							<p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500'>Endpoint</p>
							<h3 className='mt-1 text-lg font-semibold text-slate-900'>{endpoint.path}</h3>
						</div>
						<span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${newEndpoint.isBlocked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
							{newEndpoint.isBlocked ? 'Blocked' : 'Active'}
						</span>
					</div>
					<Card>
						<Card.Body>
							<Row>
								<Col lg={6}>
									<div className='space-y-3'>
										<LabelledInputField type='number' title='Cooldown' name='cooldown' value={newEndpoint.cooldown} onChange={e => updateField('cooldown', Number(e.target.value) || 0)} />
										<LabelledInputField type='number' title='Max requests' name='maxRequests' value={newEndpoint.maxRequests} onChange={e => updateField('maxRequests', Number(e.target.value) || 0)} />
										<LabelledInputField type='number' title='Max requests per window' name='maxRequestsPer' value={newEndpoint.maxRequestsPer} onChange={e => updateField('maxRequestsPer', Number(e.target.value) || 0)} />
									</div>
								</Col>
								<Col lg={6}>
									<div className='space-y-3'>
										<LabelledCheckBoxField title='Blocked' name='isBlocked' checked={newEndpoint.isBlocked} onChange={e => updateField('isBlocked', e.target.checked)} />
										<LabelledCheckBoxField title='Premium only' name='isPremiumOnly' checked={newEndpoint.isPremiumOnly} onChange={e => updateField('isPremiumOnly', e.target.checked)}/>
									</div>
								</Col>
							</Row>
						</Card.Body>
					</Card>
				</Modal.Body>
				<Modal.Footer>
					<Button variant='danger' type='button' onClick={onClose}>
						Cancel
					</Button>
					<Button variant='success' type='submit' disabled={isSaving}>
						<FontAwesomeIcon icon={faFloppyDisk} />
						{isSaving ? 'Saving...' : 'Save changes'}
					</Button>
				</Modal.Footer>
			</form>
		</Modal>
	);
}
