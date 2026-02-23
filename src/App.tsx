/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { ImageUpload } from './components/ImageUpload';
import { SettingsPanel, ModelSettings } from './components/SettingsPanel';
import { AnalysisResult } from './components/AnalysisResult';
import { Send, AlertCircle } from 'lucide-react';

// Initialize Gemini Client
// Note: In a real app, we might want to lazy load this or handle missing keys better
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [settings, setSettings] = useState<ModelSettings>({
    temperature: 0.4, // Default to slightly focused
    topK: 40,
    topP: 0.95
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ extracted: string; analysis: string } | null>(null);

  const handleSubmit = async () => {
    if (!image) {
      setError("Please upload an image first.");
      return;
    }
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Prepare image data
      // Remove data:image/png;base64, prefix
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];

      // We want structured output: Extracted Text and Analysis
      // We can use responseSchema for this to ensure strict JSON
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-latest',
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Data
                }
              },
              {
                text: `Analyze this image. 
                
                Task 1: Extract all visible text and describe any diagrams, charts, or visual elements in detail.
                Task 2: Answer the following user prompt based on the image and your extraction: "${prompt}"
                
                Return the result as a JSON object with two fields:
                - "extractedContent": A detailed string containing the OCR text and visual descriptions.
                - "analysis": Your direct answer to the user's prompt.`
              }
            ]
          }
        ],
        config: {
          temperature: settings.temperature,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              extractedContent: {
                type: Type.STRING,
                description: "The raw text extracted from the image and description of visual elements."
              },
              analysis: {
                type: Type.STRING,
                description: "The answer to the user's prompt based on the image."
              }
            },
            required: ["extractedContent", "analysis"]
          }
        }
      });

      const responseText = response.text;
      if (responseText) {
        const parsed = JSON.parse(responseText);
        setResult({
          extracted: parsed.extractedContent,
          analysis: parsed.analysis
        });
      } else {
        throw new Error("No response from AI");
      }

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An error occurred while analyzing the image.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-gray-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-3">
            Image Analyst
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload an image, ask a question, and get detailed analysis with text extraction.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Input */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Input</h2>
              <ImageUpload 
                selectedImage={image} 
                onImageSelect={(img) => {
                  setImage(img);
                  setError(null);
                }} 
              />
            </section>

            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Configuration</h2>
              <SettingsPanel settings={settings} onSettingsChange={setSettings} />
            </section>
          </div>

          {/* Right Column: Prompt & Output */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
               <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Prompt</h2>
               <div className="space-y-4">
                 <textarea
                   value={prompt}
                   onChange={(e) => setPrompt(e.target.value)}
                   placeholder="Example: Explain the diagram in this image and summarize the key points."
                   className="w-full min-h-[120px] p-4 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-y text-base"
                 />
                 
                 {error && (
                   <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                     <AlertCircle className="w-4 h-4" />
                     {error}
                   </div>
                 )}

                 <button
                   onClick={handleSubmit}
                   disabled={isLoading || !image || !prompt.trim()}
                   className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                 >
                   {isLoading ? (
                     <>Processing...</>
                   ) : (
                     <>
                       <Send className="w-4 h-4" />
                       Analyze Image
                     </>
                   )}
                 </button>
               </div>
            </section>

            {(result || isLoading) && (
              <section>
                 <AnalysisResult 
                   extractedText={result?.extracted || ''} 
                   analysis={result?.analysis || ''} 
                   isLoading={isLoading} 
                 />
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

