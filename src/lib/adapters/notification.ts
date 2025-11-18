// Notification adapter interface and implementations

export interface NotificationPayload {
  to: string | string[]
  subject?: string
  message: string
  metadata?: Record<string, any>
}

export interface INotificationAdapter {
  sendEmail(payload: NotificationPayload): Promise<void>
  sendSMS(payload: NotificationPayload): Promise<void>
  sendPush(payload: NotificationPayload): Promise<void>
  sendSlack(payload: NotificationPayload): Promise<void>
}

/**
 * No-op notification adapter (default)
 */
export class NoOpNotificationAdapter implements INotificationAdapter {
  async sendEmail(payload: NotificationPayload): Promise<void> {
    console.log('[NoOpNotification] Email would be sent:', payload)
  }

  async sendSMS(payload: NotificationPayload): Promise<void> {
    console.log('[NoOpNotification] SMS would be sent:', payload)
  }

  async sendPush(payload: NotificationPayload): Promise<void> {
    console.log('[NoOpNotification] Push notification would be sent:', payload)
  }

  async sendSlack(payload: NotificationPayload): Promise<void> {
    console.log('[NoOpNotification] Slack message would be sent:', payload)
  }
}

/**
 * Console notification adapter (for development)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async sendEmail(payload: NotificationPayload): Promise<void> {
    console.log('\n📧 EMAIL NOTIFICATION')
    console.log('To:', payload.to)
    console.log('Subject:', payload.subject || '(no subject)')
    console.log('Message:', payload.message)
    console.log('---\n')
  }

  async sendSMS(payload: NotificationPayload): Promise<void> {
    console.log('\n📱 SMS NOTIFICATION')
    console.log('To:', payload.to)
    console.log('Message:', payload.message)
    console.log('---\n')
  }

  async sendPush(payload: NotificationPayload): Promise<void> {
    console.log('\n🔔 PUSH NOTIFICATION')
    console.log('To:', payload.to)
    console.log('Message:', payload.message)
    console.log('---\n')
  }

  async sendSlack(payload: NotificationPayload): Promise<void> {
    console.log('\n💬 SLACK NOTIFICATION')
    console.log('Channel:', payload.to)
    console.log('Message:', payload.message)
    console.log('---\n')
  }
}
