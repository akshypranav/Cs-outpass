import { OutpassRequest } from '../types';
import { CLASS_TEACHERS, CLASS_CONFIGS as IMPORTED_CLASS_CONFIGS } from './studentsData';

export const SECTION_TEACHERS = CLASS_TEACHERS;

export const CLASS_CONFIGS = IMPORTED_CLASS_CONFIGS.map(c => ({
  section: c.section,
  teacher: c.teacher,
  label: `${c.display} (${c.teacher})`
}));

export const INITIAL_REQUESTS: OutpassRequest[] = [
  {
    id: 'req-001',
    passNumber: 'CSA-2026-0841',
    studentName: 'AADHITYA A I',
    rollNumber: 'XI-A-01',
    grade: 'Grade 11 (XI)',
    classSection: 'XI-A',
    parentName: 'Parent / Guardian',
    contactNumber: '+91 98450 12345',
    alternateContact: '+91 98450 67890',
    reasonCategory: 'Medical',
    reasonDetails: 'Severe dental toothache, scheduled orthodontist consultation at City Hospital at 12:30 PM.',
    expectedExitTime: '11:45 AM',
    requestDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'Approved',
    teacherRemarks: 'Verified with student. Dental appointment confirmed.',
    teacherApprovedAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    teacherName: 'Mr. Thirunavukkarasu A (XI-A)',
    inchargeRemarks: 'Authorized for medical exit. Gate security notified.',
    inchargeApprovedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    inchargeName: 'Mr. Srikanth (Grade 11 Head)',
    timeline: [
      {
        id: 't-1',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        title: 'Outpass Submitted',
        description: 'Leave request submitted for AADHITYA A I (XI-A).',
        actor: 'Parent / Student',
        role: 'Student / Parent',
        status: 'Pending Class Teacher'
      },
      {
        id: 't-2',
        timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
        title: 'Class Teacher Approved',
        description: 'Verified with student. Forwarded to Grade 11 Level In-Charge.',
        actor: 'Mr. Thirunavukkarasu A',
        role: 'Class Teacher (XI-A)',
        status: 'Pending Level In-Charge'
      },
      {
        id: 't-3',
        timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
        title: 'Level In-Charge Approved',
        description: 'Authorized for medical exit. Digital gate outpass generated.',
        actor: 'Mr. Srikanth',
        role: 'Grade 11 Level In-Charge',
        status: 'Approved'
      }
    ]
  },
  {
    id: 'req-002',
    passNumber: 'CSA-2026-0842',
    studentName: 'AADHYA A',
    rollNumber: 'XI-B-01',
    grade: 'Grade 11 (XI)',
    classSection: 'XI-B',
    parentName: 'Parent / Guardian',
    contactNumber: '+91 94433 78901',
    reasonCategory: 'Family Emergency',
    reasonDetails: 'Family emergency at ancestral home. Outstation departure scheduled for afternoon.',
    expectedExitTime: '12:15 PM',
    requestDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    status: 'Pending Class Teacher',
    timeline: [
      {
        id: 't-10',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        title: 'Outpass Submitted',
        description: 'Leave request submitted for AADHYA A (XI-B).',
        actor: 'Parent / Student',
        role: 'Student / Parent',
        status: 'Pending Class Teacher'
      }
    ]
  },
  {
    id: 'req-003',
    passNumber: 'CSA-2026-0840',
    studentName: 'A THANANITHA',
    rollNumber: 'XI-C-01',
    grade: 'Grade 11 (XI)',
    classSection: 'XI-C',
    parentName: 'Parent / Guardian',
    contactNumber: '+91 98840 55667',
    reasonCategory: 'Official / Competition',
    reasonDetails: 'Inter-school National Science Olympiad finals at Regional Science City auditorium.',
    expectedExitTime: '01:00 PM',
    requestDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    status: 'Pending Level In-Charge',
    teacherRemarks: 'Olympiad hall ticket verified. Excused from afternoon sessions.',
    teacherApprovedAt: new Date(Date.now() - 5400000).toISOString(),
    teacherName: 'Ms. Reeja (XI-C)',
    timeline: [
      {
        id: 't-20',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        title: 'Outpass Submitted',
        description: 'Leave request submitted for A THANANITHA (XI-C).',
        actor: 'Parent / Student',
        role: 'Student / Parent',
        status: 'Pending Class Teacher'
      },
      {
        id: 't-21',
        timestamp: new Date(Date.now() - 5400000).toISOString(),
        title: 'Class Teacher Approved',
        description: 'Olympiad verification complete. Pending Grade 11 Head authorization.',
        actor: 'Ms. Reeja',
        role: 'Class Teacher (XI-C)',
        status: 'Pending Level In-Charge'
      }
    ]
  },
  {
    id: 'req-004',
    passNumber: 'CSA-2026-0839',
    studentName: 'A SHRISHCHARAN',
    rollNumber: 'XI-D-01',
    grade: 'Grade 11 (XI)',
    classSection: 'XI-D',
    parentName: 'Parent / Guardian',
    contactNumber: '+91 97910 88223',
    reasonCategory: 'Medical',
    reasonDetails: 'Fever and dizziness reported after morning assembly.',
    expectedExitTime: '10:30 AM',
    requestDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 10800000).toISOString(),
    status: 'Parent Arrived',
    teacherRemarks: 'Nurse checked temperature (100.2 F). Informed parent.',
    teacherApprovedAt: new Date(Date.now() - 9000000).toISOString(),
    teacherName: 'Mr. Masthan (XI-D)',
    inchargeRemarks: 'Early departure approved on health grounds.',
    inchargeApprovedAt: new Date(Date.now() - 7200000).toISOString(),
    inchargeName: 'Mr. Srikanth (Grade 11 Head)',
    parentArrivedAt: new Date(Date.now() - 600000).toISOString(),
    arrivalNotes: 'Parent arrived at Main Gate Reception (Vehicle TN-33-AX-4412).',
    timeline: [
      {
        id: 't-30',
        timestamp: new Date(Date.now() - 10800000).toISOString(),
        title: 'Outpass Submitted',
        description: 'Medical leave request logged for A SHRISHCHARAN (XI-D).',
        actor: 'Parent / Student',
        role: 'Student / Parent',
        status: 'Pending Class Teacher'
      },
      {
        id: 't-31',
        timestamp: new Date(Date.now() - 9000000).toISOString(),
        title: 'Class Teacher Approved',
        description: 'Nurse observation attached. Approved by Mr. Masthan.',
        actor: 'Mr. Masthan',
        role: 'Class Teacher (XI-D)',
        status: 'Pending Level In-Charge'
      },
      {
        id: 't-32',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        title: 'Level In-Charge Approved',
        description: 'Authorized by Grade 11 Head.',
        actor: 'Mr. Srikanth',
        role: 'Grade 11 Level In-Charge',
        status: 'Approved'
      },
      {
        id: 't-33',
        timestamp: new Date(Date.now() - 600000).toISOString(),
        title: 'Parent Arrived at Gate',
        description: 'Parent arrived at School Main Gate Reception.',
        actor: 'Parent / Guardian',
        role: 'Parent',
        status: 'Parent Arrived'
      }
    ]
  },
  {
    id: 'req-005',
    passNumber: 'CSA-2026-0835',
    studentName: 'AARIF AHMED',
    rollNumber: 'XI-E-01',
    grade: 'Grade 11 (XI)',
    classSection: 'XI-E',
    parentName: 'Parent / Guardian',
    contactNumber: '+91 98401 22334',
    reasonCategory: 'Personal',
    reasonDetails: 'Family visa biometric appointment at Consulate.',
    expectedExitTime: '09:30 AM',
    requestDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 18000000).toISOString(),
    status: 'Completed',
    teacherRemarks: 'Passport appointment copy presented.',
    teacherApprovedAt: new Date(Date.now() - 16000000).toISOString(),
    teacherName: 'Mr. Krishna Reddy (XI-E)',
    inchargeRemarks: 'Authorized.',
    inchargeApprovedAt: new Date(Date.now() - 15000000).toISOString(),
    inchargeName: 'Mr. Srikanth (Grade 11 Head)',
    parentArrivedAt: new Date(Date.now() - 12000000).toISOString(),
    arrivalNotes: 'Parent at security gate booth #1',
    handedOverAt: new Date(Date.now() - 11000000).toISOString(),
    handedOverBy: 'Mr. V. Chandran (Campus Security / Reception)',
    handoverStaffRole: 'Security Officer',
    timeline: [
      {
        id: 't-40',
        timestamp: new Date(Date.now() - 18000000).toISOString(),
        title: 'Outpass Submitted',
        description: 'Request submitted for AARIF AHMED (XI-E).',
        actor: 'Parent / Student',
        role: 'Student / Parent',
        status: 'Pending Class Teacher'
      },
      {
        id: 't-41',
        timestamp: new Date(Date.now() - 16000000).toISOString(),
        title: 'Class Teacher Approved',
        description: 'Verified with parents by Mr. Krishna Reddy.',
        actor: 'Mr. Krishna Reddy',
        role: 'Class Teacher (XI-E)',
        status: 'Pending Level In-Charge'
      },
      {
        id: 't-42',
        timestamp: new Date(Date.now() - 15000000).toISOString(),
        title: 'Level In-Charge Approved',
        description: 'Gate pass generated.',
        actor: 'Mr. Srikanth',
        role: 'Grade 11 Level In-Charge',
        status: 'Approved'
      },
      {
        id: 't-43',
        timestamp: new Date(Date.now() - 12000000).toISOString(),
        title: 'Parent Arrived at Gate',
        description: 'Parent arrived at Main Gate.',
        actor: 'Parent / Guardian',
        role: 'Parent',
        status: 'Parent Arrived'
      },
      {
        id: 't-44',
        timestamp: new Date(Date.now() - 11000000).toISOString(),
        title: 'Student Handed Over & Departed',
        description: 'Student verified against Outpass QR and handed over safely to parent.',
        actor: 'Mr. V. Chandran',
        role: 'Security Officer',
        status: 'Completed'
      }
    ]
  }
];

export const SCHOOL_CONFIG = {
  name: 'CS Academy, Erode',
  shortName: 'CS Academy',
  motto: 'Excellence in Knowledge & Character',
  campus: 'Erode Campus',
  systemName: 'CS Outpass',
  academicYear: '2026 - 2027',
  grades: ['Grade 11 (XI)'],
  sections: ['XI-A', 'XI-B', 'XI-C', 'XI-D', 'XI-E', 'XI-F', 'XI-G', 'XI-H'],
  classes: CLASS_CONFIGS,
  reasons: ['Medical', 'Family Emergency', 'Official / Competition', 'Personal', 'Other'] as const
};
