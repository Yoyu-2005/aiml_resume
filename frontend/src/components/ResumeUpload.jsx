import React from 'react';
import { Upload, FileText, X } from 'lucide-react';

const ResumeUpload = ({ files, setFiles }) => {
    const onDrop = (e) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files);
        setFiles((prev) => [...prev, ...droppedFiles]);
    };

    const removeFile = (index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <div
                onDrop={onDrop}
                onDragOver={(e) => e.preventDefault()}
                className="relative border-2 border-dashed border-blue-400/50 rounded-xl p-8 text-center hover:bg-blue-500/5 transition-colors cursor-pointer glass-panel"
            >
                <Upload className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Drop resumes here</h3>
                <p className="text-gray-400">or click to upload (PDF, DOCX)</p>
                <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => setFiles((prev) => [...prev, ...Array.from(e.target.files)])}
                    id="file-upload"
                />
                <label htmlFor="file-upload" className="absolute inset-0 cursor-pointer"></label>
            </div>

            {files.length > 0 && (
                <div className="mt-6 space-y-2">
                    {files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                            <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-blue-400" />
                                <span className="text-sm">{file.name}</span>
                            </div>
                            <button
                                onClick={() => removeFile(index)}
                                className="p-1 hover:bg-red-500/20 rounded-full text-gray-400 hover:text-red-400 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ResumeUpload;
