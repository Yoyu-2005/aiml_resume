import React from 'react';
import { CheckCircle, XCircle, Award } from 'lucide-react';

const Results = ({ results }) => {
    if (!results) return null;

    return (
        <div className="w-full max-w-4xl mx-auto mt-12 space-y-6">
            <h2 className="text-2xl font-bold mb-6">Analysis Results</h2>

            {results.candidates.map((candidate, index) => (
                <div
                    key={index}
                    className="glass-panel p-6 hover:bg-white/10 transition-colors"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-xl font-semibold flex items-center gap-2">
                                {candidate.name}
                                {index === 0 && <Award className="text-yellow-400 w-5 h-5" />}
                            </h3>
                            <p className="text-sm text-gray-400">{candidate.filename}</p>
                        </div>
                        <div className={`
              px-4 py-2 rounded-full font-bold text-lg
              ${candidate.score >= 80 ? 'bg-green-500/20 text-green-400' :
                                candidate.score >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                                    'bg-red-500/20 text-red-400'}
            `}>
                            {candidate.score}% Match
                        </div>
                    </div>

                    <p className="text-gray-300 mb-4">{candidate.summary}</p>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <h4 className="text-sm font-semibold text-green-400 mb-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" /> Matching Skills
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {candidate.skills_match.map((skill, i) => (
                                    <span key={i} className="px-2 py-1 bg-green-500/10 rounded text-xs text-green-300">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-red-400 mb-2 flex items-center gap-2">
                                <XCircle className="w-4 h-4" /> Missing Skills
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {candidate.missing_skills.map((skill, i) => (
                                    <span key={i} className="px-2 py-1 bg-red-500/10 rounded text-xs text-red-300">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Results;
