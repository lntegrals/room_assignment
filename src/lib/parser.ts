import type { RoomEntry } from './types';

// Keywords to help classify surgeries
const CATEGORY_KEYWORDS: Record<string, RoomEntry['category']> = {
    'Fusion': 'spine',
    'Lami': 'spine',
    'Spine': 'spine',
    'TKA': 'knee',
    'Knee': 'knee',
    'THA': 'hip',
    'Hip': 'hip',
    'TSA': 'shoulder',
    'Shoulder': 'shoulder',
    'Ankle': 'ankle',
    'Revision': 'other' // Revisions are complex/heavy
};

// Weights for balancing (Tune these!)
const WEIGHTS: Record<string, number> = {
    'spine': 3.0,
    'other': 2.5, // Revisions often fall here
    'ankle': 2.0,
    'hip': 1.5,
    'knee': 1.5,
    'shoulder': 1.5,
    'unknown': 1.0
};

// Heuristic set of known doctors (can grow)
const KNOWN_DOCTORS = [
    'Stueve', 'Peer', 'TJ', 'Cook', 'Barnthouse',
    'Mark', 'Vandenberghe', 'Ting', 'Halloran',
    'Koreckij', 'Nash', 'Pappas', 'Broadle', 'Wolverton'
];

export function parseScheduleText(text: string): RoomEntry[] {
    const lines = text.split('\n');
    const entries: RoomEntry[] = [];

    for (const line of lines) {
        const cleanLine = line.trim();
        if (!cleanLine) continue;

        // Strategy 1: Look for lines that start with a number 10-50
        // Regex: ^(1[0-9]|[2-4][0-9]|50)\b
        // Also might have noise like "Room 10" or ". 10"
        const roomMatch = cleanLine.match(/^(?:Room\s*|[.\-|]\s*)?(\d{2})\b/i);

        if (roomMatch) {
            const roomNum = parseInt(roomMatch[1], 10);
            if (roomNum < 10 || roomNum > 60) continue; // Out of bounds for this facility
            if (roomNum % 2 !== 0) continue; // Usually even rooms? The sheet shows evens.

            // Extract Doctor
            let doctor = undefined;
            for (const doc of KNOWN_DOCTORS) {
                if (cleanLine.toLowerCase().includes(doc.toLowerCase())) {
                    doctor = doc;
                    break;
                }
            }

            // Extract Procedure (everything else roughly)
            // We'll look for known keywords to identify it
            let procedure = "Unknown";
            let category: RoomEntry['category'] = "unknown";

            // Simple keyword search for category
            for (const [key, cat] of Object.entries(CATEGORY_KEYWORDS)) {
                if (cleanLine.toLowerCase().includes(key.toLowerCase())) {
                    category = cat;
                    // Try to grab the snippet around it? 
                    // For now, let's just claim the whole line minus known bits is the "procedure" 
                    // or just use the extracted keywords as the procedure summary for privacy.
                    procedure = cleanLine.replace(/\d+/, '').replace(doctor || '', '').trim();
                    // Clean up punctuation
                    procedure = procedure.replace(/[^a-zA-Z\s]/g, ' ').replace(/\s+/g, ' ').trim();
                    break;
                }
            }

            // If we didn't find a category, default to unknown
            // Determine weight
            const weight = WEIGHTS[category || 'unknown'] || 1.0;

            // Extra weight for "Revision" if not already captured
            if (cleanLine.toLowerCase().includes('revision')) {
                // bump weight
                // If it was already caught as 'other' it's 2.5, maybe bump to 3.0?
            }

            entries.push({
                room: roomNum,
                doctor,
                procedure, // This might still contain snippets of names if we aren't careful, but we are avoiding the "Patient Name" column by not reading column 2 specifically (we are regexing the whole line).
                // Wait, if the line is "10  Doe, John  Stueve  R Reverse TSA ...", regexing the whole line keeps "Doe, John".
                // We MUST filter out parts that look like names OR just reconstruct "Procedure" from known tokens.
                // SAFETY: Let's ONLY set procedure to the detected keywords + Side (L/R) to be safe.
                category,
                weight,
                rawLine: cleanLine
            });
        }
    }

    // Safety Pass: Sanitize Procedure
    // We replace the loose "procedure" string with a reconstructed safe one
    return entries.map(e => {
        const safeDesc = [];
        const lowerRaw = e.rawLine?.toLowerCase() || '';

        if (lowerRaw.includes(' r ') || lowerRaw.startsWith('r ') || lowerRaw.includes(' right ')) safeDesc.push('R');
        if (lowerRaw.includes(' l ') || lowerRaw.startsWith('l ') || lowerRaw.includes(' left ')) safeDesc.push('L');

        if (e.category && e.category !== 'unknown') {
            // Map category back to a display string? Or looking for specific Procedure tokens again?
            // Let's use the keywords found in the raw line
            for (const key of Object.keys(CATEGORY_KEYWORDS)) {
                if (lowerRaw.includes(key.toLowerCase())) {
                    safeDesc.push(key);
                }
            }
        } else {
            safeDesc.push('Procedure');
        }

        return {
            ...e,
            procedure: [...new Set(safeDesc)].join(' ') || 'Unknown' // Dedupe
        };
    }).sort((a, b) => a.room - b.room);
}
