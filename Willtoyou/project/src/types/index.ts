export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  subscriptionStatus: 'active' | 'expired' | 'trial';
  subscriptionEnd: string;
  lastLogin: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  relationship: string;
  userId: string;
}

export interface Friend {
  id: string;
  name: string;
  email: string;
  phone: string;
  userId: string;
}

export interface DigitalMessage {
  id: string;
  recipientId: string;
  recipientType: 'family' | 'friend';
  messageType: 'video' | 'letter';
  title: string;
  content: string;
  videoUrl?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface NotificationSettings {
  id: string;
  type: 'first_warning' | 'second_warning' | 'final_warning';
  daysAfterLastLogin: number;
  emailTemplate: string;
  smsTemplate: string;
  isActive: boolean;
}