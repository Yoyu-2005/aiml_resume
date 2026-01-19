import React from 'react';

const JobDescription = ({ value, onChange }) => {
    return (
        <div className="w-full max-w-2xl mx-auto">
            <label className="block text-sm font-medium text-gray-300 mb-2">
                Job Description
            </label>
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Paste the job description here..."
                className="w-full h-48 p-4 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-white placeholder-gray-500 glass-panel"
            />
        </div>
    );
};

export default JobDescription;
