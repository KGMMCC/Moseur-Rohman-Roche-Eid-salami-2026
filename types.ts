import { Timestamp } from 'firebase/firestore';

export type PaymentMethod = 'bkash' | 'nagad';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface SalamiSubmission {
  id?: string;
  senderName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionId: string;
  message?: string;
  status: SubmissionStatus;
  createdAt: Timestamp;
}

export interface AppSettings {
  bkashNumber: string;
  nagadNumber: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  profilePhotoUrl: string;
}

export interface AdminUser {
  email: string;
  role: 'admin';
}
