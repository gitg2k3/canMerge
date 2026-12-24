// Express Entry rounds from IRCC's official rounds data (ee_rounds_123_en.json), fetched 2026-12-17.
// shortcut: static snapshot; the backend `draws` collection replaces it (BACKEND B1).
import type { Draw } from "../types";

const SRC = "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds.html";

export const eeRounds: Draw[] = [
  { id: "ee-460", date: "2026-12-16", program: "EE", category: "French-Language proficiency 2026-Version 2", itas: 3000, crsCutoff: 424, sourceUrl: SRC },
  { id: "ee-459", date: "2026-12-14", program: "EE", category: "Skilled Military Recruits, 2026-Version 1", itas: 2, crsCutoff: 367, sourceUrl: SRC },
  { id: "ee-458", date: "2026-12-09", program: "EE", category: "Canadian Experience Class", itas: 6000, crsCutoff: 550, sourceUrl: SRC },
  { id: "ee-457", date: "2026-12-07", program: "EE", category: "Provincial Nominee Program", itas: 717, crsCutoff: 688, sourceUrl: SRC },
  { id: "ee-456", date: "2026-11-26", program: "EE", category: "STEM occupations, 2026-Version 3", itas: 600, crsCutoff: 547, sourceUrl: SRC },
  { id: "ee-455", date: "2026-11-25", program: "EE", category: "French-Language proficiency 2026-Version 2", itas: 6000, crsCutoff: 401, sourceUrl: SRC },
  { id: "ee-454", date: "2026-11-23", program: "EE", category: "Provincial Nominee Program", itas: 1999, crsCutoff: 673, sourceUrl: SRC },
  { id: "ee-453", date: "2026-10-28", program: "EE", category: "Transport Occupations, 2026-Version 2", itas: 150, crsCutoff: 477, sourceUrl: SRC },
  { id: "ee-452", date: "2026-10-27", program: "EE", category: "French-Language proficiency 2026-Version 2", itas: 5000, crsCutoff: 407, sourceUrl: SRC },
  { id: "ee-451", date: "2026-10-26", program: "EE", category: "Provincial Nominee Program", itas: 792, crsCutoff: 761, sourceUrl: SRC },
  { id: "ee-450", date: "2026-10-16", program: "EE", category: "French-Language proficiency 2026-Version 2", itas: 5000, crsCutoff: 435, sourceUrl: SRC },
  { id: "ee-449", date: "2026-10-15", program: "EE", category: "Canadian Experience Class", itas: 2500, crsCutoff: 519, sourceUrl: SRC },
  { id: "ee-448", date: "2026-10-13", program: "EE", category: "Provincial Nominee Program", itas: 752, crsCutoff: 772, sourceUrl: SRC },
  { id: "ee-447", date: "2026-10-01", program: "EE", category: "Trades Occupations, 2026-Version 3", itas: 3500, crsCutoff: 476, sourceUrl: SRC },
  { id: "ee-446", date: "2026-09-29", program: "EE", category: "Canadian Experience Class", itas: 2000, crsCutoff: 518, sourceUrl: SRC },
  { id: "ee-445", date: "2026-09-28", program: "EE", category: "Provincial Nominee Program", itas: 733, crsCutoff: 725, sourceUrl: SRC },
  { id: "ee-444", date: "2026-09-16", program: "EE", category: "Senior managers with Canadian Work Experience, 2026-Version 1", itas: 250, crsCutoff: 389, sourceUrl: SRC },
  { id: "ee-443", date: "2026-09-15", program: "EE", category: "Canadian Experience Class", itas: 2000, crsCutoff: 519, sourceUrl: SRC },
  { id: "ee-442", date: "2026-09-14", program: "EE", category: "Provincial Nominee Program", itas: 576, crsCutoff: 734, sourceUrl: SRC },
  { id: "ee-441", date: "2026-09-04", program: "EE", category: "Healthcare and Social Services Occupations, 2026-Version 3", itas: 3500, crsCutoff: 475, sourceUrl: SRC },
  { id: "ee-440", date: "2026-09-03", program: "EE", category: "Physicians with Canadian Work Experience, 2026-Version 1", itas: 229, crsCutoff: 198, sourceUrl: SRC },
  { id: "ee-439", date: "2026-09-01", program: "EE", category: "Canadian Experience Class", itas: 2000, crsCutoff: 521, sourceUrl: SRC },
  { id: "ee-438", date: "2026-08-31", program: "EE", category: "Provincial Nominee Program", itas: 562, crsCutoff: 697, sourceUrl: SRC },
  { id: "ee-437", date: "2026-08-19", program: "EE", category: "French-Language proficiency 2026-Version 2", itas: 5000, crsCutoff: 382, sourceUrl: SRC },
  { id: "ee-436", date: "2026-08-18", program: "EE", category: "Canadian Experience Class", itas: 1000, crsCutoff: 523, sourceUrl: SRC },
  { id: "ee-435", date: "2026-08-17", program: "EE", category: "Provincial Nominee Program", itas: 442, crsCutoff: 760, sourceUrl: SRC },
  { id: "ee-434", date: "2026-08-07", program: "EE", category: "Transport Occupations, 2026-Version 2", itas: 300, crsCutoff: 470, sourceUrl: SRC },
  { id: "ee-433", date: "2026-08-06", program: "EE", category: "French-Language proficiency 2026-Version 2", itas: 5000, crsCutoff: 391, sourceUrl: SRC },
  { id: "ee-432", date: "2026-08-05", program: "EE", category: "Canadian Experience Class", itas: 3000, crsCutoff: 516, sourceUrl: SRC },
  { id: "ee-431", date: "2026-08-04", program: "EE", category: "Provincial Nominee Program", itas: 507, crsCutoff: 768, sourceUrl: SRC },
];
