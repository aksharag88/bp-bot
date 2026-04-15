import "dotenv/config";
import fs from "fs";
import path from "path";
import xlsx from "xlsx";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Normalize date-only values so (userId,date) matches reliably.
 * Stores as UTC midnight to avoid timezone shifting.
 */
function toDateOnly(d) {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
}

function cleanText(v) {
  const s = (v ?? "").toString().trim();
  return s.length ? s : "";
}

function append(existing, addition) {
  const a = cleanText(addition);
  if (!a) return existing ?? null;

  const e = cleanText(existing);
  if (!e) return a;
  if (e.includes(a)) return e; 
  return `${e} | ${a}`;
}

function excelSerialToDate(serial) {
    const ms = (serial - 25569) * 86400 * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  
  function parseAnyDate(v) {
    if (!v) return null;

    if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;

    if (typeof v === "number" && Number.isFinite(v)) {
      return excelSerialToDate(v);
    }
  
    if (typeof v === "object" && typeof v.value === "string") {
      return parseAnyDate(v.value);
    }
    if (typeof v === "string") {
      const s = v.trim();
      if (!s) return null;
      const m = s.match(/^\+0*(\d{5,6})-/);
      if (m) {
        const serial = Number(m[1]);
        if (Number.isFinite(serial)) return excelSerialToDate(serial);
      }
        const d = new Date(s);
      return Number.isNaN(d.getTime()) ? null : d;
    }
  
    return null;
  }
  
  function toDateOnlyUTC(d) {
    const dt = parseAnyDate(d);
    if (!dt) return null;
    return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
  }

async function main() {
  const filePathArg = process.argv[2];
  const emailArg = process.argv[3];

  if (!filePathArg || !emailArg) {
    console.error(
      'Usage: node scripts/import_from_excel.mjs <xlsx_path> <user_email>'
    );
    process.exit(1);
  }

  const filePath = path.resolve(process.cwd(), filePathArg);
  if (!fs.existsSync(filePath)) {
    console.error("File not found:", filePath);
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { email: emailArg } });
  if (!user) {
    console.error("No user found with email:", emailArg);
    process.exit(1);
  }

  const bpDelegate = prisma.bPReading || prisma.bpReading;
  if (!bpDelegate) {
    console.error(
      "Could not find Prisma delegate for BPReading. Expected prisma.bPReading."
    );
    process.exit(1);
  }

  const wb = xlsx.readFile(filePath, { cellDates: true });

  // ---------- BP_readings ----------
  const bpSheet = wb.Sheets["BP_readings"];
  if (!bpSheet) throw new Error("Missing sheet: BP_readings");

  const bpRows = xlsx.utils.sheet_to_json(bpSheet, { defval: "" });

  let bpInserted = 0;
  let bpSkipped = 0;

  for (const r of bpRows) {
      const systolic = Number(r.systolic);
      const diastolic = Number(r.diastolic);

      const takenAt = parseAnyDate(r.datetime);
      if (!takenAt || !Number.isFinite(systolic) || !Number.isFinite(diastolic)) {
          bpSkipped++;
          continue;
      }

    const pulse = r.pulse === "" ? null : Number(r.pulse);

    const notesParts = [];
    if (cleanText(r.food_before_reading)) notesParts.push(`Before reading: ${cleanText(r.food_before_reading)}`);
    if (cleanText(r.other_symptoms_comments)) notesParts.push(cleanText(r.other_symptoms_comments));

    const notes = notesParts.length ? notesParts.join(" | ") : null;
    const sourceRow = Number.isFinite(Number(r.source_row)) ? parseInt(r.source_row, 10) : null;
    const sourceKey = "BP_readings";

    try {
      if (Number.isFinite(sourceRow)) {
        await bpDelegate.upsert({
          where: {
            userId_sourceKey_sourceRow: {
              userId: user.id,
              sourceKey,
              sourceRow,
            },
          },
          update: {
            takenAt,
            systolic,
            diastolic,
            pulse: Number.isFinite(pulse) ? pulse : null,
            notes,
          },
          create: {
            userId: user.id,
            takenAt,
            systolic,
            diastolic,
            pulse: Number.isFinite(pulse) ? pulse : null,
            notes,
            sourceRow,
            sourceKey,
          },
        });
      } else {
        // If sourceRow is missing, we just create the reading.
        // (Still preserves data; may duplicate if you rerun without sourceRow uniqueness.)
        await bpDelegate.create({
          data: {
            userId: user.id,
            takenAt,
            systolic,
            diastolic,
            pulse: Number.isFinite(pulse) ? pulse : null,
            notes,
            sourceRow: null,
            sourceKey,
          },
        });
      }

      bpInserted++;
    } catch (e) {
      console.error("BP insert error (row):", r.source_row, e?.code || e);
      bpSkipped++;
    }
  }

  // ---------- Daily_log_entries ----------
  const dSheet = wb.Sheets["Daily_log_entries"];
  if (!dSheet) throw new Error("Missing sheet: Daily_log_entries");

  const dRows = xlsx.utils.sheet_to_json(dSheet, { defval: "" });

  let dailyInserted = 0;
  let dailyUpdated = 0;
  let dailySkipped = 0;

  for (const r of dRows) {
      const dateOnly = toDateOnlyUTC(r.date);
      if (!dateOnly) {
          dailySkipped++;
          continue;
      }

    const foodParts = [];
    if (cleanText(r.breakfast)) foodParts.push(`Breakfast: ${cleanText(r.breakfast)}`);
    if (cleanText(r.lunch)) foodParts.push(`Lunch: ${cleanText(r.lunch)}`);
    if (cleanText(r.snack)) foodParts.push(`Snack: ${cleanText(r.snack)}`);
    if (cleanText(r.dinner)) foodParts.push(`Dinner: ${cleanText(r.dinner)}`);

    const food = foodParts.length ? foodParts.join(" | ") : "";

    const exerciseText = cleanText(r.exercise_text);
    const sleepText = cleanText(r.sleep_text);
    const napText = cleanText(r.afternoon_nap) ? `Nap: ${cleanText(r.afternoon_nap)}` : "";

    const notesParts = [];
    if (sleepText) notesParts.push(`Sleep: ${sleepText}`);
    if (napText) notesParts.push(napText);
    if (cleanText(r.tablet_time)) notesParts.push(`Tablet time: ${cleanText(r.tablet_time)}`);
    if (cleanText(r.other_symptoms_comments)) notesParts.push(cleanText(r.other_symptoms_comments));
    const notes = notesParts.length ? notesParts.join(" | ") : "";

    // Because DailyLog has @@unique([userId, date]), we merge multiple rows into the same day.
    const existing = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId: user.id, date: dateOnly } },
    });

    if (!existing) {
      await prisma.dailyLog.create({
        data: {
          userId: user.id,
          date: dateOnly,
          food: food || null,
          exercise: exerciseText || null,
          notes: notes || null,
        },
      });
      dailyInserted++;
    } else {
      await prisma.dailyLog.update({
        where: { userId_date: { userId: user.id, date: dateOnly } },
        data: {
          food: append(existing.food, food),
          exercise: append(existing.exercise, exerciseText),
          notes: append(existing.notes, notes),
        },
      });
      dailyUpdated++;
    }
  }

  console.log("Done.");
  console.log("BP inserted:", bpInserted, "skipped:", bpSkipped);
  console.log("Daily inserted:", dailyInserted, "updated:", dailyUpdated, "skipped:", dailySkipped);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });