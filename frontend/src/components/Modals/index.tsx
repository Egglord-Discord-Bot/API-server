import type { ModalRendererProps } from '@/types/Components/Modals';
import AdminCreateListenerModal from './Admin/CreateListenerModal';
import AdminEditListenerModal from './Admin/EditListenerModal';
import AdminEndpointModal from './Admin/EditEndpointModal';
import ResetAPIKeyModal from './ResetAPIKeyModal';

export default function ModalRenderer({ modal, closeModal }: ModalRendererProps) {
	switch (modal.type) {
		case 'admin.editEndpoint':
			return <AdminEndpointModal {...modal.props} onClose={closeModal} />;
		case 'user.resetAPIKey':
			return <ResetAPIKeyModal onClose={closeModal} />;
		case 'admin.addLogListener':
			return <AdminCreateListenerModal onClose={closeModal} />;
		case 'admin.editLogListener':
			return <AdminEditListenerModal {...modal.props} onClose={closeModal} />;
		default:
			return null;
	}
}