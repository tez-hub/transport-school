import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from './config';

const SOCKET_URL = API_BASE_URL;

class SocketService {
    private socket: Socket | null = null;

    connect() {
        if (!this.socket) {
            this.socket = io(SOCKET_URL);

            this.socket.on('connect', () => {
                console.log('Connected to socket server');
            });

            this.socket.on('disconnect', () => {
                console.log('Disconnected from socket server');
            });
        }
        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    joinBusRoom(busId: string) {
        this.socket?.emit('joinBusRoom', busId);
    }

    joinParentRoom(parentId: string) {
        this.socket?.emit('joinParentRoom', parentId);
    }

    emitLocationUpdate(busId: string, location: { lat: number, lng: number }) {
        if (this.socket) {
            this.socket.emit('updateLocation', { busId, location });
        }
    }

    emitBusAlert(busId: string, status: string, alertMessage: string) {
        if (this.socket) {
            this.socket.emit('busAlert', { busId, status, alertMessage });
        }
    }

    onLocationUpdate(callback: (data: any) => void) {
        this.socket?.on('locationUpdate', callback);
    }

    onBusApproaching(callback: (data: any) => void) {
        this.socket?.on('busApproaching', callback);
    }

    onBusAlert(callback: (data: any) => void) {
        this.socket?.on('busAlert', callback);
    }

    offLocationUpdate() {
        this.socket?.off('locationUpdate');
    }

    offBusAlert() {
        this.socket?.off('busAlert');
    }
}

export const socketService = new SocketService();
