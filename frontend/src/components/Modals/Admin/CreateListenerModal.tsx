import { Button, LabelledInputField, Modal, SelectField } from '@egglord-discord-bot/components';
import type { AuditListenerFormData, AuditListenerFormError } from '@/types/forms';
import { AuditLogEventName, ListenerType } from '@/types/generated/browser';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons';
import type { BaseModalProps } from '@/types/Components/Modals';
import { createListenerSchema } from '@/validators';
import { SubmitEvent, useState } from 'react';
import Select from 'react-select';
import API from '@/services';

export default function AdminCreateListenerModal({ onClose } : BaseModalProps) {
	const typeOptions = [{ value: 'WEBHOOK', label: 'Webhook' }, { value: 'NOTIFICATION', label: 'Notification' }];
	const [errors, setErrors] = useState<AuditListenerFormError[]>([]);
	const [newListener, setNewListener] = useState<AuditListenerFormData>({ name: '', type: 'WEBHOOK', targetUrl: '', events: [], enabled: true });

	const onSubmit = async (e: SubmitEvent) => {
		e.preventDefault();

		// Validate input
		const result = createListenerSchema.safeParse(newListener);
		if (!result.success) {
			const tempErrors: AuditListenerFormError[] = result.error.issues.map(issue => ({
				type: issue.path[0] as AuditListenerFormError['type'],
				message: issue.message,
			}));

			return setErrors(tempErrors);
		}

		try {
			await API.ADMIN.LOGS.createLogListener(newListener);
		} catch (err) {
			console.error(err);
		}
	};

	return (
		<Modal onClose={onClose} title="Add New Audit Log Listener" size='xl'>
			<form onSubmit={onSubmit}>
				<Modal.Body>
					<LabelledInputField title='Name' name="Name" onChange={(e) => setNewListener((d) => ({ ...d, name: e.target.value }))} autocomplete='off' errorMsg={errors.find(e => e.type == 'name')?.message} />
					<SelectField title="Type" name="ListenerType" options={typeOptions} onChange={(e) => setNewListener((d) => ({ ...d, type: e.target.value as ListenerType }))} />
					{newListener.type == 'WEBHOOK' &&
						<LabelledInputField title='Target URL (Optional)' name="TargetURL" onChange={(e) => setNewListener((d) => ({ ...d, targetUrl: e.target.value }))} autocomplete='off' errorMsg={errors.find(e => e.type == 'targetUrl')?.message} />
					}
					<div className='mb-3'>
						<label className="block text-sm font-medium text-gray-700">Events:</label>
						<Select isMulti options={Object.keys(AuditLogEventName).map((v) => ({ value: v, label: v }))} onChange={(inputValue) => setNewListener((d) => ({ ...d, events: inputValue.map((v) => v.value) }))} />
					</div>
				</Modal.Body>
				<Modal.Footer>
					<Button variant='danger' onClick={onClose}>
						Cancel
					</Button>
					<Button variant='success' type="submit">
						<FontAwesomeIcon icon={faFloppyDisk} />
						Create
					</Button>
				</Modal.Footer>
			</form>
		</Modal>
	);
}
