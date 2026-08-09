import { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Send, Upload, FileText } from 'lucide-react';

export default function ChatInterface() {
  const { getToken } = useAuth();
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: string, content: string}[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("http://localhost:8080/api/documents/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      
      if(res.ok) {
        alert("Document ingested successfully!");
        setSelectedFile(null);
      } else {
        alert("Failed to upload document.");
      }
    } catch (e) {
      console.error(e);
      alert("Error uploading document.");
    } finally {
      setUploading(false);
    }
  };

  const askQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!question.trim()) return;

    const userQ = question;
    setQuestion("");
    setChatHistory(prev => [...prev, { role: 'user', content: userQ }]);
    setLoading(true);

    try {
      const token = await getToken();
      const res = await fetch("http://localhost:8080/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ question: userQ })
      });
      const data = await res.json();
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.answer || "Error processing request." }]);
    } catch(e) {
      console.error(e);
      setChatHistory(prev => [...prev, { role: 'assistant', content: "Failed to connect to backend." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full max-w-7xl mx-auto overflow-hidden">
      
      {/* LEFT PANE: Chat */}
      <div className="flex-1 flex flex-col border-r border-slate-200 bg-white">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <h2 className="font-semibold text-slate-700">RFP Assistant</h2>
          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">Multi-Agent Active</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {chatHistory.length === 0 ? (
            <div className="text-center text-slate-400 mt-20">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Upload a document and ask a compliance question to begin.</p>
            </div>
          ) : (
            chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-xl shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-50 text-slate-800 border border-slate-200 rounded-bl-none'}`}>
                  {msg.content.split('\n').map((line, idx) => (
                    <p key={idx} className="mb-2 last:mb-0">{line}</p>
                  ))}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-4 rounded-xl bg-slate-50 border border-slate-200 rounded-bl-none text-slate-500 flex space-x-2 items-center">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                <span className="ml-2 text-sm">Agents evaluating...</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-white border-t border-slate-200">
          <form onSubmit={askQuestion} className="flex gap-2">
            <input 
              type="text" 
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="E.g., Does our platform encrypt data at rest using AES-256?"
              className="flex-1 border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !question.trim()} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center min-w-[60px]">
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT PANE: Knowledge Base */}
      <div className="w-1/3 min-w-[300px] bg-slate-50 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-700">Knowledge Base</h2>
          <p className="text-xs text-slate-500 mt-1">Data is isolated to your tenant ID.</p>
        </div>
        <div className="p-6">
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm text-center">
            <Upload className="w-10 h-10 mx-auto text-blue-500 mb-3" />
            <h3 className="font-medium text-slate-800 mb-1">Upload Policy / RFP</h3>
            <p className="text-xs text-slate-500 mb-4">PDF, up to 10MB</p>
            <input 
              type="file" 
              accept=".pdf" 
              onChange={e => setSelectedFile(e.target.files?.[0] || null)}
              className="hidden" 
              id="file-upload" 
            />
            <label htmlFor="file-upload" className="cursor-pointer block w-full border border-slate-300 rounded-md py-2 text-sm font-medium hover:bg-slate-50 transition-colors mb-3">
              {selectedFile ? selectedFile.name : "Select File"}
            </label>
            <button 
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-md py-2 text-sm font-medium transition-colors disabled:opacity-50"
            >
              {uploading ? "Ingesting & Embedding..." : "Upload & Ingest"}
            </button>
          </div>
          
          <div className="mt-8">
             <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">Recent Citations</h3>
             <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-lg p-4">
                Ask a question to see extracted source context here.
             </div>
          </div>
        </div>
      </div>

    </div>
  )
}
