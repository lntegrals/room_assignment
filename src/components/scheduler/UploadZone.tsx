import { useState } from 'react';
import { Camera, RefreshCw, AlertCircle } from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { parseScheduleText } from '../../lib/parser';
import type { RoomEntry } from '../../lib/types';
import { cn } from '../../lib/utils';

interface UploadZoneProps {
    onParsed: (rooms: RoomEntry[]) => void;
}

export function UploadZone({ onParsed }: UploadZoneProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const processImage = async (file: File) => {
        setIsProcessing(true);
        setStatus('Initializing OCR engine...');
        setProgress(0);
        setError(null);

        try {
            const worker = await createWorker('eng', 1, {
                logger: m => {
                    if (m.status === 'recognizing text') {
                        setProgress(Math.floor(m.progress * 100));
                        setStatus(`Scanning text... ${Math.floor(m.progress * 100)}%`);
                    } else {
                        setStatus(m.status);
                    }
                }
            });

            setStatus('Recognizing...');
            const { data: { text } } = await worker.recognize(file);

            setStatus('Parsing schedule...');
            await worker.terminate();

            console.log("OCR Raw Text:", text); // Debugging
            const parsed = parseScheduleText(text);

            if (parsed.length === 0) {
                setError("No rooms found in image. Please try a clearer photo or ensure room numbers (10-42) are visible.");
                setIsProcessing(false);
                return;
            }

            onParsed(parsed);
        } catch (e) {
            console.error(e);
            setError("Failed to process image. check console.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processImage(e.target.files[0]);
        }
    };

    return (
        <div className="w-full">
            <div className={cn(
                "border-2 border-dashed rounded-xl p-8 transition-colors text-center relative overflow-hidden",
                isProcessing ? "border-teal-400 bg-teal-50" : "border-slate-300 hover:border-teal-500 hover:bg-slate-50",
                error ? "border-red-300 bg-red-50" : ""
            )}>

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFile}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-wait"
                    disabled={isProcessing}
                />

                {isProcessing ? (
                    <div className="flex flex-col items-center justify-center space-y-4">
                        <RefreshCw className="w-10 h-10 text-teal-600 animate-spin" />
                        <div>
                            <p className="font-semibold text-teal-800">{status}</p>
                            <div className="w-64 h-2 bg-teal-200 rounded-full mt-2 overflow-hidden">
                                <div
                                    className="h-full bg-teal-500 transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center space-y-3">
                        {error ? (
                            <AlertCircle className="w-10 h-10 text-red-500" />
                        ) : (
                            <Camera className="w-10 h-10 text-slate-400" />
                        )}

                        <div className="space-y-1">
                            <h3 className="text-lg font-medium text-slate-700">
                                {error ? "Recognition Failed" : "Upload Schedule Photo"}
                            </h3>
                            <p className="text-sm text-slate-500 max-w-sm mx-auto">
                                {error ? error : "Drag & drop or click to take a photo of the printed sheet. Ensure good lighting and readable text."}
                            </p>
                        </div>

                        {!error && (
                            <button className="bg-white text-slate-600 px-4 py-2 rounded-md border border-slate-200 shadow-sm text-sm font-medium">
                                Browse Files
                            </button>
                        )}
                    </div>
                )}
            </div>
            {error && (
                <div className="mt-4 text-center">
                    <button
                        onClick={() => setError(null)}
                        className="text-sm text-slate-500 hover:text-slate-800 underline"
                    >
                        Try again
                    </button>
                </div>
            )}
        </div>
    );
}
