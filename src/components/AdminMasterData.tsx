import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Info,
  Plus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ChecklistMasterItem,
  IntegrationRoute,
  Language,
  Severity,
} from '../types';
import { CATEGORIES } from '../data/checklistMaster';
import { IntegrationChip, PhaseTag, SeverityBadge } from './SharedBadges';

interface AdminMasterDataProps {
  items: ChecklistMasterItem[];
  onSaveItem: (item: ChecklistMasterItem, isNew: boolean) => void;
  onToggleActive: (ref: string) => void;
}

export const AdminMasterData: React.FC<AdminMasterDataProps> = ({
  items,
  onSaveItem,
  onToggleActive,
}) => {
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [sevFilter, setSevFilter] = useState<string>('ALL');
  const [routeFilter, setRouteFilter] = useState<string>('ALL');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [search, setSearch] = useState('');
  const [previewLang, setPreviewLang] = useState<Language>('EN');
  const [editing, setEditing] = useState<{ item: ChecklistMasterItem; isNew: boolean } | null>(null);

  const answerableCount = items.filter((i) => !i.isGroupHeader && i.active).length;
  const groupCount = items.filter((i) => i.isGroupHeader && i.active).length;

  const filteredItems = useMemo(() => {
    return items
      .filter((i) => (catFilter === 'ALL' ? true : String(i.categoryId) === catFilter))
      .filter((i) => {
        if (sevFilter === 'ALL') return true;
        if (sevFilter === 'GROUP') return i.isGroupHeader;
        return i.severity === sevFilter;
      })
      .filter((i) => (routeFilter === 'ALL' ? true : i.integrationRoute === routeFilter))
      .filter((i) => {
        if (activeFilter === 'ACTIVE') return i.active;
        if (activeFilter === 'INACTIVE') return !i.active;
        return true;
      })
      .filter((i) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          i.ref.toLowerCase().includes(q) ||
          i.text.EN.toLowerCase().includes(q) ||
          i.text.AR.includes(search) ||
          i.text.UR.includes(search)
        );
      })
      .sort((a, b) => a.categorySort - b.categorySort || a.screenSort - b.screenSort || a.ref.localeCompare(b.ref));
  }, [items, catFilter, sevFilter, routeFilter, activeFilter, search]);

  const openAddModal = () => {
    setEditing({
      isNew: true,
      item: {
        ref: '',
        parentRef: null,
        categoryId: 1,
        categorySort: 1,
        screenSort: items.length + 1,
        categoryName: CATEGORIES[0].name,
        text: { EN: '', AR: '', UR: '' },
        isGroupHeader: false,
        severity: 'Medium',
        naAllowed: false,
        criticalAlert: false,
        integrationRoute: 'MRO_SR',
        active: true,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-ADM-001</span>
            <PhaseTag phase="P1" isNew />
            <span className="text-xs text-slate-500">/admin/checklist-master (derived)</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Checklist Master Data — 33 Points / 44 Answerable Checks
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Active: <strong>{answerableCount}</strong> answerable checks + <strong>{groupCount}</strong> group headers (12, 17). Changes apply to inspections started after the edit.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0089FF] hover:bg-[#0073d6] text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Check Record
        </button>
      </div>

      {/* Derived Screen Notice */}
      <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-sky-900 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
        <div>
          <strong>Derived Screen (FRS Section 4.3 · FR21, FR36):</strong> The checklist is configuration, not code. Wording (EN/AR/UR), severity, N/A allowed, Critical alert, and integration route can change without a release. Submitted inspections keep the master values they were answered with.
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs flex flex-wrap items-center gap-3">
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
        >
          <option value="ALL">All Categories (17)</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.sort}. {c.name.EN}
            </option>
          ))}
        </select>

        <select
          value={sevFilter}
          onChange={(e) => setSevFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
        >
          <option value="ALL">All Severities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
          <option value="GROUP">Group Header</option>
        </select>

        <select
          value={routeFilter}
          onChange={(e) => setRouteFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
        >
          <option value="ALL">All Integration Routes</option>
          <option value="MRO_SR">MRO Service Request</option>
          <option value="SF_CASE">Salesforce Case</option>
          <option value="NONE">None (Audit only)</option>
        </select>

        <select
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value as typeof activeFilter)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
        >
          <option value="ALL">Active & Inactive</option>
          <option value="ACTIVE">Active only</option>
          <option value="INACTIVE">Inactive only</option>
        </select>

        <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-xs">
          {(['EN', 'AR', 'UR'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setPreviewLang(lang)}
              className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                previewLang === lang ? 'bg-[#0F2744] text-white' : 'text-slate-600'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by ref or check text..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
          />
        </div>
      </div>

      {/* Master Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-3">Ref</th>
                <th className="py-2.5 px-3">Order</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Wording ({previewLang})</th>
                <th className="py-2.5 px-3">Severity</th>
                <th className="py-2.5 px-3">N/A</th>
                <th className="py-2.5 px-3">Critical</th>
                <th className="py-2.5 px-3">Route</th>
                <th className="py-2.5 px-3">Active</th>
                <th className="py-2.5 px-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <tr
                  key={item.ref}
                  className={`${!item.active ? 'opacity-50 bg-slate-50' : ''} ${
                    item.isGroupHeader ? 'bg-indigo-50/40 font-semibold' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0F2744]">
                    {item.parentRef ? <span className="text-slate-400 mr-1">↳</span> : null}
                    {item.ref}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                    C{item.categorySort}·S{item.screenSort}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{item.categoryName.EN}</td>
                  <td
                    className="py-2.5 px-3 text-slate-800 max-w-md"
                    dir={previewLang === 'EN' ? 'ltr' : 'rtl'}
                  >
                    {item.text[previewLang]}
                    {item.isGroupHeader && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                        GROUP HEADER
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <SeverityBadge severity={item.severity} />
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={item.naAllowed ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                      {item.naAllowed ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {item.criticalAlert ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[11px]">
                        <ShieldAlert className="w-3 h-3" /> Yes
                      </span>
                    ) : (
                      <span className="text-slate-400">No</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <IntegrationChip route={item.integrationRoute} />
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => onToggleActive(item.ref)}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer ${
                        item.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setEditing({ isNew: false, item: JSON.parse(JSON.stringify(item)) })}
                      className="inline-flex items-center gap-1 text-blue-700 hover:underline font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Check Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editing.isNew ? 'Add Checklist Master Record' : `Edit Check Ref ${editing.item.ref}`}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">check_ref *</label>
                <input
                  type="text"
                  disabled={!editing.isNew}
                  value={editing.item.ref}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, ref: e.target.value } })}
                  placeholder="e.g. 34 or 12.6"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">parent_ref (nullable)</label>
                <input
                  type="text"
                  value={editing.item.parentRef || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, item: { ...editing.item, parentRef: e.target.value || null } })
                  }
                  placeholder="12 or 17 (if sub-check)"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">category_id</label>
                <select
                  value={editing.item.categoryId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    const c = CATEGORIES.find((x) => x.id === id)!;
                    setEditing({
                      ...editing,
                      item: { ...editing.item, categoryId: id, categorySort: c.sort, categoryName: c.name },
                    });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name.EN}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">category_sort</label>
                <input
                  type="number"
                  value={editing.item.categorySort}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, categorySort: Number(e.target.value) } })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">screen_sort</label>
                <input
                  type="number"
                  value={editing.item.screenSort}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, screenSort: Number(e.target.value) } })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">severity</label>
                <select
                  disabled={editing.item.isGroupHeader}
                  value={editing.item.severity || 'Medium'}
                  onChange={(e) =>
                    setEditing({ ...editing, item: { ...editing.item, severity: e.target.value as Severity } })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">integration_route</label>
                <select
                  value={editing.item.integrationRoute}
                  onChange={(e) =>
                    setEditing({ ...editing, item: { ...editing.item, integrationRoute: e.target.value as IntegrationRoute } })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="MRO_SR">MRO_SR</option>
                  <option value="SF_CASE">SF_CASE</option>
                  <option value="NONE">NONE</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">text_en (English) *</label>
                <input
                  type="text"
                  value={editing.item.text.EN}
                  onChange={(e) =>
                    setEditing({ ...editing, item: { ...editing.item, text: { ...editing.item.text, EN: e.target.value } } })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">text_ar (Arabic)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={editing.item.text.AR}
                  onChange={(e) =>
                    setEditing({ ...editing, item: { ...editing.item, text: { ...editing.item.text, AR: e.target.value } } })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">text_ur (Urdu)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={editing.item.text.UR}
                  onChange={(e) =>
                    setEditing({ ...editing, item: { ...editing.item, text: { ...editing.item.text, UR: e.target.value } } })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.item.naAllowed}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, naAllowed: e.target.checked } })}
                />
                <span>na_allowed</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.item.criticalAlert}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, criticalAlert: e.target.checked } })}
                />
                <span>critical_alert</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.item.isGroupHeader}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      item: {
                        ...editing.item,
                        isGroupHeader: e.target.checked,
                        severity: e.target.checked ? null : 'Medium',
                      },
                    })
                  }
                />
                <span>is_group_header</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.item.active}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, active: e.target.checked } })}
                />
                <span>active</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!editing.item.ref.trim() || !editing.item.text.EN.trim()}
                onClick={() => {
                  onSaveItem(editing.item, editing.isNew);
                  setEditing(null);
                }}
                className="px-5 py-2 rounded-lg bg-[#0F2744] hover:bg-[#193b66] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Save Check
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
