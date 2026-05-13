import type { ComplaintRecord, ComplaintSummary } from "@/types";

export const complaintRecords: ComplaintRecord[] = [
  // RED (>6 ครั้ง)
  { id: 1, siteName: "Siamese Exclusive 42", date: "2026-05-09", category: "การสื่อสาร", description: "นิติบุคคลไม่ตอบไลน์/โทรศัพท์เลย" },
  { id: 2, siteName: "Siamese Exclusive 42", date: "2026-05-01", category: "การสื่อสาร", description: "นิติบุคคลไม่ตอบไลน์/โทรศัพท์ — ซ้ำ" },
  { id: 3, siteName: "Siamese Exclusive 42", date: "2026-04-15", category: "การสื่อสาร", description: "นิติบุคคลไม่ตอบไลน์/โทรศัพท์ — ซ้ำ" },
  { id: 4, siteName: "Siamese Exclusive 42", date: "2026-04-01", category: "ที่จอดรถ", description: "รถภายนอกมาจอดแย่งที่" },
  { id: 5, siteName: "Siamese Exclusive 42", date: "2026-03-20", category: "ความสะอาด", description: "ทางเดินไม่สะอาด" },
  { id: 6, siteName: "Siamese Exclusive 42", date: "2026-03-05", category: "สวน", description: "ต้นไม้รก" },
  { id: 7, siteName: "Siamese Exclusive 42", date: "2026-02-28", category: "การสื่อสาร", description: "นิติบุคคลไม่ตอบ" },

  // RED (ซ้ำเรื่องเดิมใน 6 เดือน)
  { id: 8, siteName: "The River Condo", date: "2026-05-10", category: "เสียงรบกวน", description: "ห้อง 1208 ร้องเรียนเสียงดังจากห้องข้างเคียง" },
  { id: 9, siteName: "The River Condo", date: "2026-03-15", category: "เสียงรบกวน", description: "ห้อง 1208 ร้องเรียนเสียงดัง — ซ้ำ" },
  { id: 10, siteName: "The River Condo", date: "2026-04-22", category: "ที่จอดรถ", description: "รถยนต์จอดผิดที่ซ้ำซาก" },

  { id: 11, siteName: "Park Origin Thonglor", date: "2026-05-11", category: "ระบบแจ้งเตือน", description: "ไฟ alarm หนีไฟดังทั้งคืน" },
  { id: 12, siteName: "Park Origin Thonglor", date: "2026-04-25", category: "ระบบแจ้งเตือน", description: "ไฟ alarm หนีไฟดัง — ซ้ำ" },

  { id: 13, siteName: "Noble Ploenchit", date: "2026-05-05", category: "ที่จอดรถ", description: "รถภายนอกมาจอดแย่งที่ลูกบ้าน" },
  { id: 14, siteName: "Noble Ploenchit", date: "2026-04-28", category: "ที่จอดรถ", description: "รถภายนอกมาจอดแย่งที่ลูกบ้าน — ซ้ำ" },

  // AMBER (4-6 ครั้ง ไม่ซ้ำ)
  { id: 15, siteName: "Belle Grand Rama 9", date: "2026-05-01", category: "ลิฟต์", description: "ลิฟต์ตัวที่ 2 ค้างบ่อย" },
  { id: 16, siteName: "Belle Grand Rama 9", date: "2026-04-10", category: "น้ำรั่ว", description: "ฝ้าเพดานห้องโถง lobby รั่ว" },
  { id: 17, siteName: "Belle Grand Rama 9", date: "2026-03-20", category: "ความสะอาด", description: "ห้องน้ำสกปรก" },
  { id: 18, siteName: "Belle Grand Rama 9", date: "2026-02-05", category: "สัตว์เลี้ยง", description: "สุนัขไม่ใส่สายจูง" },

  { id: 19, siteName: "Ideo Mobi Sukhumvit", date: "2026-05-12", category: "สระว่ายน้ำ", description: "น้ำสระขุ่น" },
  { id: 20, siteName: "Ideo Mobi Sukhumvit", date: "2026-04-01", category: "ขยะ", description: "ขยะเต็ม" },
  { id: 21, siteName: "Ideo Mobi Sukhumvit", date: "2026-03-10", category: "ความปลอดภัย", description: "กุญแจการ์ดห้อง fitness เสีย" },
  { id: 22, siteName: "Ideo Mobi Sukhumvit", date: "2026-02-18", category: "เสียงรบกวน", description: "เปิดเพลงเสียงดัง" },

  // GREEN (<4 ครั้ง)
  { id: 23, siteName: "Supalai Veranda", date: "2026-05-08", category: "ขยะ", description: "ขยะเต็ม ไม่มีการเก็บ 3 วัน" },
  { id: 24, siteName: "Supalai Veranda", date: "2026-03-12", category: "สวน", description: "ต้นไม้ในสวนไม่ตัดแต่ง" },

  { id: 25, siteName: "Wish Signature Midtown", date: "2026-02-14", category: "สัตว์เลี้ยง", description: "สุนัขไม่ใส่สายจูงในพื้นที่ส่วนกลาง" },

  { id: 26, siteName: "Life One Wireless", date: "2026-04-30", category: "เสียงรบกวน", description: "เปิดเพลงเสียงดังจากห้องซ้อมดนตรี" },

  { id: 27, siteName: "Muniq Langsuan", date: "2026-03-05", category: "สวน", description: "ต้นไม้ในสวนไม่ตัดแต่ง รก" },
  { id: 28, siteName: "Muniq Langsuan", date: "2026-01-10", category: "ความสะอาด", description: "ทางเดินสกปรก" },

  { id: 29, siteName: "Ashton Asoke", date: "2026-05-03", category: "ความสะอาด", description: "ทางเดินชั้น 5-8 ไม่เคยถูพื้น" },
  { id: 30, siteName: "Ashton Asoke", date: "2026-02-10", category: "ที่จอดรถ", description: "รถจอดผิดที่" },
];

export function computeComplaintSummary(records: ComplaintRecord[]): ComplaintSummary[] {
  const siteMap = new Map<string, ComplaintRecord[]>();
  for (const r of records) {
    if (!siteMap.has(r.siteName)) siteMap.set(r.siteName, []);
    siteMap.get(r.siteName)!.push(r);
  }

  const sixMonthsMs = 180 * 24 * 60 * 60 * 1000;

  const results: ComplaintSummary[] = [];
  for (const [siteName, recs] of siteMap) {
    const catMap = new Map<string, ComplaintRecord[]>();
    for (const r of recs) {
      if (!catMap.has(r.category)) catMap.set(r.category, []);
      catMap.get(r.category)!.push(r);
    }

    const categories: ComplaintSummary["categories"] = [];
    let hasRepeatIn6Months = false;
    const repeatDetails: string[] = [];

    for (const [cat, catRecs] of catMap) {
      const sorted = catRecs.sort((a, b) => b.date.localeCompare(a.date));
      categories.push({ category: cat, count: catRecs.length, latest: sorted[0].date });

      for (let i = 0; i < sorted.length - 1; i++) {
        const d1 = new Date(sorted[i].date).getTime();
        const d2 = new Date(sorted[i + 1].date).getTime();
        if (d1 - d2 <= sixMonthsMs && d1 - d2 > 0) {
          hasRepeatIn6Months = true;
          repeatDetails.push(`${cat}: ${sorted[i].date} ← ${sorted[i + 1].date}`);
          break;
        }
      }
    }

    results.push({ siteName, totalCount: recs.length, categories, hasRepeatIn6Months, repeatDetails });
  }
  results.sort((a, b) => b.totalCount - a.totalCount);
  return results;
}