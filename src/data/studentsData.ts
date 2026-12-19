export interface StudentRecord {
  id: string;
  name: string;
  classSection: string; // e.g. "XI-A"
  classDisplay: string; // e.g. "XI–A"
  classTeacher: string;
  rollNumber: string;
  grade: string; // "Grade 11 (XI)"
}

export interface ClassTeacherConfig {
  section: string; // "XI-A"
  display: string; // "XI–A"
  teacher: string;
  username: string;
}

export const CLASS_TEACHERS: Record<string, string> = {
  'XI-A': 'Mr. Thirunavukkarasu A',
  'XI-B': 'Mr. Baranitharan',
  'XI-C': 'Ms. Reeja',
  'XI-D': 'Mr. Masthan',
  'XI-E': 'Mr. Krishna Reddy',
  'XI-F': 'Mr. Balla Reddy',
  'XI-G': 'Ms. Sabitha',
  'XI-H': 'Mr. Satheesh Kumar'
};

export const CLASS_CONFIGS: ClassTeacherConfig[] = [
  { section: 'XI-A', display: 'XI–A', teacher: 'Mr. Thirunavukkarasu A', username: 'xi-a' },
  { section: 'XI-B', display: 'XI–B', teacher: 'Mr. Baranitharan', username: 'xi-b' },
  { section: 'XI-C', display: 'XI–C', teacher: 'Ms. Reeja', username: 'xi-c' },
  { section: 'XI-D', display: 'XI–D', teacher: 'Mr. Masthan', username: 'xi-d' },
  { section: 'XI-E', display: 'XI–E', teacher: 'Mr. Krishna Reddy', username: 'xi-e' },
  { section: 'XI-F', display: 'XI–F', teacher: 'Mr. Balla Reddy', username: 'xi-f' },
  { section: 'XI-G', display: 'XI–G', teacher: 'Ms. Sabitha', username: 'xi-g' },
  { section: 'XI-H', display: 'XI–H', teacher: 'Mr. Satheesh Kumar', username: 'xi-h' }
];

// Raw student lists from PDF as of 28.07.2026
const RAW_STUDENTS: Record<string, string[]> = {
  'XI-A': [
    'AADHITYA A I', 'ADHITHYAA R S', 'ANUSHKA BADRI', 'ARYAN R KUMAR', 'ATHVIKA S',
    'AVYUKTA S', 'CHETHRESH KANNA S', 'DAKSHINYA V', 'DARSHANA V', 'DHIVYA P',
    'KABILESH R', 'KAVIDHARISINI M', 'KAVIYADHARSHINI K V', 'KAYAL D', 'M VISHANTH THIAGARAJAN',
    'PARI JAIN', 'PONNSHANKARI U', 'S JAI RITHVIKA', 'SADHANA M', 'SHRELAYA S',
    'SIVAANIKA S', 'SREE JYOTSNA P', 'SREESARVIN THAMARAIKKANNAN', 'SRILAYA S', 'SRISANJIV S K',
    'TAMILKUMARAN C S', 'THAMILINI PRABHAKARAN', 'VARTHANU V', 'VEKA V S', 'VISHWESH'
  ],
  'XI-B': [
    'AADHYA A', 'AATHEESH P', 'ABISHEK M', 'ADVIKA M', 'BHOOPATHI R',
    'GURUKESHAAV S S', 'HASITA RAJESHWARI M', 'HEMSIKA S', 'INBHAN SK', 'INEYAN SK',
    'K E INIYA DHARSHNI', 'KAVIN P', 'KRITHIK D', 'M VISAKAN', 'MITHRRAN E D',
    'NANDHANA E J', 'RISHHII V V', 'RITHANYA S', 'RITHEESH S', 'RITHICK V V',
    'RITHIKSHA G', 'RIYA R R', 'S MAKESHWAR', 'SAMEEHA S', 'SANJAY K',
    'SANJAY KUMAR B', 'SANJAY P T', 'SATHVIKA J', 'SHARVAK D', 'SHARWESH S',
    'SHRINITHA V', 'SURUTHI M V', 'THARUNVIGNESH S H'
  ],
  'XI-C': [
    'A THANANITHA', 'AKATHEESH SK', 'AKSHARA T', 'ASVIKA M V', 'CIBIRAM PA',
    'DARSHAN KARTHI K L', 'DHIYA L', 'DHURGESH M', 'HARI SHREE V S', 'HARNEESH M K',
    'ILAMATHI S', 'JAISASHTIKA V D', 'JYOTIR ADITHYA S S', 'KANISHKAA K V M', 'KRISHIKA V',
    'LAKSHAN M', 'MANUBHARATHAN K', 'MIRTHWANTH V', 'MOHAMMED SAYIM RAYAN K', 'NIMALAN D',
    'NITHILAVALLI S P', 'PAVISH SRIRAM K R', 'PRAHATHI SRI K R N', 'PRANAVKUMARAN R', 'PRANETHA P S',
    'PRATHIK SIGAMALAI', 'RITHIK V S', 'S NANDHANA SHREE', 'S P PRANEETH SABARI', 'SAI NIKITHA G',
    'SARVESH AADHAV ARUN', 'SHANJURETHA S', 'SRI SARAN S', 'THUMILAAHINI'
  ],
  'XI-D': [
    'A SHRISHCHARAN', 'ANUSHRIEE S', 'DHAKSHIENYA N', 'G PRANIKAA', 'HANSITA M',
    'HARETH K', 'J DIVYAHASSINI', 'J S INBAVARDHAN', 'JAYAVARSHINI A T', 'JOVITHA K S',
    'KABILAN S', 'LAKSHANA S', 'N LAKSHANA SREE', 'NIKHIL A', 'NIKHILESH N J',
    'PRADHYUN G', 'PRANAV RAM S', 'RAGHAV S', 'RAM A SHARATH', 'ROSINI M',
    'SAIBALA M S', 'SANVI T J', 'SARVESH SUBRAMANIAN M', 'SOWRISH T', 'SRIHARSHINI S',
    'SUJI BALA A M', 'TUSITHA S R', 'VARNIKA V'
  ],
  'XI-E': [
    'AARIF AHMED', 'ABHIMANYU T G', 'AKSHY PRANAV R', 'ANIRUTH S N', 'ARNITHA M',
    'ASHMITHA P', 'DIVIT P', 'HARESHKUMAR S S', 'HARITHAA S', 'HARSADA R N',
    'HARSITHKUMAR S S', 'JITESH ABINAV S S', 'K C PRAKALYA', 'KAMALESH VELAN C C', 'KANISHKA A',
    'KAVINAYA K', 'LAKSHWIN ANAND P', 'MUGHIL KRISHNA S', 'NETHRA N', 'NIKIL ADITHIYA D S',
    'NITHISH K', 'NITTHIN S M', 'PRADAKSHANA D M', 'PRAKALYA K S', 'PRANAV KEERTI J G',
    'SASHWAT K N', 'THAGISH ADHAVAN V', 'VIDEEP RAMASWAMY M S', 'YASSWANTH S', 'YOGAVIKIRDHAN P R'
  ],
  'XI-F': [
    'A S KIRUTHIK PRANAV', 'AARADHANA S', 'ABINAYA S', 'ADITHYA PARTHIBAN', 'ANANYAA N P',
    'DANISHKA SHRI P', 'DEAVASANJAI S', 'DEEPHAN E K', 'DEVARAAGAV S', 'HARISH BT',
    'HEMVISHAL M H', 'HEYMANTH RAMESHKUMAA', 'JISNU P', 'KRIPALI D', 'MITRAN A V',
    'R ARUNIHA', 'SHIVANIKHA G', 'SHRIYA AAKRETHI P', 'SHRRI VARSHAN', 'SIDDHESH',
    'SUGUNTHAN N', 'SUJITH AKASH J', 'THAARUNISHA P', 'TUSYA DADLANI', 'YUVAN SHAKTHI G C'
  ],
  'XI-G': [
    'AISHWARYA G', 'AKSHAYA S', 'ATHIRAA ANAND', 'D R SHRRI VERSHUN', 'DHANYA D',
    'DHARUN K S', 'DHARUNN RS', 'DIVE HASINI V M', 'GUKAN VETRIVEL', 'HARI ADHVITH S S',
    'JHAANAVI K', 'JOSIKA P', 'KARSHITA T J', 'KIRTHANA K M', 'KRISHAUV KARTHIKEYAN',
    'LAKSHARA SB', 'LOKITHA PA', 'MIDHU SHRE R', 'NILA MURUGAVEL', 'RAAGHAVAN N',
    'SAMBHAV JAIN M', 'SHIVANI A', 'SHREYA M S', 'SHRI AAKANYA A', 'SRINIKA J S',
    'SUJITHA P G', 'TANISHKAA J', 'TEJASWINI J N', 'THANYAA G S', 'THARAKAA SRINIVASAN',
    'VARNICKA V', 'VISMITA S'
  ],
  'XI-H': [
    'ANANYA JAIN', 'ASHMITA M', 'ASVIKA D S', 'B S JAISUK', 'B S RITHVIK NANTHAN',
    'BHOOMI KULKARNI', 'CHAHANA S', 'GUNN', 'JIYA P', 'KRISHANTH S A',
    'M AREYA', 'NANDHIKESH S R', 'NIRRANJANA A B', 'NIVEDITA S G', 'OVIYA S',
    'P SASHMITHAA', 'P THANVIKA', 'PRADANYA SREE S', 'PRAGYA BAID K', 'PRATIKA SURANA',
    'PYNDAH LAKSHMI', 'REET SETHIYA', 'RIDUVARSHINI H', 'S NISHANTH', 'SAHANA K',
    'SETHU HASHINI K', 'SHAI SACHIN S P', 'SHANVI K', 'SHRI DIYA C S', 'SHRI NANDHAN P',
    'SHRRI PRANAV S R', 'VIKNAN G', 'VIMALAN S'
  ]
};

// Build flattened student records
export const ALL_STUDENTS: StudentRecord[] = [];

Object.entries(RAW_STUDENTS).forEach(([sectionKey, studentNames]) => {
  const teacher = CLASS_TEACHERS[sectionKey] || 'Class Teacher';
  const display = sectionKey.replace('-', '–');
  
  studentNames.forEach((name, index) => {
    const rollNum = `${sectionKey}-${String(index + 1).padStart(2, '0')}`;
    ALL_STUDENTS.push({
      id: `std-${sectionKey.toLowerCase()}-${index + 1}`,
      name: name.trim(),
      classSection: sectionKey,
      classDisplay: display,
      classTeacher: teacher,
      rollNumber: rollNum,
      grade: 'Grade 11 (XI)'
    });
  });
});

/**
 * Normalizes a string for forgiving search (strips dots, punctuation, excess spaces, to lowercase)
 */
export function normalizeStudentQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[.\-_,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Finds a student by name with fuzzy/forgiving matching
 */
export function findStudentByName(inputName: string): StudentRecord | null {
  const cleanInput = normalizeStudentQuery(inputName);
  if (!cleanInput) return null;

  // 1. Exact match
  const exact = ALL_STUDENTS.find(s => normalizeStudentQuery(s.name) === cleanInput);
  if (exact) return exact;

  // 2. Starts with / prefix match if length > 4
  if (cleanInput.length >= 4) {
    const prefixMatch = ALL_STUDENTS.find(s => {
      const norm = normalizeStudentQuery(s.name);
      return norm.startsWith(cleanInput) || cleanInput.startsWith(norm);
    });
    if (prefixMatch) return prefixMatch;
  }

  // 3. Substring match
  const subMatch = ALL_STUDENTS.find(s => normalizeStudentQuery(s.name).includes(cleanInput));
  if (subMatch) return subMatch;

  return null;
}
