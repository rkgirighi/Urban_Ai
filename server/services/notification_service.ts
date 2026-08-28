import { InAppNotification, UserRole } from '../../src/types';

class NotificationService {
  private notifications: InAppNotification[] = [];

  constructor() {
    this.seedInitialNotifications();
  }

  private seedInitialNotifications() {
    this.notifications = [
      {
        id: 'NOTIF-001',
        target_role: 'OFFICER',
        target_department_id: 'DEPT-ROAD-CHN',
        title: 'New High Priority Work Order Assigned',
        message: 'Ticket UP-000101 (Pothole on 2nd Avenue, Chennai) assigned. SLA: 72 hours.',
        ticket_id: 'UP-000101',
        report_id: 'REP-TN-1001',
        type: 'NEW_REPORT',
        created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        read: true,
        severity: 'WARNING',
      },
      {
        id: 'NOTIF-002',
        target_role: 'ADMIN',
        title: 'Civic SLA Monitoring Active',
        message: 'Tamil Nadu UrbanPulse AI Engine monitoring 8 active civic tickets across 6 municipal zones.',
        ticket_id: 'UP-000101',
        report_id: 'REP-TN-1001',
        type: 'STATUS_UPDATE',
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        read: false,
        severity: 'INFO',
      },
    ];
  }

  public notify(params: {
    user_id?: string;
    target_role?: UserRole | 'ALL';
    target_department_id?: string;
    title: string;
    message: string;
    ticket_id: string;
    report_id: string;
    type: InAppNotification['type'];
    severity?: 'INFO' | 'WARNING' | 'CRITICAL';
  }): InAppNotification {
    const notif: InAppNotification = {
      id: `NOTIF-${String(this.notifications.length + 1).padStart(4, '0')}`,
      user_id: params.user_id,
      target_role: params.target_role || 'ALL',
      target_department_id: params.target_department_id,
      title: params.title,
      message: params.message,
      ticket_id: params.ticket_id,
      report_id: params.report_id,
      type: params.type,
      created_at: new Date().toISOString(),
      read: false,
      severity: params.severity || 'INFO',
    };

    this.notifications.unshift(notif);
    return notif;
  }

  public getNotifications(filter?: {
    user_id?: string;
    role?: UserRole | string;
    department_id?: string;
  }): InAppNotification[] {
    if (!filter) return [...this.notifications];
    
    return this.notifications.filter((n) => {
      // If notification is explicitly for this specific user
      if (n.user_id && filter.user_id && n.user_id === filter.user_id) return true;
      // If notification is for all users
      if (n.target_role === 'ALL') return true;
      // If notification is for this role
      if (filter.role && n.target_role === filter.role) {
        if (!n.target_department_id) return true;
        if (filter.department_id && n.target_department_id === filter.department_id) return true;
        // Admins can see all notifications for all departments
        if (filter.role === 'ADMIN') return true;
      }
      // If user is Admin, allow viewing all notifications
      if (filter.role === 'ADMIN') return true;
      
      return false;
    });
  }

  public getForUser(user: { id: string; role: UserRole; department_id?: string }): InAppNotification[] {
    return this.getNotifications({
      user_id: user.id,
      role: user.role,
      department_id: user.department_id,
    });
  }

  public markAsRead(id: string): boolean {
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
      return true;
    }
    return false;
  }

  public markAllAsRead(
    userOrId?: string | { id?: string; role?: UserRole; department_id?: string }
  ) {
    if (!userOrId) {
      this.notifications.forEach((n) => {
        n.read = true;
      });
      return;
    }

    if (typeof userOrId === 'string') {
      const userId = userOrId;
      this.notifications.forEach((n) => {
        if (!n.user_id || n.user_id === userId || n.target_role === 'ALL') {
          n.read = true;
        }
      });
      return;
    }

    const user = userOrId;
    this.notifications.forEach((n) => {
      if (
        (user.id && n.user_id === user.id) ||
        n.target_role === 'ALL' ||
        (user.role && n.target_role === user.role)
      ) {
        n.read = true;
      }
    });
  }
}

export const notificationService = new NotificationService();
