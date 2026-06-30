// app/page.tsx
'use client';
import { useState } from 'react';

export default function RoamerDashboard() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResults(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.error) setError(data.error);
      else setResults(data);
    } catch (err) {
      setError("Failed to communicate with the ROAMER backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-[#0f172a] antialiased">
      {/* Top Navigation / Brand */}
      <nav className="border-b border-slate-200 bg-white py-5 px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-3 w-3 rounded-full bg-emerald-600 animate-pulse" />
            <span className="font-mono text-sm tracking-wider uppercase text-slate-500 font-semibold">Rubber Leaf Inference Pipeline</span>
          </div>
          <span className="text-xs font-mono bg-slate-100 px-2.5 py-1 rounded text-slate-600 border border-slate-200">v2.1-Edge</span>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-8">
        {/* Main Control Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 md:p-8 transition-all hover:shadow-md">
          <div className="max-w-xl mx-auto text-center space-y-4">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Autonomous Plant Disease Inspection</h1>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">Upload a target leaf image to run real-time background extraction, neural diagnosis, and attention mapping.</p>
            
            <div className="pt-2">
              <label className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-100 hover:border-slate-400 transition-all">
                <span>Choose leaf photo</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
          </div>

          {previewUrl && (
            <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col items-center">
              <div className="relative rounded-xl overflow-hidden bg-slate-50 border border-slate-200 max-h-72 aspect-video flex items-center justify-center shadow-inner">
                <img src={previewUrl} alt="Preview" className="max-h-72 w-full object-contain" />
              </div>
              <button 
                onClick={handleAnalyze} 
                disabled={loading}
                className={`mt-6 px-10 py-3 rounded-xl font-semibold text-sm tracking-wide text-white transition-all shadow-sm ${loading ? 'bg-slate-400 cursor-not-allowed shadow-none' : 'bg-slate-900 hover:bg-slate-800 hover:shadow'}`}
              >
                {loading ? 'Evaluating Leaf Classification...' : 'Analyze Photo'}
              </button>
            </div>
          )}

          {error && (
            <div className="mt-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl font-medium text-center">
              {error}
            </div>
          )}
        </div>

        {/* Unified Dashboard Output */}
        {results && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Column 1 & 2: Diagnostic Information and Quantifications */}
            <div className="lg:col-span-2 space-y-8">
              {/* Classification Summary Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 grid grid-cols-2 gap-6">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block font-bold mb-1">Predicted Pathology</span>
                  <span className="text-2xl font-bold tracking-tight text-slate-900 capitalize">{results.diagnosis}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block font-bold mb-1">Pipeline Certainty</span>
                  <span className="text-2xl font-bold tracking-tight text-emerald-600">{results.confidence}%</span>
                </div>
              </div>

              {/* Severity Metrics Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
                <h2 className="text-sm font-mono uppercase tracking-widest text-slate-400 font-bold">Severity Quantification Breakdown</h2>
                
                {results.severity_final === null ? (
                  <p className="text-sm font-medium text-slate-500 italic bg-slate-50 p-4 rounded-xl border border-slate-100">
                    Pathology type excluded from automated surface quantification computations.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {/* Color Index */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-600">Pure HSV Color Index</span>
                        <span className="font-mono text-slate-900 font-bold">{results.severity_color}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${results.severity_color}%` }} />
                      </div>
                    </div>

                    {/* Grad-CAM Coarse */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-600">Grad-CAM Spatial Region ROI Gating</span>
                        <span className="font-mono text-slate-900 font-bold">{results.severity_gradcam}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${results.severity_gradcam}%` }} />
                      </div>
                    </div>

                    {/* Hybrid Guided (Final) */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-slate-900">Hybrid Guided Evaluation (Integrated Score)</span>
                        <span className="font-mono text-emerald-600">{results.severity_final}%</span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${results.severity_final}%` }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Column 3: Visual Verification Payload Stack */}
            <div className="space-y-8 lg:col-span-1">
              {/* YOLO Segmented Image */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col">
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block font-bold mb-3">Stage 1: Background Suppression</span>
                <div className="rounded-xl overflow-hidden border border-slate-100 bg-slate-950 aspect-square">
                  <img src={`data:image/jpeg;base64,${results.segmented_image}`} alt="Segmented Payload" className="w-full h-full object-cover" />
                </div>
              </div>

              {/* XAI Image */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col">
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block font-bold mb-3">Stage 2: Morphological Attention</span>
                <div className="rounded-xl overflow-hidden border border-slate-100 bg-slate-50 aspect-square">
                  <img src={`data:image/jpeg;base64,${results.xai_image}`} alt="XAI Feature Map" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </main>
  );
}