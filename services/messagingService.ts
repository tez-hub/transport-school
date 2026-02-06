import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/api/communication`;

export interface MessageLog {
  id: string;
  type: 'SMS' | 'PUSH';
  recipient: string;
  content: string;
  timestamp: string;
  status: 'Sent' | 'Failed';
}

const getHeaders = () => {
  const userStr = localStorage.getItem('user');
  const token = userStr ? JSON.parse(userStr).token : '';
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export class MessagingService {
  private logs: MessageLog[] = [];

  async generateMessageDraft(prompt: string) {
    try {
      const response = await fetch(`${API_URL}/ai/generate`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          prompt: `Draft a professional and concise school notice (max 160 characters for SMS) based on: ${prompt}. Return only the draft text.`
        })
      });
      const data = await response.json();
      return data.response || "Could not generate draft.";
    } catch (error) {
      console.error("AI Drafting Error:", error);
      return "Could not generate draft. Please write manually.";
    }
  }

  async sendBulkSMS(group: string, content: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/communication/bulk-sms`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ recipientGroup: group, content })
      });

      if (!response.ok) throw new Error('Failed to send bulk SMS');

      const data = await response.json();

      this.logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        type: 'SMS',
        recipient: group,
        content,
        timestamp: new Date().toLocaleString(),
        status: 'Sent'
      });
      return true;
    } catch (error) {
      console.error('Bulk SMS Error:', error);
      return false;
    }
  }

  async sendPushNotification(title: string, body: string, group: string): Promise<boolean> {
    try {
      // Push alerting is saved as an announcement
      const response = await fetch(`${API_URL}/communication/push-alert`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ title, content: body, recipientGroup: group })
      });

      if (!response.ok) throw new Error('Failed to send push alert');

      this.logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        type: 'PUSH',
        recipient: group,
        content: `${title}: ${body}`,
        timestamp: new Date().toLocaleString(),
        status: 'Sent'
      });

      if ("Notification" in window && group === 'Staff Only') {
        if (Notification.permission === "granted") {
          new Notification(title, { body });
        } else if (Notification.permission !== "denied") {
          Notification.requestPermission().then(permission => {
            if (permission === "granted") {
              new Notification(title, { body });
            }
          });
        }
      }

      return true;
    } catch (error) {
      console.error('Push Alert Error:', error);
      return false;
    }
  }

  async getHistory(): Promise<any[]> {
    try {
      const response = await fetch(`${API_URL}/communication/notifications`, {
        headers: getHeaders()
      });
      if (!response.ok) return [];
      const data = await response.json();

      // Transform to match MessageLog interface
      return data.map((item: any) => ({
        id: item._id,
        type: item.title ? 'PUSH' : 'SMS', // Heuristic: Pushes have titles
        recipient: item.recipientRoles?.length > 0 ? item.recipientRoles.join(', ') : 'Custom Group',
        content: item.content || item.title,
        timestamp: new Date(item.createdAt).toLocaleString(),
        status: 'Sent'
      }));
    } catch (error) {
      console.error('Error fetching history:', error);
      return [];
    }
  }

  async deleteLog(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/communication/notifications/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return response.ok;
    } catch (error) {
      console.error('Error deleting log:', error);
      return false;
    }
  }

  getLogs() {
    return this.logs;
  }
}

export const messagingService = new MessagingService();
