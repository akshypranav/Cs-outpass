import { UserSession } from '../types';
import { findStudentByName, CLASS_TEACHERS, CLASS_CONFIGS } from '../data/studentsData';

export interface LoginResult {
  success: boolean;
  message?: string;
  session?: UserSession;
}

export function authenticateUser(usernameInput: string, passwordInput: string): LoginResult {
  const username = usernameInput.trim();
  const lowerUser = username.toLowerCase();
  const password = passwordInput.trim().toLowerCase();

  // 1. Check if username matches a student from the official XI roster
  // Default password: "csacademy"
  const matchedStudent = findStudentByName(username);
  if (matchedStudent) {
    if (password === 'csacademy' || password === 'student123' || password === 'same') {
      return {
        success: true,
        session: {
          role: 'student',
          username: matchedStudent.name,
          name: matchedStudent.name,
          studentName: matchedStudent.name,
          assignedGrade: matchedStudent.grade,
          assignedSection: matchedStudent.classSection,
          classTeacher: matchedStudent.classTeacher,
          rollNumber: matchedStudent.rollNumber,
          phone: '+91 98450 12345'
        }
      };
    } else {
      return {
        success: false,
        message: `Incorrect password for student "${matchedStudent.name}". The default password is csacademy.`
      };
    }
  }

  // 2. Class Teachers (XI-A through XI-H)
  // Check section codes or teacher names
  for (const cfg of CLASS_CONFIGS) {
    const secCode = cfg.section.toLowerCase(); // "xi-a"
    const altSecCode = secCode.replace('xi-', '11-'); // "11-a"
    const teacherFirstWord = cfg.teacher.split(' ')[1]?.toLowerCase() || '';

    const isTeacherMatch =
      lowerUser === secCode ||
      lowerUser === altSecCode ||
      lowerUser === `${secCode}@cs` ||
      lowerUser === `${altSecCode}@cs` ||
      (teacherFirstWord && lowerUser.includes(teacherFirstWord));

    if (isTeacherMatch) {
      if (password === 'teacher123' || password === 'csacademy' || password === 'same') {
        return {
          success: true,
          session: {
            role: 'teacher',
            username: cfg.section,
            name: cfg.teacher,
            assignedGrade: 'Grade 11 (XI)',
            assignedSection: cfg.section,
            classTeacher: cfg.teacher
          }
        };
      } else {
        return {
          success: false,
          message: `Incorrect password for ${cfg.teacher}. Default password is teacher123 or csacademy.`
        };
      }
    }
  }

  // Generic "class teacher" / "teacher@cs" -> defaults to XI-A (Mr. Thirunavukkarasu A)
  if (lowerUser === 'class teacher' || lowerUser === 'teacher@cs') {
    if (password === 'teacher123' || password === 'csacademy' || password === 'same') {
      return {
        success: true,
        session: {
          role: 'teacher',
          username: 'XI-A',
          name: CLASS_TEACHERS['XI-A'],
          assignedGrade: 'Grade 11 (XI)',
          assignedSection: 'XI-A',
          classTeacher: CLASS_TEACHERS['XI-A']
        }
      };
    }
  }

  // 3. Level In-Charge (Grade 11 Head)
  if (
    lowerUser === 'level incharge' ||
    lowerUser === 'incharge@cs' ||
    lowerUser === 'incharge' ||
    lowerUser === 'srikanth' ||
    lowerUser === 'mr.srikanth' ||
    lowerUser === 'mr. srikanth' ||
    lowerUser === 'narayanan'
  ) {
    if (password === 'incharge123' || password === 'csacademy' || password === 'same') {
      return {
        success: true,
        session: {
          role: 'incharge',
          username: 'level incharge',
          name: 'Mr. Srikanth',
          assignedGrade: 'Grade 11 (XI)'
        }
      };
    } else {
      return {
        success: false,
        message: 'Incorrect password for Level In-Charge. Use incharge123 or csacademy.'
      };
    }
  }

  // 4. Generic Parent fallback
  if (lowerUser === 'parent@cs' || lowerUser === 'parent') {
    if (password === 'parent123' || password === 'csacademy' || password === 'same') {
      return {
        success: true,
        session: {
          role: 'parent',
          username: 'parent@cs',
          name: 'Welcome',
          studentName: 'AADHITYA A I',
          assignedGrade: 'Grade 11 (XI)',
          assignedSection: 'XI-A',
          classTeacher: CLASS_TEACHERS['XI-A'],
          phone: '+91 98450 12345'
        }
      };
    }
  }

  return {
    success: false,
    message: 'Invalid username or student name. Please enter your student name (e.g. AADHITYA A I) with password csacademy.'
  };
}
