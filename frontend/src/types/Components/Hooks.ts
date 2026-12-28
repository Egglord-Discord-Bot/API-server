import type { Socket } from 'socket.io-client';

export interface SidebarContextType {
  showSidebar: boolean;
  setShowSidebar: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  latency: number;
};