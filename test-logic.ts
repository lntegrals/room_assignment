import { parseScheduleText } from './src/lib/parser';
import { autoAssignRooms } from './src/lib/scheduler';
import { RoomEntry } from './src/lib/types';

// Sample OCR-like text (based on the provided image structure)
const SAMPLE_OCR = `
Room PATIENT NAME DOCTOR PROCEDURE IM DOS FOR IPU ACCT# IP/Ob
10 Stueve R Reverse TSA X 12 11 12 13 523475 OP
12 Peer R TKA X 12 11 12 13 524325 IP
14 TJ R TKA X 12 11 12 13 519928 OP
16 Cook L THA X 12 10 12 12 524355 IP
18 TJ R TKA X 12 11 12 13 518853 OP
20 Barnthouse L TKA X 12 11 12 13 525179 OP
22 
24 Mark L TKA X 12 11 12 13 526203 IP
26 Barnthouse L TKA X 12 11 12 13 525068 IP
28 
30 Vandenberghe L TSA X 12 10 12 12 524032 OP
32 Ting R TKA X 12 10 12 12 522905 IP
34 Cook L THA X 12 10 12 12 525207 OP
36 
38 TJ L TKA X 12 11 12 13 523041 OP
40 Mark L TKA X 12 11 12 13 523322 OP
42 Halloran R Total Ankle 12 11 12 13 525037 OP
`;

console.log("=== Testing Parser ===");
const parsed = parseScheduleText(SAMPLE_OCR);
console.log(`Parsed ${parsed.length} rooms (Expected ~14)`);

parsed.forEach(p => {
    console.log(`Room ${p.room}: ${p.doctor} - ${p.procedure} [${p.category}] (Wt: ${p.weight})`);
});

// Validation
const r10 = parsed.find(r => r.room === 10);
if (r10 && r10.doctor === 'Stueve' && r10.category === 'shoulder') console.log("✅ Room 10 parsed correctly");
else console.error("❌ Room 10 failed parse", r10);

const r42 = parsed.find(r => r.room === 42);
if (r42 && r42.doctor === 'Halloran' && r42.category === 'ankle') console.log("✅ Room 42 parsed correctly");
else console.error("❌ Room 42 failed parse", r42);

console.log("\n=== Testing Scheduler ===");
const therapists = ['Alice', 'Bob', 'Charlie'];
console.log(`Assigning ${parsed.length} rooms to ${therapists.length} PTs...`);

const assignments = autoAssignRooms(parsed, therapists);

Object.entries(assignments).forEach(([pt, rooms]) => {
    // Calculate total weight for this PT
    const totalWeight = rooms.reduce((sum, rNum) => {
        const room = parsed.find(p => p.room === rNum);
        return sum + (room?.weight || 0);
    }, 0);
    console.log(`${pt}: ${rooms.join(', ')} (Total Weight: ${totalWeight})`);
});

// Check balance
const counts = Object.values(assignments).map(a => a.length);
const max = Math.max(...counts);
const min = Math.min(...counts);
console.log(`Max Load: ${max}, Min Load: ${min}`);
if (max - min <= 1) console.log("✅ Assignments are balanced within 1 room");
else console.log("⚠️ Balance could be better");
