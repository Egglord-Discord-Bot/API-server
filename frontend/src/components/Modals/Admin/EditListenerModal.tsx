import { Button, LabelledCheckBoxField, LabelledInputField, Modal, SelectField } from '@egglord-discord-bot/components';
import { AuditListenerFormError, AuditListenerFormData } from '@/types/forms';
import { AuditLogEventName, ListenerType } from '@/types/generated/browser';
import { AdminEditListenerModalProps } from '@/types/Components/Modals';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons';
import { createListenerSchema } from '@/validators';
import { SubmitEvent, useState } from 'react';
import Select from 'react-select';
import API from '@/services';

export default function AdminEditListenerModal({ listener, refetch, onClose }: AdminEditListenerModalProps) {
	const [errors, setErrors] = useState<AuditListenerFormError[]>([]);
	const [listenerForm, setListenerForm] = useState<AuditListenerFormData>({
		name: listener.name,
		type: `${listener.type}`,
		targetUrl: `${listener.targetUrl}`,
		events: listener.events.map(e => `${e.eventId}`),
		enabled: listener.enabled,
	});

	const onSubmit = async (e: SubmitEvent) => {
		e.preventDefault();

		// Validate input
		const result = createListenerSchema.safeParse(listenerForm);
		if (!result.success) {
			const tempErrors: AuditListenerFormError[] = result.error.issues.map(issue => ({
				type: issue.path[0] as AuditListenerFormError['type'],
				message: issue.message,
			}));

			return setErrors(tempErrors);
		}

		try {
			await API.ADMIN.LOGS.updateLogListener(listener.id, listenerForm);
			refetch();
		} catch (err) {
			console.log(err);
		}
	};

	return (
		<Modal onClose={onClose} title={`Edit Listener: ${listener.name}`}>
			<form onSubmit={onSubmit}>
  			<Modal.Body>
					<LabelledInputField value={listenerForm.name} title='Name' name="Name" errorMsg={errors.find(e => e.type == 'name')?.message} onChange={(e) => setListenerForm((d) => ({ ...d, name: e.target.value }))} />
					<div className='mb-3'>
						<SelectField title="Type" name="ListenerType" options={[{ value: 'WEBHOOK', label: 'Webhook' }, { value: 'NOTIFICATION', label: 'Notification' }]} onChange={(e) => setListenerForm((d) => ({ ...d, type: e.target.value as ListenerType }))} />
					</div>
					<LabelledInputField value={`${listenerForm.targetUrl}`} title='Target URL' name="TargetURL" errorMsg={errors.find(e => e.type == 'targetUrl')?.message} onChange={(e) => setListenerForm((d) => ({ ...d, targetUrl: e.target.value }))} autocomplete='off' />
					<div className='mb-3'>
						<label className="block text-sm font-medium text-gray-700">Events:</label>
						<Select isMulti defaultValue={listener.events.map(d => ({ value: `${d.eventId}`, label: `${d.eventId}` }))} options={Object.keys(AuditLogEventName).map((v) => ({ value: v, label: v }))} onChange={(inputValue) => setListenerForm((d) => ({ ...d, events: inputValue.map((v) => v.value) }))} />
					</div>
					<div className='mb-3'>
						<LabelledCheckBoxField title="Enabled" checked={listenerForm.enabled} onChange={(e) => setListenerForm((d) => ({ ...d, enabled: e.target.checked }))} name="Enabled" />
					</div>
				</Modal.Body>
				<Modal.Footer>
					<Button variant='danger' onClick={onClose}>
						Cancel
					</Button>
					<Button variant='success' type="submit">
						<FontAwesomeIcon icon={faFloppyDisk} />
						Save
					</Button>
				</Modal.Footer>
			</form>
		</Modal>
	);
}
