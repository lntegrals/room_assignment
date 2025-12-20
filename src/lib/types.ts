export type RoomEntry = {
    room: number;
    doctor?: string;
    procedure?: string;
    rawLine?: string; // Debugging
    confidence?: number;
    category?: "knee" | "hip" | "shoulder" | "spine" | "ankle" | "other" | "unknown";
    weight: number;
};

export type Rule =
    | { kind: "doctor"; doctor: string; therapistName: string }
    | { kind: "category"; category: RoomEntry["category"]; therapistName: string }
    | { kind: "room"; room: number; therapistName: string };

export type Assignment = Record<string, number[]>;
