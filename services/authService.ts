export interface RegisterData {
    firstName: string;
    lastName: string;
    idNo: string;
    phone: string;
    email: string;
    password: string;
    role: string;
}

export interface LoginData {
    identifier?: string;
    email?: string;
    phone?: string;
    password: string;
}

export interface AuthResponse {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    token: string;
    message?: string;
}

import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/api/auth`;

export const authService = {
    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Registration failed');
        }

        return result;
    },

    async login(data: LoginData): Promise<AuthResponse> {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Login failed');
        }

        if (result.token) {
            localStorage.setItem('user', JSON.stringify(result));
        }

        return result;
    },

    async forgotPassword(identifier: string): Promise<{ message: string }> {
        const response = await fetch(`${API_URL}/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ identifier }),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Failed to send reset link');
        }

        return result;
    },

    async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
        const response = await fetch(`${API_URL}/reset-password/${token}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ newPassword }),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Failed to reset password');
        }

        return result;
    },

    logout() {
        localStorage.removeItem('user');
    },

    getCurrentUser(): AuthResponse | null {
        const userStr = localStorage.getItem('user');
        if (userStr) return JSON.parse(userStr);
        return null;
    }
};
