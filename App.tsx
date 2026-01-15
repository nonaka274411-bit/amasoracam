
import React, { useState, useEffect } from 'react';
import { AppState, ProcessingResult } from './types';
import CameraView from './components/CameraView';
import { processImageSwap } from './services/geminiService';
import { Download, Share2, ArrowLeft, AlertCircle, Camera, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.START);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleCapture = async (imageData: string) => {
    setState(AppState.PROCESSING);
    try {
      const generatedUrl = await processImageSwap(imageData);
      setResult({
        imageUrl: generatedUrl,
        originalCapture: imageData
      });
      setState(AppState.RESULT);
    } catch (err) {
      console.error(err);
      setErrorMsg('生成に失敗しました。もう一度お試しください。');
      setState(AppState.ERROR);
    }
  };

  const reset = () => {
    setState(AppState.START);
    setResult(null);
    setErrorMsg('');
  };

  const startCamera = () => {
    setState(AppState.CAMERA);
  };

  const downloadImage = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result.imageUrl;
    link.download = `fuji-swap-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (state === AppState.CAMERA) {
    return <CameraView onCapture={handleCapture} onCancel={reset} />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans overflow-auto">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-red-500 blur-[150px] rounded-full"></div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen p-6">
        
        {/* Splash / Start Screen */}
        {state === AppState.START && (
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in duration-700">
            <div className="mb-8 p-4 bg-white/10 rounded-3xl backdrop-blur-xl border border-white/20 shadow-2xl">
              <img 
                src="https://picsum.photos/seed/fuji/600/600" 
                alt="Fuji Reference" 
                className="w-48 h-48 object-cover rounded-2xl shadow-inner"
              />
            </div>
            <h1 className="text-4xl font-black mb-4 tracking-tighter">
              FUJI <span className="text-red-500">SWAP</span> AI
            </h1>
            <p className="text-zinc-400 mb-12 max-w-xs leading-relaxed">
              あなたの写真を撮って、富士山の絶景の中へワープしましょう。
            </p>
            <button 
              onClick={startCamera}
              className="group relative w-full max-w-xs py-5 bg-white text-black font-bold rounded-2xl overflow-hidden active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.3)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-red-400 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="flex items-center justify-center gap-3">
                <Camera size={24} />
                <span>撮影をはじめる</span>
              </div>
            </button>
          </div>
        )}

        {/* Processing Screen */}
        {state === AppState.PROCESSING && (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div className="relative mb-12">
              <div className="w-64 h-64 rounded-3xl overflow-hidden border border-white/20 bg-zinc-900 shadow-2xl relative">
                <img 
                   src="https://picsum.photos/seed/loading/640/640" 
                   className="w-full h-full object-cover grayscale opacity-30" 
                   alt="Loading background"
                />
                <div className="absolute inset-0 bg-blue-500/20 scan-line h-1 border-b-2 border-blue-400 w-full shadow-[0_0_15px_rgba(96,165,250,0.8)]"></div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-blue-600 p-4 rounded-2xl shadow-xl">
                <Loader2 className="animate-spin text-white" size={32} />
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-3">AIが生成中...</h2>
            <p className="text-zinc-400 max-w-[250px] animate-pulse">
              富士山と鳥居の風景に合わせて、あなたの姿を合成しています。
            </p>
          </div>
        )}

        {/* Result Screen */}
        {state === AppState.RESULT && result && (
          <div className="flex-1 flex flex-col items-center pt-4 animate-in slide-in-from-bottom duration-500">
            <div className="flex items-center justify-between w-full mb-6">
              <button onClick={reset} className="p-3 bg-white/10 rounded-2xl border border-white/10">
                <ArrowLeft size={20} />
              </button>
              <h2 className="text-lg font-bold">完成!</h2>
              <div className="w-12" />
            </div>

            <div className="w-full aspect-square rounded-3xl overflow-hidden shadow-2xl border border-white/20 mb-8 bg-zinc-900 group relative">
              <img 
                src={result.imageUrl} 
                alt="AI Result" 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 right-4 opacity-70">
                <span className="bg-black/50 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest border border-white/10 uppercase">
                  Generated by Gemini 2.5
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
              <button 
                onClick={downloadImage}
                className="flex items-center justify-center gap-2 py-4 bg-white/10 hover:bg-white/20 rounded-2xl border border-white/10 transition-colors"
              >
                <Download size={20} />
                <span className="font-bold">保存</span>
              </button>
              <button 
                onClick={reset}
                className="flex items-center justify-center gap-2 py-4 bg-white text-black rounded-2xl font-bold shadow-lg hover:bg-zinc-200 transition-colors"
              >
                <Camera size={20} />
                <span>撮り直す</span>
              </button>
            </div>

            <div className="mt-8 flex items-center justify-center">
              <button className="flex items-center gap-2 text-zinc-500 text-sm py-2 px-4 rounded-full border border-white/5 bg-white/5 active:scale-95 transition-transform">
                <Share2 size={16} />
                <span>友達にシェアする</span>
              </button>
            </div>
          </div>
        )}

        {/* Error Screen */}
        {state === AppState.ERROR && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="mb-6 p-6 bg-red-500/20 rounded-full border border-red-500/30">
              <AlertCircle size={48} className="text-red-500" />
            </div>
            <h2 className="text-2xl font-bold mb-4">おっと！問題が発生しました</h2>
            <p className="text-zinc-400 mb-8">{errorMsg}</p>
            <button 
              onClick={reset}
              className="w-full max-w-xs py-4 bg-white text-black font-bold rounded-2xl"
            >
              ホームに戻る
            </button>
          </div>
        )}

        {/* Footer info (only on Start/Result) */}
        {(state === AppState.START || state === AppState.RESULT) && (
          <div className="mt-auto py-4 text-center">
            <p className="text-[10px] text-zinc-600 font-mono tracking-widest uppercase">
              Powered by Google Gemini & React
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
