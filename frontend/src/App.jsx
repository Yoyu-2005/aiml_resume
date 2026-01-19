import React, { useState } from 'react';
import ResumeUpload from './components/ResumeUpload';
import JobDescription from './components/JobDescription';
import Results from './components/Results';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

function App() {
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!files.length || !jobDescription) {
      setError("Please provide both job description and resumes.");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    const formData = new FormData();
    formData.append('job_description', jobDescription);
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await axios.post('http://localhost:8000/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600 mb-4">
            AI Resume Screener
          </h1>
          <p className="text-gray-400">
            Intelligent candidate ranking powered by LangChain & OpenAI
          </p>
        </header>

        <div className="space-y-8">
          <JobDescription value={jobDescription} onChange={setJobDescription} />
          <ResumeUpload files={files} setFiles={setFiles} />

          <div className="text-center">
            <button
              onClick={handleAnalyze}
              disabled={loading || !files.length || !jobDescription}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Analyze Candidates"
              )}
            </button>
            {error && <p className="text-red-400 mt-4">{error}</p>}
          </div>

          <Results results={results} />
        </div>
      </div>
    </div>
  );
}

export default App;
