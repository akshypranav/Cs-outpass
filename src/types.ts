export type UserRole = 'student' | 'parent' | 'teacher' | 'incharge';

export interface UserSession {
  role: UserRole;
  username: string;
  name: string;
  assignedGrade?: string; // e.g. "Grade 11 (XI)"
  assignedSection?: string; // e.g. "XI-A"
  classTeacher?: string; // e.g. "Mr. Thirunavukkarasu A"
  phone?: string;
  studentName?: string; // For student or parent
  rollNumber?: string;
}

export type OutpassStatus = 
  | 'Pending Class Teacher' 
  | 'Pending Level In-Charge' 
  | 'Approved' 
  | 'Parent Arrived' 
  | 'Completed' 
  | 'Rejected';

export interface TimelineEvent {
  id: string;
  timestamp: string; // ISO string
  title: string;
  description: string;
  actor: string;
  role: string;
  status: OutpassStatus;
}

export interface OutpassRequest {
  id: string;
  passNumber: string; // e.g. "CSA-2026-042"
  studentName: string;
  rollNumber: string;
  grade: string; // "Grade 10"
  classSection: string; // "10-A"
  parentName: string;
  contactNumber: string;
  alternateContact?: string;
  reasonCategory: 'Medical' | 'Family Emergency' | 'Official / Competition' | 'Personal' | 'Other';
  reasonDetails: string;
  expectedExitTime: string; // "11:30 AM" or ISO
  requestDate: string; // "2026-09-22"
  createdAt: string; // ISO
  status: OutpassStatus;
  
  // Multi-tier tracking
  teacherRemarks?: string;
  teacherApprovedAt?: string;
  teacherName?: string;

  inchargeRemarks?: string;
  inchargeApprovedAt?: string;
  inchargeName?: string;

  rejectedBy?: string;
  rejectionReason?: string;
  rejectedAt?: string;

  parentArrivedAt?: string;
  arrivalNotes?: string;

  handedOverAt?: string;
  handedOverBy?: string;
  handoverStaffRole?: string;

  timeline: TimelineEvent[];
}

export type LeaveReasonCategory = 
  | 'Sick / Health' 
  | 'Family Function' 
  | 'Out of Station' 
  | 'Personal / Emergency' 
  | 'Other';

export interface StudentLeaveNotice {
  id: string;
  noticeNumber: string; // e.g. "LV-2026-001"
  studentName: string;
  rollNumber: string;
  grade: string; // "Grade 11 (XI)"
  classSection: string; // "XI-A"
  startDate: string; // "2026-09-23"
  endDate: string; // "2026-09-24"
  totalDays: number;
  reasonCategory: LeaveReasonCategory;
  reasonDetails: string;
  parentContact: string;
  submittedAt: string; // ISO
  submittedBy: string; // "Parent" | "Student" | specific name
  teacherSeenAt?: string;
  teacherSeenBy?: string;
  inchargeSeenAt?: string;
  inchargeSeenBy?: string;
}

