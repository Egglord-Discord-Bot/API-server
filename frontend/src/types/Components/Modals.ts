import { FullAuditLogListener } from '../accessors';
import { Endpoint } from '../generated/browser';

export type ModalType =
  | 'admin.editEndpoint'
  | 'user.resetAPIKey'
  | 'admin.addLogListener'
  | 'admin.editLogListener'
  | null;

export type ModalPropsMap = {
  'admin.editEndpoint': Omit<AdminEndpointModalProps, 'onClose'>
  'admin.addLogListener': {};
  'admin.editLogListener': Omit<AdminEditListenerModalProps, 'onClose'>;
  'user.resetAPIKey': { }
}

export type ModalState = | { type: null }
  | {
      [K in keyof ModalPropsMap]: {
        type: K;
        props: ModalPropsMap[K];
      };
    }[keyof ModalPropsMap];

export interface ModalContextType {
  modal: ModalState;
  openModal: <K extends keyof ModalPropsMap>(
    type: K,
    props: ModalPropsMap[K]
  ) => void;
  closeModal: () => void;
}

export interface ModalRendererProps {
  modal: {
    [K in keyof ModalPropsMap]: {
      type: K;
      props: ModalPropsMap[K];
    };
  }[keyof ModalPropsMap];
  closeModal: () => void;
}

export interface BaseModalProps {
  onClose: () => void;
}

export interface AdminEndpointModalProps extends BaseModalProps {
  endpoint: Endpoint
  refetch: () => void
}

export interface AdminEditListenerModalProps extends BaseModalProps {
  listener: FullAuditLogListener;
  refetch: () => void;
}