import { useMemo, useState } from 'react';
import {
  Minus,
  Pencil,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AREA_PRESETS,
  PLACEMENT_LABELS,
  WEEKDAYS,
} from '../data/mockData';
import {
  Course,
  Customer,
  PlacementType,
  SpecialNoteTag,
  Staff,
  StaffTier,
  StandardTimeSettings,
  TimeWindowPreset,
  Weekday,
} from '../types';
import { calcStandardMinutes, totalPlantCount } from '../utils/routeLogic';

interface MasterViewProps {
  courses: Course[];
  customers: Customer[];
  staffList: Staff[];
  settings: StandardTimeSettings;
  onSaveCustomer: (customer: Customer) => void;
  onSaveStaff: (staff: Staff) => void;
}

const TIME_PRESETS: TimeWindowPreset[] = [
  '終日OK',
  '午前NG',
  '午後NG',
  '昼休み指定(12-13時)',
  'その他指定',
];

const SPECIAL_TAGS: SpecialNoteTag[] = [
  '入館証必要',
  'エレベーター養生',
  '駐車場所注意',
  'フリー装飾あり',
];

const EMPTY_CUSTOMER_FORM = (defaultCourseId: string): Customer => ({
  id: '',
  name: '',
  courseId: defaultCourseId,
  address: '',
  lat: 35.8695,
  lng: 140.0012,
  ngDays: [],
  timeWindowPreset: '終日OK',
  timeWindowNote: '',
  plants: { l: 1, m: 2, s: 1, other: 0 },
  placement: 'entrance',
  specialTags: [],
  memo: '',
  monthlyFee: 30000,
});

const EMPTY_STAFF_FORM: Staff = {
  id: '',
  name: '',
  tier: '中堅',
  vehicle: '1t車',
  mainArea: '柏・我孫子コース',
};

export function MasterView({
  courses,
  customers,
  staffList,
  settings,
  onSaveCustomer,
  onSaveStaff,
}: MasterViewProps) {
  const [activeTab, setActiveTab] = useState<'customers' | 'staff'>('customers');
  const [searchText, setSearchText] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const filteredCustomers = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return customers.filter((c) => {
      if (courseFilter !== 'all' && c.courseId !== courseFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) || c.address.toLowerCase().includes(q)
      );
    });
  }, [customers, searchText, courseFilter]);

  const showSaved = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 3500);
  };

  const openNewCustomer = () => {
    setFormError(null);
    setEditingCustomer(EMPTY_CUSTOMER_FORM(courses[0]?.id ?? 'kashiwa'));
  };

  const openEditCustomer = (c: Customer) => {
    setFormError(null);
    setEditingCustomer({
      ...c,
      ngDays: [...c.ngDays],
      plants: { ...c.plants },
      specialTags: [...c.specialTags],
    });
  };

  const handleCustomerCourseChange = (courseId: string) => {
    if (!editingCustomer) return;
    const course = courses.find((c) => c.id === courseId);
    // Keep existing coordinates when editing an existing record, update center only for new ones
    if (!editingCustomer.id && course) {
      const jitterLat = (Math.random() - 0.5) * 0.016;
      const jitterLng = (Math.random() - 0.5) * 0.016;
      setEditingCustomer({
        ...editingCustomer,
        courseId,
        lat: Number((course.centerLat + jitterLat).toFixed(4)),
        lng: Number((course.centerLng + jitterLng).toFixed(4)),
      });
    } else {
      setEditingCustomer({ ...editingCustomer, courseId });
    }
  };

  const handleSubmitCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    if (!editingCustomer.name.trim()) {
      setFormError('顧客名を入力してください。');
      return;
    }
    if (!editingCustomer.address.trim()) {
      setFormError('住所を入力してください。');
      return;
    }

    const isNew = !editingCustomer.id;
    const nextCustomer: Customer = {
      ...editingCustomer,
      id: isNew ? `c-${Date.now()}` : editingCustomer.id,
      name: editingCustomer.name.trim(),
      address: editingCustomer.address.trim(),
      earliestHour:
        editingCustomer.timeWindowPreset === '午前NG'
          ? 13
          : editingCustomer.timeWindowPreset === '昼休み指定(12-13時)'
            ? 12
            : undefined,
      latestHour:
        editingCustomer.timeWindowPreset === '午後NG'
          ? 12
          : editingCustomer.timeWindowPreset === '昼休み指定(12-13時)'
            ? 13
            : undefined,
    };
    onSaveCustomer(nextCustomer);
    setEditingCustomer(null);
    setFormError(null);
    showSaved(
      isNew
        ? `「${nextCustomer.name}」を登録しました。ルート作成の「訪問先を追加」からすぐ選べます。`
        : `「${nextCustomer.name}」の情報を更新しました。`,
    );
  };

  const handleSubmitStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    if (!editingStaff.name.trim()) {
      setFormError('スタッフ氏名を入力してください。');
      return;
    }
    const isNew = !editingStaff.id;
    const nextStaff: Staff = {
      ...editingStaff,
      id: isNew ? `s-${Date.now()}` : editingStaff.id,
      name: editingStaff.name.trim(),
    };
    onSaveStaff(nextStaff);
    setEditingStaff(null);
    setFormError(null);
    showSaved(
      isNew
        ? `スタッフ「${nextStaff.name}」を登録しました。`
        : `スタッフ「${nextStaff.name}」の情報を更新しました。`,
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DCE3DF]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A2822]">
            顧客・スタッフ管理
          </h1>
          <p className="mt-1.5 text-[14px] text-[#506058]">
            手入力を減らし、曜日ボタンや「＋／－」ボタンで簡単に登録・更新できます。登録した内容はすぐにルート作成へ反映されます。
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (activeTab === 'customers') {
              openNewCustomer();
            } else {
              setFormError(null);
              setEditingStaff({ ...EMPTY_STAFF_FORM });
            }
          }}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F6B4A] px-5 text-[14px] font-bold text-white hover:bg-[#17543A] cursor-pointer whitespace-nowrap"
        >
          {activeTab === 'customers' ? (
            <>
              <Plus className="h-4 w-4" />
              新しい顧客を登録
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              新しいスタッフを登録
            </>
          )}
        </button>
      </div>

      {savedToast && (
        <div className="rounded-lg bg-[#E6F2EC] border border-[#B5D9C6] px-4 py-3 text-[13px] font-bold text-[#154A33]">
          {savedToast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#EAEFED] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('customers')}
            className={`min-h-[42px] px-5 rounded-lg text-[14px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
              activeTab === 'customers'
                ? 'bg-white text-[#1A2822] shadow-sm'
                : 'text-[#506058] hover:text-[#1A2822]'
            }`}
          >
            顧客一覧・登録（{customers.length}件）
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('staff')}
            className={`min-h-[42px] px-5 rounded-lg text-[14px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
              activeTab === 'staff'
                ? 'bg-white text-[#1A2822] shadow-sm'
                : 'text-[#506058] hover:text-[#1A2822]'
            }`}
          >
            スタッフ一覧・登録（{staffList.length}名）
          </button>
        </div>

        {activeTab === 'customers' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="h-4 w-4 text-[#6B7B73] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="顧客名・住所で検索..."
                className="min-h-[42px] w-[220px] sm:w-[260px] rounded-lg border border-[#C6D1CB] bg-white pl-9 pr-3 text-[14px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A]"
              />
            </div>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="担当コースで絞り込み"
              className="min-h-[42px] rounded-lg border border-[#C6D1CB] bg-white px-3 text-[14px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A]"
            >
              <option value="all">全コース</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Customer table */}
      {activeTab === 'customers' ? (
        <div className="bg-white border border-[#D4DDD8] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="bg-[#F3F6F4] border-b border-[#DCE3DF] text-[12px] font-bold text-[#415249]">
                  <th className="py-3 px-4">顧客名・住所</th>
                  <th className="py-3 px-4">担当コース</th>
                  <th className="py-3 px-4">NG曜日</th>
                  <th className="py-3 px-4">訪問可能時間</th>
                  <th className="py-3 px-4">鉢数（L/M/S/他）</th>
                  <th className="py-3 px-4">設置場所</th>
                  <th className="py-3 px-4 text-right">目安時間</th>
                  <th className="py-3 px-4 text-right">月額</th>
                  <th className="py-3 px-4 text-center">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F0] text-[13px]">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-10 text-center text-[14px] text-[#5B6B63]"
                    >
                      条件に合う顧客が見つかりませんでした。
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((c) => {
                    const course = courses.find((co) => co.id === c.courseId);
                    const stdMin = calcStandardMinutes(
                      c.plants,
                      c.placement,
                      settings,
                    ).totalMinutes;
                    return (
                      <tr key={c.id} className="hover:bg-[#F8FAF9]">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#1A2822] text-[14px]">
                            {c.name}
                          </div>
                          <div className="text-[12px] text-[#5B6B63] mt-0.5">
                            {c.address}
                          </div>
                          {c.specialTags.length > 0 && (
                            <div className="text-[11px] text-[#7A5E26] mt-0.5">
                              {c.specialTags.join(' / ')}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-[#33443C]">
                          {course?.shortName ?? '—'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {c.ngDays.length > 0 ? (
                            <span className="font-bold text-[#9A3A3A]">
                              ×{c.ngDays.join('・')}
                            </span>
                          ) : (
                            <span className="text-[#6B7B73]">なし</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-[#33443C]">
                          {c.timeWindowPreset}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums text-[#33443C]">
                          {c.plants.l}/{c.plants.m}/{c.plants.s}/{c.plants.other}
                          <span className="ml-1.5 text-[11px] text-[#607068]">
                            （計{totalPlantCount(c.plants)}）
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-[#33443C]">
                          {PLACEMENT_LABELS[c.placement]}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums font-bold text-[#1F6B4A]">
                          {stdMin}分
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums text-[#33443C]">
                          ¥{c.monthlyFee.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditCustomer(c)}
                            className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#C6D1CB] bg-white px-3 text-[12px] font-bold text-[#33443C] hover:bg-[#F1F5F3] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            編集
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Staff table */
        <div className="bg-white border border-[#D4DDD8] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#F3F6F4] border-b border-[#DCE3DF] text-[12px] font-bold text-[#415249]">
                  <th className="py-3 px-4">氏名</th>
                  <th className="py-3 px-4">区分</th>
                  <th className="py-3 px-4">担当車両</th>
                  <th className="py-3 px-4">主担当エリア</th>
                  <th className="py-3 px-4 text-center">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F0] text-[14px]">
                {staffList.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F8FAF9]">
                    <td className="py-3.5 px-4 font-bold text-[#1A2822]">
                      {s.name}
                    </td>
                    <td className="py-3.5 px-4 text-[#33443C]">{s.tier}</td>
                    <td className="py-3.5 px-4 tabular-nums text-[#33443C]">
                      {s.vehicle}
                    </td>
                    <td className="py-3.5 px-4 text-[#33443C]">{s.mainArea}</td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setEditingStaff({ ...s });
                        }}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#C6D1CB] bg-white px-3 text-[12px] font-bold text-[#33443C] hover:bg-[#F1F5F3] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        編集
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer registration / edit modal */}
      {editingCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2822]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingCustomer.id ? '顧客情報の編集' : '新しい顧客の登録'}
        >
          <form
            onSubmit={handleSubmitCustomer}
            className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl bg-white border border-[#D4DDD8] shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5EBE8]">
              <div>
                <h2 className="text-[18px] font-bold text-[#1A2822]">
                  {editingCustomer.id ? '顧客情報の編集' : '新しい顧客の登録'}
                </h2>
                <p className="text-[12px] text-[#5B6B63] mt-0.5">
                  曜日ボタンと「＋／－」ボタンを使って簡単に入力できます。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                aria-label="閉じる"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#54645C] hover:bg-[#EEF2F0] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {formError && (
                <div className="rounded-lg bg-[#FDF1EF] border border-[#E5B8B2] px-4 py-2.5 text-[13px] font-bold text-[#9A2F24]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                    顧客名（必須）
                  </span>
                  <input
                    type="text"
                    value={editingCustomer.name}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        name: e.target.value,
                      })
                    }
                    placeholder="例：あおばクリニック"
                    className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] px-3.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                  />
                </label>

                <label className="block">
                  <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                    担当コース
                  </span>
                  <select
                    value={editingCustomer.courseId}
                    onChange={(e) => handleCustomerCourseChange(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] bg-white px-3.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="block md:col-span-2">
                  <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                    住所（必須）
                  </span>
                  <input
                    type="text"
                    value={editingCustomer.address}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        address: e.target.value,
                      })
                    }
                    placeholder="例：千葉県柏市中央町1-2-3（架空）"
                    className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] px-3.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                  />
                </label>
                <label className="block">
                  <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                    月額契約金額（円）
                  </span>
                  <input
                    type="number"
                    step={1000}
                    min={0}
                    value={editingCustomer.monthlyFee}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        monthlyFee: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] px-3.5 text-[14px] tabular-nums focus:outline-none focus:border-[#1F6B4A]"
                  />
                </label>
              </div>

              {!editingCustomer.id && (
                <div>
                  <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                    地図表示の基準エリア
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {AREA_PRESETS.map((area) => (
                      <button
                        key={area.name}
                        type="button"
                        onClick={() =>
                          setEditingCustomer({
                            ...editingCustomer,
                            courseId: area.courseId,
                            lat: area.lat,
                            lng: area.lng,
                          })
                        }
                        className={`min-h-[38px] rounded-lg border px-3 text-[12px] font-bold cursor-pointer ${
                          editingCustomer.courseId === area.courseId
                            ? 'bg-[#E6F2EC] border-[#1F6B4A] text-[#154A33]'
                            : 'bg-white border-[#C6D1CB] text-[#33443C]'
                        }`}
                      >
                        {area.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* NG days */}
              <div>
                <span className="block text-[13px] font-bold text-[#33443C] mb-2">
                  定休日・NG曜日（タップしてON / OFF）
                </span>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((day: Weekday) => {
                    const active = editingCustomer.ngDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setEditingCustomer({
                            ...editingCustomer,
                            ngDays: active
                              ? editingCustomer.ngDays.filter((d) => d !== day)
                              : [...editingCustomer.ngDays, day],
                          })
                        }
                        className={`min-h-[44px] w-[54px] rounded-lg border text-[15px] font-bold cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#FDF1EF] border-[#C97B70] text-[#9A2F24]'
                            : 'bg-white border-[#C6D1CB] text-[#33443C] hover:bg-[#F2F5F3]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time window preset */}
              <div>
                <span className="block text-[13px] font-bold text-[#33443C] mb-2">
                  訪問可能時間帯
                </span>
                <div className="flex flex-wrap gap-2">
                  {TIME_PRESETS.map((preset) => {
                    const active = editingCustomer.timeWindowPreset === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setEditingCustomer({
                            ...editingCustomer,
                            timeWindowPreset: preset,
                          })
                        }
                        className={`min-h-[42px] px-4 rounded-lg border text-[13px] font-bold cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#1F6B4A] border-[#1F6B4A] text-white'
                            : 'bg-white border-[#C6D1CB] text-[#33443C] hover:bg-[#F2F5F3]'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
                {editingCustomer.timeWindowPreset === 'その他指定' && (
                  <input
                    type="text"
                    value={editingCustomer.timeWindowNote ?? ''}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        timeWindowNote: e.target.value,
                      })
                    }
                    placeholder="例：15:00までに退館"
                    className="mt-2.5 w-full min-h-[42px] rounded-lg border border-[#C6D1CB] px-3.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                  />
                )}
              </div>

              {/* Plants +/- buttons */}
              <div>
                <span className="block text-[13px] font-bold text-[#33443C] mb-2">
                  観葉植物のサイズ・本数（目安作業時間：
                  <strong className="text-[#1F6B4A] ml-1 tabular-nums">
                    {
                      calcStandardMinutes(
                        editingCustomer.plants,
                        editingCustomer.placement,
                        settings,
                      ).totalMinutes
                    }
                    分
                  </strong>
                  ）
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(
                    [
                      { key: 'l', label: 'Lサイズ' },
                      { key: 'm', label: 'Mサイズ' },
                      { key: 's', label: 'Sサイズ' },
                      { key: 'other', label: 'その他' },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="rounded-lg border border-[#DCE3DF] bg-[#FAFBFB] p-3 text-center"
                    >
                      <div className="text-[13px] font-bold text-[#1A2822]">
                        {item.label}
                      </div>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCustomer({
                              ...editingCustomer,
                              plants: {
                                ...editingCustomer.plants,
                                [item.key]: Math.max(
                                  0,
                                  editingCustomer.plants[item.key] - 1,
                                ),
                              },
                            })
                          }
                          aria-label={`${item.label}を減らす`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6D1CB] bg-white hover:bg-[#EEF2F0] cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-7 font-mono text-[17px] font-bold tabular-nums">
                          {editingCustomer.plants[item.key]}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCustomer({
                              ...editingCustomer,
                              plants: {
                                ...editingCustomer.plants,
                                [item.key]: Math.min(
                                  50,
                                  editingCustomer.plants[item.key] + 1,
                                ),
                              },
                            })
                          }
                          aria-label={`${item.label}を増やす`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6D1CB] bg-white hover:bg-[#EEF2F0] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Placement radio buttons */}
              <div>
                <span className="block text-[13px] font-bold text-[#33443C] mb-2">
                  設置場所
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['entrance', 'inner', 'multi_floor'] as PlacementType[]).map(
                    (p) => (
                      <label
                        key={p}
                        className={`flex items-center gap-2.5 min-h-[46px] rounded-lg border px-4 cursor-pointer ${
                          editingCustomer.placement === p
                            ? 'bg-[#E6F2EC] border-[#1F6B4A] font-bold text-[#154A33]'
                            : 'bg-white border-[#C6D1CB] text-[#33443C]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="placement"
                          checked={editingCustomer.placement === p}
                          onChange={() =>
                            setEditingCustomer({
                              ...editingCustomer,
                              placement: p,
                            })
                          }
                          className="h-4 w-4 accent-[#1F6B4A]"
                        />
                        <span className="text-[14px]">{PLACEMENT_LABELS[p]}</span>
                      </label>
                    ),
                  )}
                </div>
              </div>

              {/* Special tags checkboxes */}
              <div>
                <span className="block text-[13px] font-bold text-[#33443C] mb-2">
                  イレギュラー対応・特記事項
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {SPECIAL_TAGS.map((tag) => {
                    const checked = editingCustomer.specialTags.includes(tag);
                    return (
                      <label
                        key={tag}
                        className={`flex items-center gap-2 min-h-[44px] rounded-lg border px-3 cursor-pointer ${
                          checked
                            ? 'bg-[#F8F4EA] border-[#C9B37D] font-bold text-[#5A471E]'
                            : 'bg-white border-[#C6D1CB] text-[#33443C]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setEditingCustomer({
                              ...editingCustomer,
                              specialTags: checked
                                ? editingCustomer.specialTags.filter(
                                    (t) => t !== tag,
                                  )
                                : [...editingCustomer.specialTags, tag],
                            })
                          }
                          className="h-4 w-4 accent-[#1F6B4A]"
                        />
                        <span className="text-[13px]">{tag}</span>
                      </label>
                    );
                  })}
                </div>
                <textarea
                  rows={2}
                  value={editingCustomer.memo}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      memo: e.target.value,
                    })
                  }
                  placeholder="自由メモ（例：裏口の警備室で入館証を受け取る）"
                  className="mt-2.5 w-full rounded-lg border border-[#C6D1CB] px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E5EBE8] bg-[#F8FAF9]">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="min-h-[44px] rounded-lg border border-[#C6D1CB] bg-white px-5 text-[14px] font-bold text-[#33443C] hover:bg-[#EEF2F0] cursor-pointer"
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-lg bg-[#1F6B4A] px-6 text-[14px] font-bold text-white hover:bg-[#17543A] cursor-pointer"
              >
                この内容で保存する
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Staff modal */}
      {editingStaff && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2822]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingStaff.id ? 'スタッフ情報の編集' : '新しいスタッフの登録'}
        >
          <form
            onSubmit={handleSubmitStaff}
            className="w-full max-w-lg rounded-xl bg-white border border-[#D4DDD8] shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5EBE8]">
              <h2 className="text-[18px] font-bold text-[#1A2822]">
                {editingStaff.id ? 'スタッフ情報の編集' : '新しいスタッフの登録'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                aria-label="閉じる"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#54645C] hover:bg-[#EEF2F0] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {formError && (
                <div className="rounded-lg bg-[#FDF1EF] border border-[#E5B8B2] px-4 py-2.5 text-[13px] font-bold text-[#9A2F24]">
                  {formError}
                </div>
              )}

              <label className="block">
                <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                  氏名（必須）
                </span>
                <input
                  type="text"
                  value={editingStaff.name}
                  onChange={(e) =>
                    setEditingStaff({ ...editingStaff, name: e.target.value })
                  }
                  placeholder="例：井上 誠"
                  className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] px-3.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                />
              </label>

              <div>
                <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                  経験区分
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['ベテラン', '中堅', '若手'] as StaffTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setEditingStaff({ ...editingStaff, tier })}
                      className={`min-h-[42px] rounded-lg border text-[14px] font-bold cursor-pointer ${
                        editingStaff.tier === tier
                          ? 'bg-[#1F6B4A] border-[#1F6B4A] text-white'
                          : 'bg-white border-[#C6D1CB] text-[#33443C]'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                  担当車両
                </span>
                <input
                  type="text"
                  value={editingStaff.vehicle}
                  onChange={(e) =>
                    setEditingStaff({
                      ...editingStaff,
                      vehicle: e.target.value,
                    })
                  }
                  placeholder="例：1t車 7号車"
                  className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] px-3.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                />
              </label>

              <label className="block">
                <span className="block text-[13px] font-bold text-[#33443C] mb-1.5">
                  主担当エリア
                </span>
                <input
                  type="text"
                  value={editingStaff.mainArea}
                  onChange={(e) =>
                    setEditingStaff({
                      ...editingStaff,
                      mainArea: e.target.value,
                    })
                  }
                  placeholder="例：千葉中央コース"
                  className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] px-3.5 text-[14px] focus:outline-none focus:border-[#1F6B4A]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E5EBE8] bg-[#F8FAF9]">
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="min-h-[44px] rounded-lg border border-[#C6D1CB] bg-white px-5 text-[14px] font-bold text-[#33443C] hover:bg-[#EEF2F0] cursor-pointer"
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-lg bg-[#1F6B4A] px-6 text-[14px] font-bold text-white hover:bg-[#17543A] cursor-pointer"
              >
                保存する
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
