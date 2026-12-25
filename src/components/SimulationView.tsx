import { useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import {
  AREA_PRESETS,
  DEFAULT_STANDARD_SETTINGS,
  PLACEMENT_LABELS,
  WEEKDAYS,
} from '../data/mockData';
import {
  Course,
  Customer,
  PlacementType,
  PlantCounts,
  StandardTimeSettings,
  TimeWindowPreset,
  Weekday,
} from '../types';
import {
  calcStandardMinutes,
  evaluateNewCustomerFit,
  formatMinutesToHM,
  totalPlantCount,
} from '../utils/routeLogic';

interface SimulationViewProps {
  courses: Course[];
  customers: Customer[];
  settings: StandardTimeSettings;
  onChangeSettings: (next: StandardTimeSettings) => void;
}

const TIME_PRESETS: TimeWindowPreset[] = [
  '終日OK',
  '午前NG',
  '午後NG',
  '昼休み指定(12-13時)',
  'その他指定',
];

function StepperRow({
  label,
  subLabel,
  value,
  unit = '分',
  min = 0,
  max = 60,
  onChange,
}: {
  label: string;
  subLabel: string;
  value: number;
  unit?: string;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b last:border-b-0 border-[#EEF2F0]">
      <div className="min-w-0">
        <div className="text-[14px] font-bold text-[#1A2822]">{label}</div>
        <div className="text-[12px] text-[#5B6B63]">{subLabel}</div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`${label}を減らす`}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6D1CB] bg-white text-[#1A2822] hover:bg-[#F1F5F3] disabled:opacity-40 cursor-pointer"
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="min-w-[58px] text-center font-mono text-[15px] font-bold text-[#1A2822] tabular-nums">
          {value}
          <span className="ml-0.5 font-sans text-[12px] font-normal text-[#54645C]">
            {unit}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`${label}を増やす`}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6D1CB] bg-white text-[#1A2822] hover:bg-[#F1F5F3] disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function SimulationView({
  courses,
  customers,
  settings,
  onChangeSettings,
}: SimulationViewProps) {
  const [selectedAreaName, setSelectedAreaName] = useState(AREA_PRESETS[2].name);
  const [ngDays, setNgDays] = useState<Weekday[]>(['火']);
  const [timePreset, setTimePreset] = useState<TimeWindowPreset>('終日OK');
  const [plants, setPlants] = useState<PlantCounts>({
    l: 2,
    m: 3,
    s: 2,
    other: 0,
  });
  const [placement, setPlacement] = useState<PlacementType>('inner');

  const selectedArea =
    AREA_PRESETS.find((a) => a.name === selectedAreaName) ?? AREA_PRESETS[0];

  const calc = useMemo(
    () => calcStandardMinutes(plants, placement, settings),
    [plants, placement, settings],
  );

  const recommendations = useMemo(
    () =>
      evaluateNewCustomerFit(
        {
          courseId: selectedArea.courseId,
          areaName: selectedArea.name,
          ngDays,
          timeWindowPreset: timePreset,
          plants,
          placement,
        },
        courses,
        customers,
        settings,
        { lat: selectedArea.lat, lng: selectedArea.lng },
      ),
    [selectedArea, ngDays, timePreset, plants, placement, courses, customers, settings],
  );

  const toggleNgDay = (day: Weekday) => {
    setNgDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const updatePlant = (key: keyof PlantCounts, delta: number) => {
    setPlants((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(30, prev[key] + delta)),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DCE3DF]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A2822]">
            標準作業時間・新規顧客シミュレーション
          </h1>
          <p className="mt-1.5 text-[14px] text-[#506058]">
            経験や勘に頼らず、1鉢あたりの目安時間と設置場所から作業時間を算出し、新規顧客の組み込み先候補を確認できます。
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChangeSettings(DEFAULT_STANDARD_SETTINGS)}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-[#C6D1CB] bg-white px-4 text-[13px] font-bold text-[#33443C] hover:bg-[#F1F5F3] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" />
          基準時間を初期値に戻す
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Standard benchmark settings */}
        <section className="xl:col-span-5 bg-white border border-[#D4DDD8] rounded-xl p-5">
          <h2 className="text-[16px] font-bold text-[#1A2822]">
            1. 標準作業時間の基準設定
          </h2>
          <p className="mt-1 text-[13px] text-[#5B6B63]">
            「−」「＋」で調整すると、右の試算だけでなくルート作成画面・効率分析画面の目安時間にも即反映されます。
          </p>

          <div className="mt-4">
            <h3 className="text-[13px] font-bold text-[#1F6B4A] pb-1.5 border-b border-[#DCE3DF]">
              サイズ別：1鉢あたりの目安時間
            </h3>
            <StepperRow
              label="Lサイズ（大鉢）"
              subLabel="背の高い観葉植物・床置き大型鉢"
              value={settings.perPotL}
              min={1}
              max={30}
              onChange={(v) => onChangeSettings({ ...settings, perPotL: v })}
            />
            <StepperRow
              label="Mサイズ（中鉢）"
              subLabel="デスク横・受付付近の中型鉢"
              value={settings.perPotM}
              min={1}
              max={25}
              onChange={(v) => onChangeSettings({ ...settings, perPotM: v })}
            />
            <StepperRow
              label="Sサイズ（小鉢）"
              subLabel="カウンター・棚上の小型鉢"
              value={settings.perPotS}
              min={1}
              max={20}
              onChange={(v) => onChangeSettings({ ...settings, perPotS: v })}
            />
            <StepperRow
              label="その他（特殊鉢・装飾）"
              subLabel="フリー装飾・寄せ植え・吊り鉢など"
              value={settings.perPotOther}
              min={1}
              max={45}
              onChange={(v) => onChangeSettings({ ...settings, perPotOther: v })}
            />
          </div>

          <div className="mt-6">
            <h3 className="text-[13px] font-bold text-[#1F6B4A] pb-1.5 border-b border-[#DCE3DF]">
              設置場所による加算時間（1訪問あたり）
            </h3>
            <StepperRow
              label="入口付近"
              subLabel="車から近く移動距離が短い場合"
              value={settings.addEntrance}
              min={0}
              max={30}
              onChange={(v) => onChangeSettings({ ...settings, addEntrance: v })}
            />
            <StepperRow
              label="会議室・執務室奥"
              subLabel="屋内を長く運ぶ・声かけが必要な場合"
              value={settings.addInner}
              min={0}
              max={30}
              onChange={(v) => onChangeSettings({ ...settings, addInner: v })}
            />
            <StepperRow
              label="複数フロア"
              subLabel="エレベーター移動・階層またぎがある場合"
              value={settings.addMultiFloor}
              min={0}
              max={40}
              onChange={(v) =>
                onChangeSettings({ ...settings, addMultiFloor: v })
              }
            />
          </div>
        </section>

        {/* Right: New customer simulation */}
        <section className="xl:col-span-7 space-y-5">
          <div className="bg-white border border-[#D4DDD8] rounded-xl p-5 space-y-5">
            <div>
              <h2 className="text-[16px] font-bold text-[#1A2822]">
                2. 新規顧客の条件を選択（試算）
              </h2>
              <p className="mt-1 text-[13px] text-[#5B6B63]">
                ボタンを選ぶだけで、想定作業時間と組み込みやすい既存コースを提案します。
              </p>
            </div>

            {/* Area & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-[13px] font-bold text-[#33443C] mb-2">
                  希望エリア
                </div>
                <select
                  value={selectedAreaName}
                  onChange={(e) => setSelectedAreaName(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#C6D1CB] bg-white px-3 text-[14px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A]"
                >
                  {AREA_PRESETS.map((area) => (
                    <option key={area.name} value={area.name}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="text-[13px] font-bold text-[#33443C] mb-2">
                  訪問可能時間帯
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TIME_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTimePreset(preset)}
                      className={`min-h-[38px] px-3 rounded-lg border text-[12px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                        timePreset === preset
                          ? 'bg-[#1F6B4A] border-[#1F6B4A] text-white'
                          : 'bg-white border-[#C6D1CB] text-[#33443C] hover:bg-[#F2F5F3]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* NG Days */}
            <div>
              <div className="text-[13px] font-bold text-[#33443C] mb-2">
                定休日・NG曜日（タップして選択）
              </div>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const selected = ngDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleNgDay(day)}
                      className={`min-h-[42px] w-[52px] rounded-lg border text-[14px] font-bold cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#FDF1EF] border-[#C97B70] text-[#9A2F24]'
                          : 'bg-white border-[#C6D1CB] text-[#33443C] hover:bg-[#F2F5F3]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
                <span className="self-center text-[12px] text-[#607068] ml-1">
                  {ngDays.length > 0
                    ? `選択中：${ngDays.join('・')}曜は訪問不可`
                    : 'NG曜日なし'}
                </span>
              </div>
            </div>

            {/* Plant counts */}
            <div>
              <div className="text-[13px] font-bold text-[#33443C] mb-2">
                設置する観葉植物の本数（計 {totalPlantCount(plants)}鉢）
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    { key: 'l', label: 'Lサイズ', min: settings.perPotL },
                    { key: 'm', label: 'Mサイズ', min: settings.perPotM },
                    { key: 's', label: 'Sサイズ', min: settings.perPotS },
                    { key: 'other', label: 'その他', min: settings.perPotOther },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="rounded-lg border border-[#DCE3DF] bg-[#FAFBFB] p-3 text-center"
                  >
                    <div className="text-[13px] font-bold text-[#1A2822]">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[#607068] tabular-nums">
                      1鉢 {item.min}分
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => updatePlant(item.key, -1)}
                        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#C6D1CB] bg-white hover:bg-[#EEF2F0] cursor-pointer"
                        aria-label={`${item.label}を1鉢減らす`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-7 font-mono text-[16px] font-bold tabular-nums">
                        {plants[item.key]}
                      </span>
                      <button
                        type="button"
                        onClick={() => updatePlant(item.key, 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#C6D1CB] bg-white hover:bg-[#EEF2F0] cursor-pointer"
                        aria-label={`${item.label}を1鉢増やす`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Placement */}
            <div>
              <div className="text-[13px] font-bold text-[#33443C] mb-2">
                設置場所
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(['entrance', 'inner', 'multi_floor'] as PlacementType[]).map(
                  (p) => {
                    const add =
                      p === 'entrance'
                        ? settings.addEntrance
                        : p === 'inner'
                          ? settings.addInner
                          : settings.addMultiFloor;
                    const active = placement === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPlacement(p)}
                        className={`min-h-[46px] rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E6F2EC] border-[#1F6B4A] text-[#154A33]'
                            : 'bg-white border-[#C6D1CB] text-[#33443C] hover:bg-[#F3F6F4]'
                        }`}
                      >
                        <div className="text-[13px] font-bold">
                          {PLACEMENT_LABELS[p]}
                        </div>
                        <div className="text-[12px] opacity-80 tabular-nums">
                          加算 +{add}分
                        </div>
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            {/* Calculated standard time banner */}
            <div className="rounded-xl bg-[#E6F2EC] border border-[#B5D9C6] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-bold text-[#154A33]">
                  想定される標準作業時間
                </div>
                <div className="text-[12px] text-[#2C6B4E] mt-0.5 tabular-nums">
                  内訳：鉢の作業 {calc.potMinutes}分 ＋ 設置場所加算{' '}
                  {calc.addMinutes}分
                </div>
              </div>
              <div className="text-[30px] font-bold text-[#154A33] tabular-nums leading-none">
                {calc.totalMinutes}
                <span className="text-[15px] font-normal ml-1">分 / 回</span>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white border border-[#D4DDD8] rounded-xl p-5">
            <h2 className="text-[16px] font-bold text-[#1A2822]">
              3. おすすめの組み込み先コース・曜日候補
            </h2>
            <p className="mt-1 text-[13px] text-[#5B6B63]">
              既存顧客との近さ・NG曜日の一致・1日8時間30分枠内の余裕時間から判定しています。
            </p>

            <div className="mt-4 divide-y divide-[#E7ECE9]">
              {recommendations.slice(0, 3).map((rec, index) => (
                <div key={rec.course.id} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span className="text-[13px] font-bold text-[#54645C]">
                        候補{index + 1}
                      </span>
                      <h3 className="text-[16px] font-bold text-[#1A2822]">
                        {rec.course.name}
                      </h3>
                      <span
                        className={`text-[13px] font-bold ${
                          rec.suitability === 'おすすめ'
                            ? 'text-[#1F6B4A]'
                            : rec.suitability === '相談可'
                              ? 'text-[#8B6D2E]'
                              : 'text-[#B45309]'
                        }`}
                      >
                        [{rec.suitability}]
                      </span>
                    </div>
                    <div className="text-[13px] text-[#33443C] tabular-nums">
                      おすすめ曜日：
                      <strong className="text-[#1A2822]">
                        {rec.suggestedDays.length > 0
                          ? rec.suggestedDays.map((d) => `${d}曜`).join('・')
                          : '要調整'}
                      </strong>
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[13px] text-[#43544C] tabular-nums">
                    <div>
                      現在：{rec.currentStopCount}件 / {formatMinutesToHM(rec.currentTotalMin)}
                    </div>
                    <div>
                      追加後：<strong>{formatMinutesToHM(rec.projectedTotalMin)}</strong>
                      （移動+{rec.addedDriveMin}分）
                    </div>
                    <div
                      className={
                        rec.remainingMinAfterAdd >= 0
                          ? 'text-[#1F6B4A] font-bold'
                          : 'text-[#B45309] font-bold'
                      }
                    >
                      {rec.remainingMinAfterAdd >= 0
                        ? `余裕 約${formatMinutesToHM(rec.remainingMinAfterAdd)}`
                        : `超過 約${formatMinutesToHM(Math.abs(rec.remainingMinAfterAdd))}`}
                    </div>
                  </div>

                  <ul className="mt-2 space-y-1 text-[13px] text-[#4E5E56] list-disc pl-5">
                    {rec.reasons.map((reason, rIdx) => (
                      <li key={rIdx}>{reason}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
