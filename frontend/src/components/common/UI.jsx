import React from "react";

export function SaveBar({ onSave, onCancel, testid = "save", label = "Enregistrer", subtle }) {
  return (
    <div className="sticky bottom-0 left-0 right-0 -mx-6 md:-mx-8 mt-8 px-6 md:px-8 py-4 bg-white/85 backdrop-blur border-t border-slate-200 flex items-center justify-between gap-3 no-print">
      <div className="text-xs text-slate-500">
        {subtle || "Les modifications sont conservées dans votre navigateur (localStorage)."}
      </div>
      <div className="flex items-center gap-2">
        {onCancel && (
          <button
            onClick={onCancel}
            data-testid={`${testid}-cancel-btn`}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </button>
        )}
        <button
          onClick={onSave}
          data-testid={`${testid}-btn`}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          {label}
        </button>
      </div>
    </div>
  );
}

export function Field({ label, hint, children, full }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">{label}</label>
      {children}
      {hint && <p className="text-xs text-slate-500 mt-1.5">{hint}</p>}
    </div>
  );
}

export function Input(props) {
  const { className = "", ...rest } = props;
  return (
    <input
      {...rest}
      className={`block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors ${className}`}
    />
  );
}

export function Card({ title, subtitle, children, actions, className = "" }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden ${className}`}>
      {(title || subtitle || actions) && (
        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-b from-slate-50/70 to-white flex items-start justify-between gap-4">
          <div>
            {title && <h3 className="font-display text-base font-semibold text-slate-900">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}

export function PageHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="mb-8 flex items-start justify-between gap-6 flex-wrap">
      <div className="flex items-start gap-4">
        {Icon && (
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Icon size={20} strokeWidth={2} />
          </div>
        )}
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function SavedToast({ show }) {
  if (!show) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg flex items-center gap-2 no-print" data-testid="saved-toast">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      Enregistré avec succès
    </div>
  );
}

export function useToast() {
  const [visible, setVisible] = React.useState(false);
  const show = React.useCallback(() => {
    setVisible(true);
    setTimeout(() => setVisible(false), 2200);
  }, []);
  return { visible, show };
}
