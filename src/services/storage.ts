import { OutpassRequest, UserSession, TimelineEvent } from '../types';
import { INITIAL_REQUESTS } from '../data/initialData';
import { CLASS_TEACHERS, findStudentByName } from '../data/studentsData';

const STORAGE_KEY_REQUESTS = 'cs_outpass_requests_v2';
const STORAGE_KEY_SESSION = 'cs_outpass_user_session_v2';

// Cross-tab broadcast & event emitter
const EVENT_REQUESTS_UPDATED = 'cs_outpass_updated';
const EVENT_ARRIVAL_ALERT = 'cs_outpass_arrival_alert';

export function getStoredRequests(): OutpassRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REQUESTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(INITIAL_REQUESTS));
      return INITIAL_REQUESTS;
    }
    const parsed: OutpassRequest[] = JSON.parse(raw);
    let modified = false;

    const migrated = parsed.map(req => {
      let r = { ...req };
      // Normalize grade to Grade 11 (XI)
      if (r.grade !== 'Grade 11 (XI)') {
        r.grade = 'Grade 11 (XI)';
        modified = true;
      }
      // Normalize section if 11-A/10-A to XI-A
      if (r.classSection && !r.classSection.startsWith('XI-')) {
        const letter = r.classSection.slice(-1).toUpperCase();
        r.classSection = `XI-${letter}`;
        r.teacherName = `${CLASS_TEACHERS[r.classSection] || 'Class Teacher'} (${r.classSection})`;
        modified = true;
      }
      // Migrate incharge name to Mr. Srikanth
      if (r.inchargeName && r.inchargeName.includes('Narayanan')) {
        r.inchargeName = 'Mr. Srikanth (Grade 11 Head)';
        modified = true;
      }
      if (r.timeline) {
        r.timeline = r.timeline.map(tl => {
          if (tl.actor && tl.actor.includes('Narayanan')) {
            modified = true;
            return { ...tl, actor: 'Mr. Srikanth' };
          }
          return tl;
        });
      }
      return r;
    });

    if (modified) {
      localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(migrated));
    }
    return migrated;
  } catch (err) {
    console.error('Failed to load requests from localStorage:', err);
    return INITIAL_REQUESTS;
  }
}

export function saveRequests(requests: OutpassRequest[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(requests));
    window.dispatchEvent(new CustomEvent(EVENT_REQUESTS_UPDATED, { detail: requests }));
  } catch (err) {
    console.error('Failed to save requests to localStorage:', err);
  }
}

export function getStoredSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    if (!raw) return null;
    const session: UserSession = JSON.parse(raw);
    if (session) {
      if (session.role === 'student') {
        const student = findStudentByName(session.name || session.studentName || '');
        if (student) {
          session.name = student.name;
          session.studentName = student.name;
          session.assignedGrade = student.grade;
          session.assignedSection = student.classSection;
          session.classTeacher = student.classTeacher;
          session.rollNumber = student.rollNumber;
        }
      } else if (session.role === 'parent') {
        session.assignedGrade = 'Grade 11 (XI)';
        session.assignedSection = session.assignedSection || 'XI-A';
        session.classTeacher = CLASS_TEACHERS[session.assignedSection] || CLASS_TEACHERS['XI-A'];
      } else if (session.role === 'teacher') {
        session.assignedGrade = 'Grade 11 (XI)';
        const sec = session.assignedSection || 'XI-A';
        const normSec = sec.startsWith('XI-') ? sec : `XI-${sec.slice(-1).toUpperCase()}`;
        session.assignedSection = normSec;
        session.name = CLASS_TEACHERS[normSec] || session.name;
        session.classTeacher = session.name;
      } else if (session.role === 'incharge') {
        session.assignedGrade = 'Grade 11 (XI)';
        session.name = 'Mr. Srikanth (Grade 11 Head)';
      }
    }
    return session;
  } catch (err) {
    console.error('Failed to parse session:', err);
    return null;
  }
}

export function saveSession(session: UserSession | null): void {
  try {
    if (session) {
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    }
  } catch (err) {
    console.error('Failed to update session storage:', err);
  }
}

let sharedAudioCtx: AudioContext | null = null;

// Play arrival sound chime
export function playArrivalChime(): void {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioContextClass();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    
    // Play an uplifting two-tone chime (F5 -> A5 -> C6)
    const notes = [698.46, 880.00, 1046.50];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.3, now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch {
    // Audio might be blocked if user has not interacted yet; safe fallback
  }
}

// Broadcast arrival alert
export function emitArrivalAlert(request: OutpassRequest): void {
  playArrivalChime();
  window.dispatchEvent(new CustomEvent(EVENT_ARRIVAL_ALERT, { detail: request }));
}

// Core workflow operations
export function createOutpassRequest(params: {
  studentName: string;
  rollNumber: string;
  grade: string;
  classSection: string;
  parentName: string;
  contactNumber: string;
  alternateContact?: string;
  reasonCategory: 'Medical' | 'Family Emergency' | 'Official / Competition' | 'Personal' | 'Other';
  reasonDetails: string;
  expectedExitTime: string;
}): OutpassRequest {
  const currentRequests = getStoredRequests();
  const nextNum = String(currentRequests.length + 843).padStart(4, '0');
  const now = new Date().toISOString();

  const newRequest: OutpassRequest = {
    id: `req-${Date.now()}`,
    passNumber: `CSA-2026-${nextNum}`,
    studentName: params.studentName.trim(),
    rollNumber: params.rollNumber.trim() || `${params.classSection}-01`,
    grade: params.grade,
    classSection: params.classSection,
    parentName: params.parentName.trim(),
    contactNumber: params.contactNumber.trim(),
    alternateContact: params.alternateContact?.trim(),
    reasonCategory: params.reasonCategory,
    reasonDetails: params.reasonDetails.trim(),
    expectedExitTime: params.expectedExitTime || 'Immediately',
    requestDate: new Date().toISOString().split('T')[0],
    createdAt: now,
    status: 'Pending Class Teacher',
    timeline: [
      {
        id: `tl-${Date.now()}`,
        timestamp: now,
        title: 'Outpass Request Submitted',
        description: `Leave request initiated by ${params.parentName} for student ${params.studentName}.`,
        actor: params.parentName,
        role: 'Parent / Guardian',
        status: 'Pending Class Teacher'
      }
    ]
  };

  const updated = [newRequest, ...currentRequests];
  saveRequests(updated);
  return newRequest;
}

export function approveByTeacher(requestId: string, teacherName: string, remarks?: string): void {
  const requests = getStoredRequests();
  const now = new Date().toISOString();

  const updated = requests.map(req => {
    if (req.id !== requestId) return req;

    const newEvent: TimelineEvent = {
      id: `tl-${Date.now()}`,
      timestamp: now,
      title: 'Class Teacher Approved',
      description: remarks ? `Remarks: ${remarks}` : 'Approved by class teacher. Forwarded to Level In-Charge.',
      actor: teacherName,
      role: 'Class Teacher',
      status: 'Pending Level In-Charge'
    };

    return {
      ...req,
      status: 'Pending Level In-Charge' as const,
      teacherRemarks: remarks || 'Approved by Class Teacher',
      teacherApprovedAt: now,
      teacherName: teacherName,
      timeline: [...req.timeline, newEvent]
    };
  });

  saveRequests(updated);
}

export function rejectByTeacher(requestId: string, teacherName: string, reason: string): void {
  const requests = getStoredRequests();
  const now = new Date().toISOString();

  const updated = requests.map(req => {
    if (req.id !== requestId) return req;

    const newEvent: TimelineEvent = {
      id: `tl-${Date.now()}`,
      timestamp: now,
      title: 'Request Rejected by Class Teacher',
      description: `Reason: ${reason}`,
      actor: teacherName,
      role: 'Class Teacher',
      status: 'Rejected'
    };

    return {
      ...req,
      status: 'Rejected' as const,
      rejectedBy: teacherName,
      rejectionReason: reason,
      rejectedAt: now,
      timeline: [...req.timeline, newEvent]
    };
  });

  saveRequests(updated);
}

export function approveByInCharge(requestId: string, inchargeName: string, remarks?: string): void {
  const requests = getStoredRequests();
  const now = new Date().toISOString();

  const updated = requests.map(req => {
    if (req.id !== requestId) return req;

    const newEvent: TimelineEvent = {
      id: `tl-${Date.now()}`,
      timestamp: now,
      title: 'Level In-Charge Approved',
      description: remarks ? `Grade Head Note: ${remarks}` : 'Authorized for student campus exit. Digital gate pass active.',
      actor: inchargeName,
      role: 'Level In-Charge',
      status: 'Approved'
    };

    return {
      ...req,
      status: 'Approved' as const,
      inchargeRemarks: remarks || 'Authorized by Grade Head',
      inchargeApprovedAt: now,
      inchargeName: inchargeName,
      timeline: [...req.timeline, newEvent]
    };
  });

  saveRequests(updated);
}

export function rejectByInCharge(requestId: string, inchargeName: string, reason: string): void {
  const requests = getStoredRequests();
  const now = new Date().toISOString();

  const updated = requests.map(req => {
    if (req.id !== requestId) return req;

    const newEvent: TimelineEvent = {
      id: `tl-${Date.now()}`,
      timestamp: now,
      title: 'Request Rejected by Level In-Charge',
      description: `Reason: ${reason}`,
      actor: inchargeName,
      role: 'Level In-Charge',
      status: 'Rejected'
    };

    return {
      ...req,
      status: 'Rejected' as const,
      rejectedBy: inchargeName,
      rejectionReason: reason,
      rejectedAt: now,
      timeline: [...req.timeline, newEvent]
    };
  });

  saveRequests(updated);
}

export function markParentArrived(requestId: string, arrivalNotes?: string): OutpassRequest | null {
  const requests = getStoredRequests();
  const now = new Date().toISOString();
  let affectedRequest: OutpassRequest | null = null;

  const updated = requests.map(req => {
    if (req.id !== requestId) return req;

    const note = arrivalNotes || 'Parent reported arrival at School Main Gate.';
    const newEvent: TimelineEvent = {
      id: `tl-${Date.now()}`,
      timestamp: now,
      title: 'Parent Arrived at Campus Gate',
      description: note,
      actor: req.parentName || 'Parent / Guardian',
      role: 'Parent / Guardian',
      status: 'Parent Arrived'
    };

    affectedRequest = {
      ...req,
      status: 'Parent Arrived' as const,
      parentArrivedAt: now,
      arrivalNotes: note,
      timeline: [...req.timeline, newEvent]
    };

    return affectedRequest;
  });

  saveRequests(updated);
  if (affectedRequest) {
    emitArrivalAlert(affectedRequest);
  }
  return affectedRequest;
}

export function markStudentHandedOver(requestId: string, staffName: string, staffRole: string): void {
  const requests = getStoredRequests();
  const now = new Date().toISOString();

  const updated = requests.map(req => {
    if (req.id !== requestId) return req;

    const newEvent: TimelineEvent = {
      id: `tl-${Date.now()}`,
      timestamp: now,
      title: 'Student Handed Over & Departed',
      description: `Student safely escorted and handed over to parent at Main Gate. Sign-off by ${staffName} (${staffRole}).`,
      actor: staffName,
      role: staffRole,
      status: 'Completed'
    };

    return {
      ...req,
      status: 'Completed' as const,
      handedOverAt: now,
      handedOverBy: staffName,
      handoverStaffRole: staffRole,
      timeline: [...req.timeline, newEvent]
    };
  });

  saveRequests(updated);
}

export function resetDemoData(): void {
  localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(INITIAL_REQUESTS));
  window.dispatchEvent(new CustomEvent(EVENT_REQUESTS_UPDATED, { detail: INITIAL_REQUESTS }));
}
