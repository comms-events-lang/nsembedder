
import React, { useState, useMemo } from 'react';
import { Article, NewsletterSection, ImageKitConfig, LayoutType, GalleryMode } from './types';
import { parsePastedData } from './utils/parser';
import { generateHtmlEmbed } from './utils/generator';

const App: React.FC = () => {
  const [rawData, setRawData] = useState<string>('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [ikConfig, setIkConfig] = useState<ImageKitConfig>({
    width: 800,
    height: 500,
  });
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const sections = useMemo(() => {
    const grouped: Record<string, Article[]> = {};
    articles.forEach(art => {
      const sec = art.section || 'Event Highlights';
      if (!grouped[sec]) grouped[sec] = [];
      grouped[sec].push(art);
    });
    return Object.entries(grouped).map(([title, arts]) => ({
      title,
      articles: arts
    }));
  }, [articles]);

  const handlePaste = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (!value) return;
    
    setRawData(value);
    const parsed = parsePastedData(value);
    if (parsed.length > 0) {
      setArticles(prev => [...prev, ...parsed]);
      setTimeout(() => setRawData(''), 100);
    }
  };

  const updateArticle = (id: string, updates: Partial<Article>) => {
    setArticles(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const toggleCollapse = (id: string) => {
    setCollapsedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const updateArticleImageUrl = (articleId: string, index: number, url: string) => {
    setArticles(prev => prev.map(a => {
      if (a.id === articleId) {
        const newImages = [...a.images];
        newImages[index] = url;
        return { ...a, images: newImages };
      }
      return a;
    }));
  };

  const moveImage = (articleId: string, index: number, direction: 'up' | 'down') => {
    setArticles(prev => prev.map(a => {
      if (a.id === articleId) {
        const newImages = [...a.images];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex >= 0 && targetIndex < newImages.length) {
          [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
        }
        return { ...a, images: newImages };
      }
      return a;
    }));
  };

  const getNextUrlInSequence = (firstUrl: string, offset: number) => {
    const regex = /(\d+)(?!.*\d)/;
    const match = firstUrl.match(regex);
    if (!match) return firstUrl;
    
    const numStr = match[1];
    const nextNum = parseInt(numStr) + offset;
    const paddedNum = nextNum.toString().padStart(numStr.length, '0');
    
    const prefix = firstUrl.substring(0, match.index);
    const suffix = firstUrl.substring(match.index! + numStr.length);
    return `${prefix}${paddedNum}${suffix}`;
  };

  const setArticleImageCount = (articleId: string, count: number) => {
    setArticles(prev => prev.map(a => {
      if (a.id === articleId) {
        const newImages = [...a.images];
        const firstUrl = newImages[0];

        if (count > newImages.length) {
          for (let i = newImages.length; i < count; i++) {
            if (firstUrl && firstUrl.match(/(\d+)(?!.*\d)/)) {
              newImages.push(getNextUrlInSequence(firstUrl, i));
            } else {
              newImages.push('');
            }
          }
        } else {
          newImages.splice(count);
        }
        return { ...a, images: newImages };
      }
      return a;
    }));
  };

  const addArticle = () => {
    const newArt: Article = {
      id: `art-${Date.now()}`,
      section: 'Event Highlights',
      heading: '',
      body: '',
      images: [''],
      layout: '2-col',
      galleryMode: '1-gallery'
    };
    setArticles([...articles, newArt]);
  };

  const removeArticle = (id: string) => setArticles(articles.filter(a => a.id !== id));

  const generatedCode = useMemo(() => generateHtmlEmbed(sections, ikConfig), [sections, ikConfig]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-20 font-sans text-slate-900">
      <header className="bg-white border-b border-slate-200 p-4 sticky top-0 z-50 shadow-sm flex justify-between items-center px-8">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 text-white p-2 text-xs font-black uppercase tracking-tighter">NL-CMS</div>
          <h1 className="text-lg font-bold">Embed Tool</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCode(!showCode)} className="px-6 py-2 bg-slate-900 text-white font-bold rounded-sm text-sm uppercase tracking-widest transition-all hover:bg-slate-800">
            {showCode ? 'Edit' : 'Snippet'}
          </button>
          <button onClick={copyToClipboard} className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-sm text-sm uppercase tracking-widest transition-all hover:bg-indigo-500">
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </header>

      <main className="max-w-[1700px] mx-auto p-8 grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-5 space-y-8 overflow-y-auto max-h-[calc(100vh-140px)] pr-4 custom-scrollbar">
          
          <section className="bg-white p-6 border border-slate-200 rounded-sm shadow-sm">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">1. Import Sheet Data</h2>
            <textarea 
              value={rawData}
              onChange={handlePaste}
              placeholder="Paste Tab-Separated columns from Google Sheets..."
              className="w-full h-24 text-sm p-3 border border-slate-200 focus:border-indigo-500 outline-none bg-slate-50 font-mono"
            />
          </section>

          <section className="bg-white p-6 border border-slate-200 rounded-sm shadow-sm">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">2. Global Default Size</h2>
            <div className="grid grid-cols-2 gap-6">
              {[
                { label: 'Default Width', key: 'width' },
                { label: 'Default Height', key: 'height' },
              ].map(field => (
                <div key={field.key}>
                  <label className="text-[9px] font-bold text-slate-400 uppercase mb-1 block">{field.label}</label>
                  <input type="number" value={(ikConfig as any)[field.key]} onChange={e => setIkConfig({...ikConfig, [field.key]: +e.target.value})} className="w-full text-sm font-mono border-b border-slate-200 focus:border-indigo-500 outline-none p-1 bg-transparent" />
                </div>
              ))}
            </div>
          </section>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">3. Content Modules</h2>
              <button onClick={addArticle} className="text-[10px] bg-indigo-600 text-white px-3 py-1 font-bold uppercase hover:bg-indigo-500">+ Manual Add</button>
            </div>

            {articles.map((art, idx) => {
              const isCollapsed = collapsedIds.has(art.id);
              return (
                <div key={art.id} className="bg-white border border-slate-200 rounded-sm p-6 space-y-6 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2 cursor-pointer group" onClick={() => toggleCollapse(art.id)}>
                      <svg className={`w-3 h-3 text-slate-300 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                      <span className="text-xs font-black text-slate-400 uppercase group-hover:text-slate-600">Module #{idx + 1} {isCollapsed && art.heading && <span className="text-slate-300 normal-case font-medium ml-2">— {art.heading}</span>}</span>
                    </div>
                    <button onClick={() => removeArticle(art.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    </button>
                  </div>

                  {!isCollapsed && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Category</label>
                          <select 
                            value={art.section}
                            onChange={e => updateArticle(art.id, { section: e.target.value })}
                            className="text-sm p-2 border border-slate-200 rounded-sm outline-none bg-white"
                          >
                            <option value="Event Highlights">Event Highlights</option>
                            <option value="Announcements">Announcements</option>
                            <option value="Others">Others</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Heading</label>
                          <input type="text" placeholder="Heading" value={art.heading} onChange={e => updateArticle(art.id, { heading: e.target.value })} className="text-sm p-2 border border-slate-200 rounded-sm outline-none font-bold" />
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Content Body</label>
                        <textarea placeholder="Body Content" value={art.body} onChange={e => updateArticle(art.id, { body: e.target.value })} className="w-full text-sm p-2 border border-slate-200 rounded-sm outline-none h-20" />
                      </div>

                      <div className="bg-slate-50 p-4 border border-slate-100 space-y-4">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Image Assets</label>
                          <div className="flex gap-2 items-center">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Count</span>
                            <input type="number" min="1" value={art.images.length} onChange={e => setArticleImageCount(art.id, +e.target.value)} className="w-12 text-center text-xs font-bold border border-slate-200 p-1 bg-white" />
                          </div>
                        </div>
                        
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                          {art.images.map((img, iIdx) => (
                            <div key={iIdx} className="flex gap-3 items-start border-b border-slate-200 pb-3 last:border-0">
                              <div className="w-16 h-16 bg-slate-200 border border-slate-300 flex-shrink-0 overflow-hidden">
                                {img && <img src={img} className="w-full h-full object-cover" />}
                              </div>
                              <div className="flex-1 space-y-2">
                                <div className="flex gap-2 items-center">
                                  <input type="text" value={img} onChange={e => updateArticleImageUrl(art.id, iIdx, e.target.value)} placeholder="URL" className="flex-1 text-[11px] p-2 border border-slate-200 outline-none font-mono bg-white" />
                                  <div className="flex gap-1">
                                    <button onClick={() => moveImage(art.id, iIdx, 'up')} className="text-slate-300 hover:text-indigo-600"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"/></svg></button>
                                    <button onClick={() => moveImage(art.id, iIdx, 'down')} className="text-slate-300 hover:text-indigo-600"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg></button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Layout</label>
                          <select value={art.layout} onChange={e => updateArticle(art.id, { layout: e.target.value as LayoutType })} className="text-xs p-2 border border-slate-200 bg-white">
                            <option value="1-col">Full Width</option>
                            <option value="2-col">Half Width</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Mode</label>
                          <select disabled={art.layout !== '1-col'} value={art.galleryMode} onChange={e => updateArticle(art.id, { galleryMode: e.target.value as GalleryMode })} className="text-xs p-2 border border-slate-200 bg-white">
                            <option value="1-gallery">Slider Only</option>
                            <option value="split-video">Split (Slider + Video)</option>
                          </select>
                        </div>
                      </div>

                      {art.layout === '1-col' && art.galleryMode === '1-gallery' && (
                        <div className="bg-indigo-50 p-4 border border-indigo-100 grid grid-cols-2 gap-4 rounded-sm">
                          <div className="col-span-2 text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Override Dimensions</div>
                          <div>
                            <label className="text-[9px] font-bold text-indigo-300 uppercase block mb-1">Width</label>
                            <input 
                              type="number" 
                              value={art.customDimensions?.width || ikConfig.width} 
                              onChange={e => updateArticle(art.id, { customDimensions: { width: +e.target.value, height: art.customDimensions?.height || ikConfig.height } })} 
                              className="w-full text-xs p-2 bg-white border border-indigo-100 outline-none" 
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-indigo-300 uppercase block mb-1">Height</label>
                            <input 
                              type="number" 
                              value={art.customDimensions?.height || ikConfig.height} 
                              onChange={e => updateArticle(art.id, { customDimensions: { width: art.customDimensions?.width || ikConfig.width, height: +e.target.value } })} 
                              className="w-full text-xs p-2 bg-white border border-indigo-100 outline-none" 
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-7">
          <div className="sticky top-[100px] h-[calc(100vh-140px)] flex flex-col bg-white border border-slate-200 shadow-xl overflow-hidden rounded-sm">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white z-10">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{showCode ? 'Output Snippet' : 'Visual Preview'}</span>
            </div>
            <div className="flex-1 overflow-auto bg-slate-50 p-10 custom-scrollbar">
              {showCode ? (
                <textarea readOnly value={generatedCode} className="w-full h-full bg-slate-900 text-indigo-300 font-mono text-[11px] p-6 outline-none resize-none leading-relaxed border-0" />
              ) : (
                <div className="mx-auto bg-white min-h-full" style={{ maxWidth: '1000px' }}>
                  {articles.length === 0 ? (
                    <div className="py-40 text-center opacity-20"><p className="text-xl font-black uppercase tracking-widest">No Content Added</p></div>
                  ) : (
                    <div key={JSON.stringify(articles) + JSON.stringify(ikConfig)} dangerouslySetInnerHTML={{ __html: generatedCode }} />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-in {
          animation: fade-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
