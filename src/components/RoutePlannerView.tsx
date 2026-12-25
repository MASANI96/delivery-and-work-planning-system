import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  HelpCircle,
  Loader2,
  MapPin,
  Plus,
  Route,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { HQ_LOCATION, PLACEMENT_LABELS } from '../data/mockData';
import {
  Course,
  Customer,
  RouteResult,
  Staff,
  StandardTimeSettings,
} from '../types';
import {
  buildGoogleMapsUrl,
  buildRouteFromOrderedList,
  calcStandardMinutes,
  formatMinutesToHM,
  orderCustomersSmart,
  totalPlantCount,
} from '../utils/routeLogic';
import { RouteMap } from './RouteMap';

interface RoutePlannerViewProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
  selectedCourseId: string;
  onChangeCourse: (courseId: string) => void;
  selectedStaffId: string;
  onChangeStaff: (staffId: string) => void;
  courses: Course[];
  staffList: Staff[];
  customers: Customer[];
  routeCustomerIds: string[];
  onChangeRouteCustomerIds: (ids: string[]) => void;
  settings: StandardTimeSettings;
}

export function RoutePlannerView({
  selectedDate,
  onChangeDate,
  selectedCourseId,
  onChangeCourse,
  selectedStaffId,
  onChangeStaff,
  courses,
  staffList,
  customers,
  routeCustomerIds,
  onChangeRouteCustomerIds,
  settings,
}: RoutePlannerViewProps) {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [showLogicPanel, setShowLogicPanel] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [addCourseFilter, setAddCourseFilter] = useState<string>('all');
  const [focusedStopId, setFocusedStopId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) ?? courses[0];

  const orderedCustomers = useMemo(() => {
    const map = new Map(customers.map((c) => [c.id, c]));
    return routeCustomerIds
      .map((id) => map.get(id))
      .filter((c): c is Customer => Boolean(c));
  }, [customers, routeCustomerIds]);

  const routeResult: RouteResult = useMemo(
    () =>
      buildRouteFromOrderedList(
        selectedDate,
        selectedCourseId,
        selectedStaffId,
        orderedCustomers,
        settings,
      ),
    [selectedDate, selectedCourseId, selectedStaffId, orderedCustomers, settings],
  );

  const googleMapsUrl = useMemo(
    () => buildGoogleMapsUrl(routeResult.stops),
    [routeResult.stops],
  );

  const handleAutoOptimize = () => {
    if (orderedCustomers.length === 0) return;
    setIsOptimizing(true);
    setFeedbackMessage(null);
    window.setTimeout(() => {
      const optimized = orderCustomersSmart(orderedCustomers);
      onChangeRouteCustomerIds(optimized.map((c) => c.id));
      setIsOptimizing(false);
      setFeedbackMessage(
        'NG曜日・時間指定・移動距離を確認し、訪問順と時間割を更新しました。',
      );
    }, 950);
  };

  const handleMoveStop = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= routeCustomerIds.length) return;
    const copy = [...routeCustomerIds];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIndex, 0, moved);
    onChangeRouteCustomerIds(copy);
    setFeedbackMessage(null);
  };

  const handleRemoveStop = (id: string) => {
    onChangeRouteCustomerIds(routeCustomerIds.filter((x) => x !== id));
    setFeedbackMessage(null);
  };

  const handleAddCustomer = (id: string) => {
    if (routeCustomerIds.includes(id)) return;
    onChangeRouteCustomerIds([...routeCustomerIds, id]);
    setShowAddModal(false);
    setSearchText('');
    setFeedbackMessage('訪問先を追加しました。「ルートを自動作成」で順番を再調整できます。');
  };

  const availableCandidates = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return customers.filter((c) => {
      if (addCourseFilter !== 'all' && c.courseId !== addCourseFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    });
  }, [customers, addCourseFilter, searchText]);

  const formatPlantsShort = (c: Customer) => {
    const parts: string[] = [];
    if (c.plants.l > 0) parts.push(`L ${c.plants.l}`);
    if (c.plants.m > 0) parts.push(`M ${c.plants.m}`);
    if (c.plants.s > 0) parts.push(`S ${c.plants.s}`);
    if (c.plants.other > 0) parts.push(`他 ${c.plants.other}`);
    return parts.join(' / ');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DCE3DF]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A2822]">
            配送ルート作成・マップ
          </h1>
          <p className="mt-1.5 text-[14px] text-[#506058]">
            柏本社を出発点として、時間指定・定休日・移動距離から1日の訪問順と時間割を作成します。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-white border border-[#C6D1CB] text-[14px] font-bold text-[#1A2822] hover:bg-[#F1F5F3] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1F6B4A]"
          >
            <Plus className="h-4 w-4 text-[#1F6B4A]" />
            訪問先を追加
          </button>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-white border border-[#1F6B4A] text-[14px] font-bold text-[#1F6B4A] hover:bg-[#E6F2EC] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1F6B4A]"
          >
            <ExternalLink className="h-4 w-4" />
            Googleマップでルートを開く
          </a>
        </div>
      </div>

      {/* Controls bar */}
      <div className="bg-white border border-[#D4DDD8] rounded-xl p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-end">
          <label className="block">
            <span className="block text-[13px] font-bold text-[#3D4E46] mb-1.5">
              配送日
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onChangeDate(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] bg-white px-3 text-[14px] text-[#1A2822] tabular-nums focus:outline-none focus:border-[#1F6B4A] focus:ring-2 focus:ring-[#1F6B4A]/20"
            />
          </label>

          <label className="block">
            <span className="block text-[13px] font-bold text-[#3D4E46] mb-1.5">
              担当コース
            </span>
            <select
              value={selectedCourseId}
              onChange={(e) => onChangeCourse(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] bg-white px-3 text-[14px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A] focus:ring-2 focus:ring-[#1F6B4A]/20"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}（{course.ngLabel}）
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[13px] font-bold text-[#3D4E46] mb-1.5">
              担当者（車両）
            </span>
            <select
              value={selectedStaffId}
              onChange={(e) => onChangeStaff(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] bg-white px-3 text-[14px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A] focus:ring-2 focus:ring-[#1F6B4A]/20"
            >
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}（{s.tier}・{s.vehicle}）
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            disabled={isOptimizing || orderedCustomers.length === 0}
            onClick={handleAutoOptimize}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F6B4A] px-5 text-[15px] font-bold text-white hover:bg-[#17543A] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6B4A]"
          >
            {isOptimizing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                条件を確認中...
              </>
            ) : (
              <>
                <Route className="h-4 w-4" />
                ルートを自動作成
              </>
            )}
          </button>
        </div>

        {feedbackMessage && (
          <div className="mt-4 rounded-lg bg-[#E6F2EC] border border-[#B7DAC7] px-4 py-2.5 text-[13px] font-bold text-[#154A33]">
            {feedbackMessage}
          </div>
        )}
      </div>

      {/* 4-column summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">合計移動時間</div>
          <div className="mt-1.5 text-[24px] font-bold text-[#1A2822] tabular-nums leading-tight">
            {formatMinutesToHM(routeResult.totalDriveMin)}
          </div>
          <div className="mt-1 text-[12px] text-[#66766E] tabular-nums">
            走行目安 約{routeResult.totalDistanceKm}km
          </div>
        </div>

        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">合計作業時間</div>
          <div className="mt-1.5 text-[24px] font-bold text-[#1A2822] tabular-nums leading-tight">
            {formatMinutesToHM(routeResult.totalWorkMin)}
          </div>
          <div className="mt-1 text-[12px] text-[#66766E]">
            標準作業時間の合計
          </div>
        </div>

        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">総稼働時間（出発〜帰社）</div>
          <div className="mt-1.5 text-[24px] font-bold text-[#1F6B4A] tabular-nums leading-tight">
            {formatMinutesToHM(routeResult.totalOperatingMin)}
          </div>
          <div className="mt-1 text-[12px] text-[#66766E] tabular-nums">
            {routeResult.departureTime} 出発 → {routeResult.returnTime} 帰社
          </div>
        </div>

        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">訪問件数</div>
          <div className="mt-1.5 text-[24px] font-bold text-[#1A2822] tabular-nums leading-tight">
            {routeResult.stops.length}件
          </div>
          <div
            className={`mt-1 text-[12px] ${
              routeResult.warningCount > 0
                ? 'font-bold text-[#B45309]'
                : 'text-[#1F6B4A]'
            }`}
          >
            {routeResult.warningCount > 0
              ? `曜日・時間注意 ${routeResult.warningCount}件`
              : `${routeResult.weekday}曜日の条件クリア`}
          </div>
        </div>
      </div>

      {/* Collapsible explanation panel for non-engineers */}
      <div className="bg-white border border-[#D4DDD8] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowLogicPanel((v) => !v)}
          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F7FAF8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1F6B4A]"
          aria-expanded={showLogicPanel}
        >
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#1F6B4A] shrink-0" aria-hidden="true" />
            <span className="text-[15px] font-bold text-[#1A2822]">
              ルート作成の仕組み・条件を見る
            </span>
            <span className="hidden sm:inline text-[13px] text-[#607068]">
              （使っているデータ・3つの計算手順・今回の配置理由）
            </span>
          </div>
          {showLogicPanel ? (
            <ChevronUp className="h-5 w-5 text-[#54645C] shrink-0" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#54645C] shrink-0" />
          )}
        </button>

        {showLogicPanel && (
          <div className="border-t border-[#E1E7E4] bg-[#FAFBFB] px-5 py-5 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h2 className="text-[14px] font-bold text-[#1A2822]">
                  1. 使っているデータ
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#3F5048]">
                  顧客マスタに登録された<strong>「住所（位置情報）」</strong>、
                  <strong>「定休日・NG曜日」</strong>、
                  <strong>「訪問可能時間帯（午前NG・昼休み指定など）」</strong>、
                  および<strong>「観葉植物の本数（L/M/S/その他）と設置場所」</strong>をもとに作成しています。
                </p>
              </div>
              <div>
                <h2 className="text-[14px] font-bold text-[#1A2822]">
                  2. 3ステップの計算ルール
                </h2>
                <ol className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-[#3F5048] list-decimal pl-5">
                  <li>
                    <strong>条件チェック</strong>：定休日・NG曜日や時間指定（午前NGなど）に違反しないか確認します。
                  </li>
                  <li>
                    <strong>順番の決定</strong>：柏本社を出発点とし、時間指定のあるお客様を優先しながら、移動距離が短くなる順番を計算します（本実装ではGoogleマップのルート計算機能を使用します）。
                  </li>
                  <li>
                    <strong>時間割の作成</strong>：移動時間と「標準作業時間（鉢数×目安時間＋設置場所の加算）」を足し上げ、休憩を含めて定時内に収まる予定を作成します。
                  </li>
                </ol>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E1E7E4]">
              <h2 className="text-[14px] font-bold text-[#1A2822] mb-2.5">
                3. 今回の配置理由一覧（{selectedDate} / {routeResult.weekday}曜日）
              </h2>
              {routeResult.stops.length === 0 ? (
                <p className="text-[13px] text-[#5C6C64]">
                  訪問先が選択されていません。「訪問先を追加」ボタンから追加してください。
                </p>
              ) : (
                <ul className="space-y-2 text-[14px] text-[#35463E]">
                  {routeResult.stops.map((stop) => (
                    <li
                      key={stop.customer.id}
                      className="flex items-start gap-2.5 py-1.5 border-b last:border-b-0 border-[#E9EEEC]"
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6F2EC] text-[12px] font-bold text-[#154A33] tabular-nums">
                        {stop.order}
                      </span>
                      <span className="leading-relaxed">
                        {stop.reasonDetail}
                        {stop.warnings.length > 0 && (
                          <span className="ml-2 font-bold text-[#B45309]">
                            （注意：{stop.warnings.join('・')}）
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main split: timeline + map */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Schedule Timeline */}
        <div className="xl:col-span-6 bg-white border border-[#D4DDD8] rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#E5EBE8]">
            <div>
              <h2 className="text-[16px] font-bold text-[#1A2822]">
                タイムスケジュール（{routeResult.weekday}曜）
              </h2>
              <div className="text-[12px] text-[#5B6B63] mt-0.5">
                {activeCourse.name} · 矢印ボタンで手動の順番入れ替えも可能です
              </div>
            </div>
            <span className="text-[12px] text-[#54645C] tabular-nums whitespace-nowrap">
              {routeResult.stops.length}件訪問
            </span>
          </div>

          <div
            className={`mt-4 flex-1 space-y-3 transition-opacity ${
              isOptimizing ? 'opacity-45' : 'opacity-100'
            }`}
          >
            {/* Departure */}
            <div className="flex items-start gap-3.5 pb-3 border-b border-[#EEF2F0]">
              <div className="w-[54px] shrink-0 text-right font-mono text-[14px] font-semibold text-[#1A2822] tabular-nums pt-0.5">
                {routeResult.departureTime}
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1A2822] text-white text-[11px] font-bold">
                出発
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="text-[14px] font-bold text-[#1A2822]">
                  {HQ_LOCATION.name}
                </div>
                <div className="text-[12px] text-[#5B6B63]">
                  積込確認・出発（{HQ_LOCATION.address}）
                </div>
              </div>
            </div>

            {routeResult.stops.length === 0 ? (
              <div className="py-12 text-center text-[14px] text-[#5B6B63]">
                <p>この日の訪問先はまだありません。</p>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="mt-4 min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#1F6B4A] px-5 text-[14px] font-bold text-white hover:bg-[#17543A] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  顧客マスタから追加
                </button>
              </div>
            ) : (
              routeResult.stops.map((stop, idx) => {
                const breakBefore = routeResult.breaks.find(
                  (b) => b.afterOrder === idx,
                );
                const breakAfter =
                  idx === routeResult.stops.length - 1
                    ? routeResult.breaks.find((b) => b.afterOrder === stop.order)
                    : undefined;
                const isFocused = focusedStopId === stop.customer.id;
                const hasWarning = stop.warnings.length > 0;

                return (
                  <div key={stop.customer.id} className="space-y-2.5">
                    {/* Travel time line */}
                    <div className="flex items-center gap-3.5 text-[12px] text-[#607068]">
                      <div className="w-[54px] shrink-0" />
                      <div className="w-8 flex justify-center shrink-0">
                        <span className="h-4 w-px bg-[#C7D1CC]" />
                      </div>
                      <div className="tabular-nums">
                        移動 約{stop.driveFromPrevMin}分（直線約{stop.distanceFromPrevKm}km）
                      </div>
                    </div>

                    {/* Optional break before */}
                    {breakBefore && (
                      <div className="flex items-center gap-3.5 rounded-lg bg-[#F5F7F6] border border-[#E1E7E4] px-3 py-2.5">
                        <div className="w-[42px] shrink-0 text-right font-mono text-[13px] text-[#4E5E56] tabular-nums">
                          {breakBefore.startTime}
                        </div>
                        <Clock className="h-4 w-4 text-[#5A6B62] shrink-0" />
                        <div className="text-[13px] text-[#3E4F47]">
                          <strong>{breakBefore.label}</strong>（{breakBefore.durationMin}分）
                        </div>
                      </div>
                    )}

                    {/* Stop row */}
                    <div
                      onClick={() => setFocusedStopId(stop.customer.id)}
                      className={`flex items-start gap-3.5 rounded-xl border p-3.5 transition-colors cursor-pointer ${
                        hasWarning
                          ? 'bg-[#FFFBF5] border-[#E7C28D]'
                          : isFocused
                            ? 'bg-[#F2F8F5] border-[#1F6B4A]'
                            : 'bg-white border-[#DDE4E0] hover:border-[#9EB5A9]'
                      }`}
                    >
                      <div className="w-[54px] shrink-0 text-right font-mono tabular-nums pt-0.5">
                        <div className="text-[14px] font-semibold text-[#1A2822]">
                          {stop.workStartTime}
                        </div>
                        <div className="text-[12px] text-[#66766E]">
                          〜{stop.workEndTime}
                        </div>
                      </div>

                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white text-[14px] font-bold tabular-nums"
                        style={{
                          backgroundColor: hasWarning
                            ? '#B45309'
                            : activeCourse.mapColor,
                        }}
                      >
                        {stop.order}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="text-[15px] font-bold text-[#1A2822] leading-snug">
                            {stop.customer.name}
                          </h3>
                          <span className="text-[12px] font-bold text-[#1F6B4A] tabular-nums whitespace-nowrap">
                            作業目安 {stop.workMinutes}分
                          </span>
                        </div>

                        <div className="mt-1 text-[12px] text-[#54645C]">
                          {stop.customer.address}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#35463E] tabular-nums">
                          <span>
                            鉢数：{formatPlantsShort(stop.customer)}（計{totalPlantCount(stop.customer.plants)}鉢）
                          </span>
                          <span className="text-[#C0CAC4]">·</span>
                          <span>{PLACEMENT_LABELS[stop.customer.placement]}</span>
                          <span className="text-[#C0CAC4]">·</span>
                          <span>
                            {stop.customer.timeWindowPreset}
                          </span>
                        </div>

                        <div className="mt-1.5 text-[12px] leading-snug">
                          <span
                            className={`font-bold ${
                              stop.hasTimePriority
                                ? 'text-[#154A33]'
                                : 'text-[#4F6058]'
                            }`}
                          >
                            配置理由：{stop.reasonShort}
                          </span>
                        </div>

                        {stop.customer.specialTags.length > 0 && (
                          <div className="mt-1 text-[12px] text-[#5B4D28]">
                            特記：{stop.customer.specialTags.join(' / ')}
                          </div>
                        )}

                        {hasWarning && (
                          <div className="mt-2 flex items-start gap-1.5 text-[12px] font-bold text-[#B45309]">
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>{stop.warnings.join(' / ')}</span>
                          </div>
                        )}

                        {/* Row action controls */}
                        <div
                          className="mt-2.5 pt-2 border-t border-[#EEF2F0] flex items-center justify-end gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveStop(idx, -1)}
                            aria-label="ひとつ前に移動"
                            className="min-h-[34px] inline-flex items-center gap-1 rounded-md border border-[#D4DDD8] bg-white px-2.5 text-[12px] text-[#33443C] hover:bg-[#F2F5F3] disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                            前へ
                          </button>
                          <button
                            type="button"
                            disabled={idx === routeResult.stops.length - 1}
                            onClick={() => handleMoveStop(idx, 1)}
                            aria-label="ひとつ後ろに移動"
                            className="min-h-[34px] inline-flex items-center gap-1 rounded-md border border-[#D4DDD8] bg-white px-2.5 text-[12px] text-[#33443C] hover:bg-[#F2F5F3] disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                            後へ
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveStop(stop.customer.id)}
                            aria-label="ルートから外す"
                            className="min-h-[34px] inline-flex items-center gap-1 rounded-md border border-[#E4D1CF] bg-white px-2.5 text-[12px] text-[#9A3A3A] hover:bg-[#FBF3F2] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            外す
                          </button>
                        </div>
                      </div>
                    </div>

                    {breakAfter && (
                      <div className="flex items-center gap-3.5 rounded-lg bg-[#F5F7F6] border border-[#E1E7E4] px-3 py-2.5">
                        <Clock className="h-4 w-4 text-[#5A6B62] shrink-0 ml-[56px]" />
                        <div className="text-[13px] text-[#3E4F47]">
                          <strong>{breakAfter.label}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Return */}
            {routeResult.stops.length > 0 && (
              <>
                <div className="flex items-center gap-3.5 text-[12px] text-[#607068]">
                  <div className="w-[54px] shrink-0" />
                  <div className="w-8 flex justify-center shrink-0">
                    <span className="h-4 w-px bg-[#C7D1CC]" />
                  </div>
                  <div className="tabular-nums">
                    帰社移動 約{routeResult.returnDriveMin}分（直線約{routeResult.returnDistanceKm}km）
                  </div>
                </div>
                <div className="flex items-start gap-3.5 pt-3 border-t border-[#EEF2F0]">
                  <div className="w-[54px] shrink-0 text-right font-mono text-[14px] font-semibold text-[#1A2822] tabular-nums pt-0.5">
                    {routeResult.returnTime}
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1A2822] text-white text-[11px] font-bold">
                    帰社
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="text-[14px] font-bold text-[#1A2822]">
                      {HQ_LOCATION.name}
                    </div>
                    <div className="text-[12px] text-[#5B6B63]">
                      片付け・翌日の積込準備
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Leaflet Map */}
        <div className="xl:col-span-6 flex flex-col min-h-[480px]">
          <RouteMap
            stops={routeResult.stops}
            lineColor={activeCourse.mapColor}
            focusedStopId={focusedStopId}
            onSelectStop={setFocusedStopId}
          />
        </div>
      </div>

      {/* Add stop modal (searchable customer master picker) */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2822]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="訪問先を追加"
        >
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl bg-white border border-[#D4DDD8] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5EBE8]">
              <div>
                <h2 className="text-[17px] font-bold text-[#1A2822]">
                  顧客マスタから訪問先を追加
                </h2>
                <p className="text-[12px] text-[#5B6B63] mt-0.5">
                  手入力せず登録済みの顧客から選ぶことで、社名の表記ゆれを防ぎます。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="閉じる"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#54645C] hover:bg-[#EEF2F0] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#E5EBE8] bg-[#F8FAF9] grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 relative">
                <Search className="h-4 w-4 text-[#6B7B73] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="顧客名・住所で検索..."
                  className="w-full min-h-[42px] rounded-lg border border-[#C6D1CB] bg-white pl-9 pr-3 text-[14px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A]"
                />
              </div>
              <select
                value={addCourseFilter}
                onChange={(e) => setAddCourseFilter(e.target.value)}
                className="min-h-[42px] rounded-lg border border-[#C6D1CB] bg-white px-3 text-[14px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A]"
              >
                <option value="all">全コース</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#EEF2F0] px-4 py-2">
              {availableCandidates.length === 0 ? (
                <div className="py-10 text-center text-[14px] text-[#5B6B63]">
                  該当する顧客が見つかりませんでした。
                </div>
              ) : (
                availableCandidates.map((c) => {
                  const alreadyIn = routeCustomerIds.includes(c.id);
                  const course = courses.find((co) => co.id === c.courseId);
                  const stdMin = calcStandardMinutes(
                    c.plants,
                    c.placement,
                    settings,
                  ).totalMinutes;
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-[14px] font-bold text-[#1A2822]">
                            {c.name}
                          </span>
                          <span className="text-[12px] text-[#54645C]">
                            {course?.shortName}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#5B6B63] flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{c.address}</span>
                        </div>
                        <div className="mt-1 text-[12px] text-[#43544C] tabular-nums">
                          目安 {stdMin}分 · {c.timeWindowPreset}
                          {c.ngDays.length > 0
                            ? ` · ×${c.ngDays.join('')}`
                            : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={alreadyIn}
                        onClick={() => handleAddCustomer(c.id)}
                        className={`min-h-[40px] shrink-0 rounded-lg px-4 text-[13px] font-bold whitespace-nowrap cursor-pointer ${
                          alreadyIn
                            ? 'bg-[#EEF2F0] text-[#7A8A82] cursor-not-allowed'
                            : 'bg-[#1F6B4A] text-white hover:bg-[#17543A]'
                        }`}
                      >
                        {alreadyIn ? '追加済み' : '追加する'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
