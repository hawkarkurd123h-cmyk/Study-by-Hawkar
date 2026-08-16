import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, Volume2 } from 'lucide-react';
import type { VocabItem } from '../data/vocabulary';
import type { LearningState } from '../types/common';
import { getDailyIndices } from '../lib/daily';

type Props = {
  learning: LearningState;
  setLearning: React.Dispatch<React.SetStateAction<LearningState>>;
  readAloud: (text: string) => void;
  awardActivity: (id: string, minutes: number, xp: number) => void;
  vocabularyWords: VocabItem[];
  categories: string[];
};

export default function Vocabulary({ learning, setLearning, readAloud, awardActivity, vocabularyWords, categories }: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [levelGroup, setLevelGroup] = useState<'All' | 'A2-B1' | 'B1-B2' | 'B2-C1'>('All');
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [mode, setMode] = useState<'en-en'|'ku-en'>('en-en');

  const dailyCount = 12;
  const dailyIndices = getDailyIndices(vocabularyWords.length, dailyCount);
  const dailyPool = useMemo(() => dailyIndices.map((i) => vocabularyWords[i % vocabularyWords.length]), [vocabularyWords, dailyIndices]);

  const filtered = useMemo(() => {
    const pool = dailyPool.length ? dailyPool : vocabularyWords;
    return pool.filter((w) => {
      if (category !== 'All' && w.category !== category) return false;
      if (levelGroup !== 'All') {
        if (levelGroup === 'A2-B1' && !['A2','B1'].includes(w.level)) return false;
        if (levelGroup === 'B1-B2' && !['B1','B2'].includes(w.level)) return false;
        if (levelGroup === 'B2-C1' && !['B2','C1'].includes(w.level)) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        return w.word.toLowerCase().includes(q) || w.chunk.toLowerCase().includes(q) || w.sentence.toLowerCase().includes(q);
      }
      return true;
    });
  }, [vocabularyWords, dailyPool, category, levelGroup, search]);

  useEffect(() => setIndex(0), [category, levelGroup, search, mode]);

  const current = filtered.length ? filtered[index % filtered.length] : undefined;

  function toggleSave(item: VocabItem) {
    setLearning((cur) => {
      const saved = cur.savedVocabulary ?? [];
      const exists = saved.includes(item.id);
      const next = exists ? saved.filter((id) => id !== item.id) : [...saved, item.id];
      return { ...cur, savedVocabulary: next };
    });
  }

  function markReviewed(item: VocabItem) {
    setLearning((cur) => {
      const reviewed = cur.reviewedWords ?? [];
      if (!reviewed.includes(item.id)) {
        awardActivity(`vocab:${item.id}`, 3, 15);
        return { ...cur, reviewedWords: [...reviewed, item.id] };
      }
      return cur;
    });
  }

  if (!current) {
    return <div className="notice paper-card">No vocabulary found for the current filters.</div>;
  }

  const isSaved = (learning.savedVocabulary || []).includes(current.id);
  const isReviewed = (learning.reviewedWords || []).includes(current.id);

  return (
    <div>
      <div className="section-header reveal">
        <div>
          <div className="eyebrow">Words & short stories</div>
          <h1>Vocabulary & daily story</h1>
          <p>Review a small set each day, or search across the full list. Saved and reviewed items persist locally.</p>
        </div>
        <div>
          <div style={{display:'flex',gap:8}}>
            <button className={`chip ${mode==='en-en'?'selected':''}`} onClick={()=>setMode('en-en')}>EN → EN</button>
            <button className={`chip ${mode==='ku-en'?'selected':''}`} onClick={()=>setMode('ku-en')}>KU → EN</button>
          </div>
        </div>
      </div>

      <div className="vocab-controls paper-card">
        <input placeholder="Search words, chunks, sentences" value={search} onChange={(e)=>setSearch(e.target.value)} />
        <select value={category} onChange={(e)=>setCategory(e.target.value)}><option value="All">All</option>{categories.map(c=> <option key={c} value={c}>{c}</option>)}</select>
        <div>
          {(['All','A2-B1','B1-B2','B2-C1'] as const).map(g => <button key={g} className={`chip ${levelGroup===g?'selected':''}`} onClick={()=>setLevelGroup(g)}>{g}</button>)}
        </div>
      </div>

      <div className="vocabulary-layout reveal delay-1">
        <section className="flashcard paper-card">
          <div className="flashcard-top"><span className="eyebrow">Daily set · {filtered.length} words</span><span>{current.level}</span></div>
          <div className="word-face">
            <div className="word-sound"><button onClick={()=>readAloud(current.word)} aria-label={`Hear ${current.word}`}><Volume2 size={16} /></button></div>
            <h2>{current.word}</h2>
            <p>{revealed ? (mode==='ku-en' && current.kurdish ? `(Sorani) ${current.kurdish}` : current.definition) : 'What does this mean?'}</p>
          </div>
          {revealed && (
            <div className="word-example">
              <div><span className="eyebrow">Useful chunk</span><strong>{current.chunk}</strong></div>
              <div><span className="eyebrow">In a sentence</span><p>{current.sentence}</p></div>
              <div><span className="eyebrow">Category</span><small>{current.category}</small></div>
            </div>
          )}
          <div className="flashcard-actions">
            {!revealed ? <button className="primary-button" onClick={()=>setRevealed(true)}>Reveal meaning <ChevronRight size={14} /></button> : <button className="primary-button" onClick={()=>{ setRevealed(false); setIndex(i=> (i+1)% (filtered.length || 1)) }}>Next <ChevronRight size={14} /></button>}
            <button className={`quiet-button ${isSaved? 'saved':''}`} onClick={()=>toggleSave(current)}>{isSaved ? <><Check size={12}/> Saved</> : 'Save'}</button>
            <button className={`quiet-button ${isReviewed? 'known':''}`} onClick={()=>markReviewed(current)}>{isReviewed ? 'Reviewed' : 'Mark reviewed'}</button>
          </div>
          {isReviewed && <div className="known-note"><Check size={13} /> You have reviewed this word before.</div>}
        </section>

        <aside className="vocab-aside">
          <div className="aside-card paper-card"><div className="card-kicker">Daily story</div><h2>Short story for today</h2><p>Open the Reading tab to see the daily story selected for your level.</p></div>
        </aside>
      </div>
    </div>
  );
}
