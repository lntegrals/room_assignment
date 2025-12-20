import type { Assignment, RoomEntry, Rule } from './types';

export function autoAssignRooms(
    rooms: RoomEntry[],
    activeTherapists: string[],
    rules: Rule[] = []
): Assignment {
    // 1. Initialize assignment structure
    const assignment: Assignment = {};
    const therapistStats: Record<string, { count: number; weight: number }> = {};

    activeTherapists.forEach(pt => {
        assignment[pt] = [];
        therapistStats[pt] = { count: 0, weight: 0.0 };
    });

    if (activeTherapists.length === 0) return assignment;

    // 2. Separate rooms into 'Managed by Rules' and 'Free Pool'
    const freePool: RoomEntry[] = [];

    // Helper to assign
    const assign = (room: RoomEntry, pt: string) => {
        if (!assignment[pt]) return; // stats tracked for active only
        assignment[pt].push(room.room);
        therapistStats[pt].count++;
        therapistStats[pt].weight += room.weight;
    };

    rooms.forEach(room => {
        let assignedByRule = false;

        // Check Rules
        for (const rule of rules) {
            if (!activeTherapists.includes(rule.therapistName)) continue; // Rule ignores inactive PTs

            if (rule.kind === 'room' && rule.room === room.room) {
                assign(room, rule.therapistName);
                assignedByRule = true;
                break;
            }
            if (rule.kind === 'doctor' && rule.doctor && room.doctor === rule.doctor) {
                assign(room, rule.therapistName);
                assignedByRule = true;
                break;
            }
            if (rule.kind === 'category' && rule.category && room.category === rule.category) {
                assign(room, rule.therapistName);
                assignedByRule = true;
                break;
            }
        }

        if (!assignedByRule) {
            freePool.push(room);
        }
    });

    // 3. Sort Free Pool by Weight DESC (Greedy approach for bin packing)
    freePool.sort((a, b) => b.weight - a.weight);

    // 4. Distribute
    freePool.forEach(room => {
        // Find PT with lowest current weight
        // Tie-break: lowest count
        let candidate = activeTherapists[0];

        for (const pt of activeTherapists) {
            const currentStats = therapistStats[pt];
            const candidateStats = therapistStats[candidate];

            if (currentStats.weight < candidateStats.weight) {
                candidate = pt;
            } else if (Math.abs(currentStats.weight - candidateStats.weight) < 0.1) {
                // Weights approx equal, check count
                if (currentStats.count < candidateStats.count) {
                    candidate = pt;
                }
            }
        }

        assign(room, candidate);
    });

    return assignment;
}
