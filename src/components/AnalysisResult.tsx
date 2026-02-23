import ReactMarkdown from 'react-markdown';
import { FileText, Sparkles, Loader2 } from 'lucide-react';

interface AnalysisResultProps {
  extractedText: string;
  analysis: string;
  isLoading: boolean;
}

export function AnalysisResult({ extractedText, analysis, isLoading }: AnalysisResultProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500 animate-pulse">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-600" />
        <p>Analyzing image content...</p>
      </div>
    );
  }

  if (!extractedText && !analysis) return null;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Extracted Content Section */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-600" />
          <h3 className="font-medium text-gray-900">Extracted Content</h3>
        </div>
        <div className="p-6 bg-gray-50/50 max-h-96 overflow-y-auto">
          <div className="prose prose-sm max-w-none text-gray-700 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {extractedText || "No text detected."}
          </div>
        </div>
      </div>

      {/* Analysis Section */}
      <div className="bg-white rounded-xl border border-indigo-100 overflow-hidden shadow-md ring-1 ring-indigo-50">
        <div className="bg-indigo-50/50 px-4 py-3 border-b border-indigo-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <h3 className="font-medium text-gray-900">AI Analysis</h3>
        </div>
        <div className="p-6">
          <div className="prose prose-indigo max-w-none text-gray-800">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
