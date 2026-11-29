import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Copy, Download, FileCode2, Loader2, X } from 'lucide-react';

interface SchemaSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SchemaSetupModal({ isOpen, onClose }: SchemaSetupModalProps) {
  const [sqlText, setSqlText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen || sqlText) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetch('/lingualearn-supabase-schema.txt', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (active) setSqlText(text);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load schema SQL.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, sqlText]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    setCopyStatus(null);
    if (!sqlText) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(sqlText);
        setCopyStatus(`Copied complete SQL (${sqlText.length.toLocaleString()} characters).`);
        return;
      }
      throw new Error('Clipboard API unavailable');
    } catch {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.select();
        textareaRef.current.setSelectionRange(0, sqlText.length);
        try {
          if (document.execCommand('copy')) {
            setCopyStatus(`Copied complete SQL (${sqlText.length.toLocaleString()} characters).`);
            return;
          }
        } catch {
          // Ignore execCommand error
        }
      }
      setCopyStatus('Text selected below — press Ctrl+C / Cmd+C (or tap Copy) to copy.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#382D28]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schema-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#382D28]/15 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#382D28]/10 pb-4">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="h-5 w-5 text-[#C66B50]" aria-hidden="true" />
            <div>
              <h2 id="schema-modal-title" className="font-serif text-xl font-semibold text-[#382D28]">
                Copy or Download Supabase SQL Schema
              </h2>
              <p className="text-xs text-[#6B5B53]">
                Paste directly into Supabase SQL Editor &rarr; New Query and click Run.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close schema modal"
            className="rounded-lg p-1.5 text-[#6B5B53] hover:bg-[#FAF7F1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={loading || !sqlText}
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy Complete SQL</span>
          </button>

          <a
            href="/lingualearn-supabase-schema.txt"
            download="lingualearn-supabase-schema.txt"
            className="inline-flex items-center gap-2 rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-4 py-2 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
          >
            <Download className="h-3.5 w-3.5 text-[#C66B50]" aria-hidden="true" />
            <span>Download .txt (Opens Everywhere)</span>
          </a>

          <a
            href="/lingualearn-supabase-schema.sql"
            download="lingualearn-supabase-schema.sql"
            className="inline-flex items-center gap-2 rounded-xl border border-[#382D28]/20 bg-white px-4 py-2 text-xs font-semibold text-[#382D28] hover:bg-[#FAF7F1]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .sql</span>
          </a>
        </div>

        {copyStatus && (
          <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-[#EDF7F0] px-3.5 py-2 text-xs font-medium text-[#1E4D2B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copyStatus}</span>
          </p>
        )}

        {error && (
          <p className="mt-3 rounded-xl bg-[#FEF3F2] px-3.5 py-2 text-xs text-[#912018]">
            {error}
          </p>
        )}

        <div className="mt-4">
          {loading ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] text-xs text-[#6B5B53]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#C66B50]" aria-hidden="true" />
              <span>Loading complete SQL schema...</span>
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              readOnly
              value={sqlText}
              aria-label="Complete Supabase SQL Schema"
              className="h-56 w-full rounded-xl border border-[#382D28]/15 bg-[#FAF7F1] p-3 font-mono text-xs text-[#382D28] focus:border-[#C66B50] focus:outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
