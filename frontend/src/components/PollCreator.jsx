import { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, PieChart } from 'lucide-react';

export default function PollCreator({ isOpen, onClose, onStartPoll }) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [duration, setDuration] = useState(null);
  const prevOptionsLength = useRef(options.length);
  const lastOptionRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // UX Pattern: Auto-focus newly added poll options to reduce interaction friction
  useEffect(() => {
    if (options.length > prevOptionsLength.current) {
      lastOptionRef.current?.focus();
    }
    prevOptionsLength.current = options.length;
  }, [options.length]);

  if (!isOpen) return null;

  const handleAddOption = () => {
    if (options.length < 4) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    const validOptions = options.filter(opt => opt.trim());
    if (validOptions.length < 2) return;

    onStartPoll(question, validOptions, duration);
    onClose();
    // Reset form
    setQuestion('');
    setOptions(['', '']);
    setDuration(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white transition-colors"
          aria-label="Close Poll Creator"
          title="Close Poll Creator"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-beacon-500" />
          Create Poll
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="poll-question" className="block text-sm font-semibold text-neutral-300">Question</label>
              <span className={`text-[10px] font-mono ${question.length >= 90 ? 'text-beacon-500' : 'text-neutral-500'}`}>
                {question.length}/100
              </span>
            </div>
            <input
              id="poll-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-white focus:border-beacon-500 outline-none transition-colors"
              placeholder="Ask your community something..."
              maxLength={100}
              autoFocus
            />
          </div>

          {/* Accessibility Pattern: Semantic Grouping for Related Inputs */}
          <fieldset className="space-y-3">
            <legend className="sr-only">Poll Options</legend>
            <span className="block text-sm font-semibold text-neutral-300 mb-1">Options</span>
            {options.map((opt, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex gap-2 relative">
                  <div className="flex-1 relative">
                    <input
                      id={`poll-option-${idx}`}
                      ref={idx === options.length - 1 ? lastOptionRef : null}
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:border-beacon-500 outline-none transition-colors pr-12"
                      placeholder={`Option ${idx + 1}`}
                      maxLength={50}
                      aria-label={`Poll Option ${idx + 1}`}
                    />
                    <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-mono pointer-events-none transition-colors ${opt.length >= 45 ? 'text-beacon-500' : 'text-neutral-600'}`}>
                      {opt.length}/50
                    </span>
                  </div>
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-2 text-neutral-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                      aria-label={`Remove option ${idx + 1}`}
                      title={`Remove option ${idx + 1}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </fieldset>

          <button
            type="button"
            onClick={handleAddOption}
            disabled={options.length >= 4}
            className={`text-sm font-medium flex items-center gap-1 transition-colors ${
              options.length < 4
                ? 'text-beacon-400 hover:text-beacon-300 focus:outline-none focus:ring-1 focus:ring-beacon-500 rounded px-1 -ml-1'
                : 'text-neutral-600 cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4" />
            {options.length < 4 ? 'Add Option' : 'Add Option (Max 4)'}
          </button>

          <div className="space-y-3 pt-4 border-t border-neutral-800">
            <label className="block text-sm font-semibold text-neutral-300">Duration</label>
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Poll duration">
              {[
                { label: 'None', value: null },
                { label: '1m', value: 60 },
                { label: '2m', value: 120 },
                { label: '5m', value: 300 }
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setDuration(d.value)}
                  role="radio"
                  aria-checked={duration === d.value}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border outline-none focus-visible:ring-2 focus-visible:ring-beacon-500 ${
                    duration === d.value
                      ? 'bg-beacon-600 text-white border-beacon-500 shadow-lg shadow-beacon-600/20'
                      : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:bg-neutral-700 hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-neutral-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-neutral-400 hover:text-white font-medium transition-colors focus:outline-none focus:underline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!question.trim() || options.filter(o => o.trim()).length < 2}
              className="px-6 py-2 bg-beacon-600 hover:bg-beacon-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all shadow-lg shadow-beacon-600/20 focus:outline-none focus:ring-2 focus:ring-beacon-500 focus:ring-offset-2 focus:ring-offset-neutral-900"
            >
              Start Poll
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
