import type { CsatData } from "@/types";

// Mock CSAT data — 11 projects (consistent with other sections)
// Real 97-project data available in csat-real.ts (from CUSSAT_กรรมการ_04-2026.xlsx)
export const csatData: CsatData = {
  sites: [
    {
      siteName: "The River Condo",
      overallScore: 68,
      respondentType: "committee",
      respondentCount: 5,
      director: "ธีรยุทธ ธงทองทิพย์",
      riskLevel: "สูง",
      problemCat: "Operation",
      problemDesc: "Operation คะแนนต่ำกว่า 6 — 3 หัวข้อ",
      categories: [
        { name: "Branding", score: 72, failingTopics: [
          { topic: "ระบบจัดการ(Q3)", score: 65 },
          { topic: "กิจกรรมสัมพันธ์(Q5)", score: 78 },
        ]},
        { name: "Operation", score: 58, failingTopics: [
          { topic: "ความเชื่อมั่น(Q6)", score: 42 },
          { topic: "แนะนำต่อ(Q7)", score: 0 },
          { topic: "ทีมนิติบุคคล(Q10)", score: 55 },
        ]},
        { name: "Central Team", score: 74, failingTopics: [
          { topic: "ทีมกฎหมาย(Q15)", score: 60 },
        ]},
      ],
    },
    {
      siteName: "Belle Grand Rama 9",
      overallScore: 76,
      respondentType: "committee",
      respondentCount: 3,
      director: "พิฆเณศ พงศ์พฤทธิวัฒน์",
      riskLevel: "กลาง",
      problemCat: "Central Team",
      problemDesc: "Central Team — 2 หัวข้อต่ำกว่า 6",
      categories: [
        { name: "Branding", score: 88, failingTopics: [] },
        { name: "Operation", score: 65, failingTopics: [
          { topic: "บริการตามสัญญา(Q1)", score: 48 },
          { topic: "ช่างประจำโครงการ(Q11)", score: 52 },
        ]},
        { name: "Central Team", score: 55, failingTopics: [
          { topic: "วิศวกรรมส่วนกลาง(Q13)", score: 48 },
          { topic: "ทีมบัญชี(Q14)", score: 55 },
        ]},
      ],
    },
    {
      siteName: "Ideo Mobi Sukhumvit",
      overallScore: 82,
      respondentType: "committee",
      respondentCount: 4,
      director: "ธีรยุทธ ธงทองทิพย์",
      riskLevel: "ต่ำ-กลาง",
      problemCat: "Operation",
      problemDesc: "Operation ต่ำ (6.8)",
      categories: [
        { name: "Branding", score: 85, failingTopics: [] },
        { name: "Operation", score: 78, failingTopics: [
          { topic: "ความเชื่อมั่น(Q6)", score: 70 },
          { topic: "แนะนำต่อ(Q7)", score: 72 },
        ]},
        { name: "Central Team", score: 83, failingTopics: [] },
      ],
    },
    {
      siteName: "Supalai Veranda",
      overallScore: 91,
      respondentType: "committee",
      respondentCount: 3,
      director: "สิทธิชัย เต็มธนานุรักษ์",
      riskLevel: "—",
      problemCat: "",
      problemDesc: "",
      categories: [
        { name: "Branding", score: 94, failingTopics: [] },
        { name: "Operation", score: 88, failingTopics: [
          { topic: "ชี้แจงข้อเท็จจริง(Q9)", score: 78 },
        ]},
        { name: "Central Team", score: 91, failingTopics: [] },
      ],
    },
    {
      siteName: "Noble Ploenchit",
      overallScore: 74,
      respondentType: "committee",
      respondentCount: 4,
      director: "ปาริชาติ รักษ์วิชา",
      riskLevel: "กลาง",
      problemCat: "Operation",
      problemDesc: "มีหัวข้อต่ำกว่า 6 — 2 ข้อ",
      categories: [
        { name: "Branding", score: 80, failingTopics: [
          { topic: "กิจกรรมสัมพันธ์(Q5)", score: 72 },
        ]},
        { name: "Operation", score: 62, failingTopics: [
          { topic: "บริการตามสัญญา(Q1)", score: 45 },
          { topic: "ช่างประจำโครงการ(Q11)", score: 58 },
        ]},
        { name: "Central Team", score: 80, failingTopics: [] },
      ],
    },
    {
      siteName: "Ashton Asoke",
      overallScore: 85,
      respondentType: "committee",
      respondentCount: 3,
      director: "พิฆเณศ พงศ์พฤทธิวัฒน์",
      riskLevel: "ต่ำ-กลาง",
      problemCat: "Operation",
      problemDesc: "มีหัวข้อต่ำกว่า 6 — 1 ข้อ",
      categories: [
        { name: "Branding", score: 90, failingTopics: [] },
        { name: "Operation", score: 82, failingTopics: [
          { topic: "Regional Manager(Q12)", score: 72 },
        ]},
        { name: "Central Team", score: 83, failingTopics: [] },
      ],
    },
    {
      siteName: "Wish Signature Midtown",
      overallScore: 92,
      respondentType: "committee",
      respondentCount: 2,
      director: "ธีรยุทธ ธงทองทิพย์",
      riskLevel: "—",
      problemCat: "",
      problemDesc: "",
      categories: [
        { name: "Branding", score: 95, failingTopics: [] },
        { name: "Operation", score: 90, failingTopics: [] },
        { name: "Central Team", score: 91, failingTopics: [] },
      ],
    },
    {
      siteName: "Life One Wireless",
      overallScore: 78,
      respondentType: "committee",
      respondentCount: 3,
      director: "สิทธิชัย เต็มธนานุรักษ์",
      riskLevel: "กลาง",
      problemCat: "Operation",
      problemDesc: "มีหัวข้อต่ำกว่า 6 — 2 ข้อ",
      categories: [
        { name: "Branding", score: 82, failingTopics: [] },
        { name: "Operation", score: 72, failingTopics: [
          { topic: "ทีมนิติบุคคล(Q10)", score: 60 },
          { topic: "Regional Manager(Q12)", score: 68 },
        ]},
        { name: "Central Team", score: 80, failingTopics: [] },
      ],
    },
    {
      siteName: "Muniq Langsuan",
      overallScore: 88,
      respondentType: "committee",
      respondentCount: 2,
      director: "ปาริชาติ รักษ์วิชา",
      riskLevel: "ต่ำ-กลาง",
      problemCat: "Operation",
      problemDesc: "คะแนนรวมต่ำกว่าเกณฑ์เขียว",
      categories: [
        { name: "Branding", score: 92, failingTopics: [] },
        { name: "Operation", score: 85, failingTopics: [
          { topic: "ชี้แจงข้อเท็จจริง(Q9)", score: 72 },
        ]},
        { name: "Central Team", score: 87, failingTopics: [] },
      ],
    },
    {
      siteName: "Park Origin Thonglor",
      overallScore: 63,
      respondentType: "committee",
      respondentCount: 5,
      director: "ธีรยุทธ ธงทองทิพย์",
      riskLevel: "สูง",
      problemCat: "Operation",
      problemDesc: "มีหัวข้อต่ำกว่า 6 — 5 ข้อ | Operation คะแนนต่ำกว่า 6",
      categories: [
        { name: "Branding", score: 70, failingTopics: [
          { topic: "ระบบจัดการ(Q3)", score: 55 },
          { topic: "กิจกรรมสัมพันธ์(Q5)", score: 68 },
        ]},
        { name: "Operation", score: 52, failingTopics: [
          { topic: "แนะนำต่อ(Q7)", score: 30 },
          { topic: "สนับสนุนต่อสัญญา(Q8)", score: 42 },
          { topic: "ทีมนิติบุคคล(Q10)", score: 65 },
        ]},
        { name: "Central Team", score: 67, failingTopics: [
          { topic: "ทีมกฎหมาย(Q15)", score: 48 },
          { topic: "ทีมบัญชี(Q14)", score: 55 },
        ]},
      ],
    },
    {
      siteName: "Siamese Exclusive 42",
      overallScore: 70,
      respondentType: "committee",
      respondentCount: 4,
      director: "พิฆเณศ พงศ์พฤทธิวัฒน์",
      riskLevel: "กลาง",
      problemCat: "Central Team",
      problemDesc: "มีหัวข้อต่ำกว่า 6 — 2 ข้อ | Central Team คะแนนต่ำ",
      categories: [
        { name: "Branding", score: 75, failingTopics: [
          { topic: "ระบบจัดการ(Q3)", score: 62 },
        ]},
        { name: "Operation", score: 68, failingTopics: [
          { topic: "ช่างประจำโครงการ(Q11)", score: 58 },
          { topic: "Regional Manager(Q12)", score: 60 },
        ]},
        { name: "Central Team", score: 67, failingTopics: [
          { topic: "ทีมกฎหมาย(Q15)", score: 42 },
          { topic: "ทีมบัญชี(Q14)", score: 55 },
        ]},
      ],
    },
  ],
};