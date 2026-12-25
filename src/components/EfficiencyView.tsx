import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Filter } from 'lucide-react';
import { Customer, Staff, StandardTimeSettings, VisitRecord } from '../types';
import { calcStandardMinutes, totalPlantCount } from '../utils/routeLogic';

interface EfficiencyViewProps {
  customers: Customer[];
  staffList: Staff[];
  records: VisitRecord[];
  settings: StandardTimeSettings;
}

function formatDiff(diff: number): string {
  const rounded = Math.round(diff * 10) / 10;
  if (rounded > 0) return `+${rounded}分`;
  if (rounded < 0) return `${rounded}分`;
  return '±0分';
}

export function EfficiencyView({
  customers,
  staffList,
  records,
  settings,
}: EfficiencyViewProps) {
  const [excludeOther, setExcludeOther] = useState(false);
  const [staffFilter, setStaffFilter] = useState<string>('all');

  const customerMap = useMemo(
    () => new Map(customers.map((c) => [c.id, c])),
    [customers],
  );
  const staffMap = useMemo(
    () => new Map(staffList.map((s) => [s.id, s])),
    [staffList],
  );

  const excludedCount = useMemo(
    () => records.filter((r) => r.hasOtherWork).length,
    [records],
  );

  const enrichedRecords = useMemo(() => {
    return records
      .filter((r) => !(excludeOther && r.hasOtherWork))
      .filter((r) => staffFilter === 'all' || r.staffId === staffFilter)
      .map((r) => {
        const customer = customerMap.get(r.customerId);
        const staff = staffMap.get(r.staffId);
        const std = customer
          ? calcStandardMinutes(r.plants, customer.placement, settings)
              .totalMinutes
          : r.actualMinutes;
        const diff = r.actualMinutes - std;
        const count = totalPlantCount(r.plants);
        return {
          ...r,
          customerName: customer?.name ?? '不明な顧客',
          staffName: staff?.name ?? '不明な担当',
          staffTier: staff?.tier ?? '中堅',
          standardMinutes: std,
          diffMinutes: diff,
          totalPlants: count,
        };
      });
  }, [records, excludeOther, staffFilter, customerMap, staffMap, settings]);

  // 担当者別集計（全体比較のため staffFilter をかけず、excludeOther のみ反映）
  const staffChartData = useMemo(() => {
    const filtered = records.filter((r) => !(excludeOther && r.hasOtherWork));
    return staffList.map((staff) => {
      const own = filtered.filter((r) => r.staffId === staff.id);
      if (own.length === 0) {
        return {
          name: `${staff.name.split(' ')[0]}（${staff.tier}）`,
          shortName: staff.name.split(' ')[0],
          tier: staff.tier,
          avgDiff: 0,
          count: 0,
          avgActual: 0,
        };
      }
      const totalDiff = own.reduce((acc, r) => {
        const c = customerMap.get(r.customerId);
        const std = c
          ? calcStandardMinutes(r.plants, c.placement, settings).totalMinutes
          : r.actualMinutes;
        return acc + (r.actualMinutes - std);
      }, 0);
      const totalAct = own.reduce((acc, r) => acc + r.actualMinutes, 0);
      return {
        name: `${staff.name.split(' ')[0]}（${staff.tier}）`,
        shortName: staff.name.split(' ')[0],
        tier: staff.tier,
        avgDiff: Math.round((totalDiff / own.length) * 10) / 10,
        count: own.length,
        avgActual: Math.round(totalAct / own.length),
      };
    });
  }, [records, excludeOther, staffList, customerMap, settings]);

  // 顧客別：標準作業時間 vs 実績平均時間（実績件数が多い先・上位8件）
  const customerChartData = useMemo(() => {
    const grouped = new Map<
      string,
      { name: string; fullName: string; std: number; sumActual: number; count: number; fee: number; hasOther: boolean }
    >();
    enrichedRecords.forEach((r) => {
      const existing = grouped.get(r.customerId);
      const shortName =
        r.customerName.length > 8
          ? `${r.customerName.slice(0, 8)}…`
          : r.customerName;
      if (existing) {
        existing.sumActual += r.actualMinutes;
        existing.count += 1;
      } else {
        grouped.set(r.customerId, {
          name: shortName,
          fullName: r.customerName,
          std: r.standardMinutes,
          sumActual: r.actualMinutes,
          count: 1,
          fee: r.monthlyFee,
          hasOther: r.hasOtherWork,
        });
      }
    });
    return Array.from(grouped.values())
      .sort((a, b) => Math.abs(b.sumActual / b.count - b.std) - Math.abs(a.sumActual / a.count - a.std))
      .slice(0, 8)
      .map((item) => ({
        name: item.name,
        fullName: item.fullName,
        標準時間: item.std,
        実績平均: Math.round((item.sumActual / item.count) * 10) / 10,
        差: Math.round((item.sumActual / item.count - item.std) * 10) / 10,
        月額万円: Math.round((item.fee / 10000) * 10) / 10,
      }));
  }, [enrichedRecords]);

  // 物量区分（L/M/S/その他）別の合計鉢数・実績傾向
  const volumeSummary = useMemo(() => {
    const totals = { l: 0, m: 0, s: 0, other: 0 };
    let totalFee = 0;
    let totalAct = 0;
    enrichedRecords.forEach((r) => {
      totals.l += r.plants.l;
      totals.m += r.plants.m;
      totals.s += r.plants.s;
      totals.other += r.plants.other;
      totalFee += r.monthlyFee;
      totalAct += r.actualMinutes;
    });
    return [
      { label: 'Lサイズ', count: totals.l, color: '#1F6B4A' },
      { label: 'Mサイズ', count: totals.m, color: '#3E8A68' },
      { label: 'Sサイズ', count: totals.s, color: '#78AD94' },
      { label: 'その他（特殊等）', count: totals.other, color: '#B4792B' },
    ].map((item) => ({
      ...item,
      totalFeeMan: Math.round(totalFee / 10000),
      avgActMin: enrichedRecords.length
        ? Math.round(totalAct / enrichedRecords.length)
        : 0,
    }));
  }, [enrichedRecords]);

  const overallStats = useMemo(() => {
    if (enrichedRecords.length === 0) {
      return { avgDiff: 0, avgFee: 0, avgAct: 0, maxGapName: '—', maxGapDiff: 0 };
    }
    const sumDiff = enrichedRecords.reduce((a, r) => a + r.diffMinutes, 0);
    const sumFee = enrichedRecords.reduce((a, r) => a + r.monthlyFee, 0);
    const sumAct = enrichedRecords.reduce((a, r) => a + r.actualMinutes, 0);
    const topGap = customerChartData[0];
    return {
      avgDiff: Math.round((sumDiff / enrichedRecords.length) * 10) / 10,
      avgFee: Math.round(sumFee / enrichedRecords.length),
      avgAct: Math.round(sumAct / enrichedRecords.length),
      maxGapName: topGap?.fullName ?? '—',
      maxGapDiff: topGap?.差 ?? 0,
    };
  }, [enrichedRecords, customerChartData]);

  const fastestStaff = useMemo(() => {
    const valid = staffChartData.filter((s) => s.count > 0);
    if (valid.length === 0) return null;
    return valid.reduce((best, cur) =>
      cur.avgDiff < best.avgDiff ? cur : best,
    );
  }, [staffChartData]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#DCE3DF]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A2822]">
            作業効率・ばらつき分析
          </h1>
          <p className="mt-1.5 text-[14px] text-[#506058]">
            日々の作業実績をもとに、標準作業時間（目安）との差や、担当者・顧客ごとの傾向を確認できます。
          </p>
        </div>

        {/* Key Toggle: Exclude 'Other' category */}
        <button
          type="button"
          role="switch"
          aria-checked={excludeOther}
          onClick={() => setExcludeOther((v) => !v)}
          className={`min-h-[46px] inline-flex items-center gap-3 rounded-xl border px-4 py-2 text-[14px] font-bold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1F6B4A] ${
            excludeOther
              ? 'bg-[#E6F2EC] border-[#1F6B4A] text-[#154A33]'
              : 'bg-white border-[#C6D1CB] text-[#2F3F38] hover:bg-[#F5F8F6]'
          }`}
        >
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              excludeOther ? 'bg-[#1F6B4A]' : 'bg-[#BAC5BF]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                excludeOther ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
          <span>「その他（フリー装飾等）」を分析から除外</span>
        </button>
      </div>

      {excludeOther && (
        <div className="rounded-lg bg-[#E6F2EC] border border-[#B7DAC7] px-4 py-2.5 text-[13px] text-[#154A33]">
          作業時間の幅が大きい「その他（特殊鉢・フリー装飾あり）」の <strong>{excludedCount}件</strong> を除外して再集計しています。通常の鉢メンテナンスのみの差が見やすくなります。
        </div>
      )}

      {/* 4-column summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">集計対象の実績</div>
          <div className="mt-1.5 text-[24px] font-bold text-[#1A2822] tabular-nums">
            {enrichedRecords.length}件
          </div>
          <div className="mt-1 text-[12px] text-[#66766E] tabular-nums">
            平均作業時間 {overallStats.avgAct}分
          </div>
        </div>

        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">標準時間との平均差</div>
          <div
            className={`mt-1.5 text-[24px] font-bold tabular-nums ${
              overallStats.avgDiff <= 0 ? 'text-[#1F6B4A]' : 'text-[#B45309]'
            }`}
          >
            {formatDiff(overallStats.avgDiff)}
          </div>
          <div className="mt-1 text-[12px] text-[#66766E]">
            −は早い / ＋は超過
          </div>
        </div>

        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">標準より早い担当</div>
          <div className="mt-1.5 text-[20px] font-bold text-[#1F6B4A] truncate">
            {fastestStaff ? fastestStaff.shortName : '—'}
          </div>
          <div className="mt-1 text-[12px] text-[#66766E] tabular-nums">
            {fastestStaff ? `平均 ${formatDiff(fastestStaff.avgDiff)}` : '—'}
          </div>
        </div>

        <div className="bg-white border border-[#D4DDD8] rounded-xl px-5 py-4">
          <div className="text-[13px] text-[#54645C]">標準との差が大きい先</div>
          <div className="mt-1.5 text-[16px] font-bold text-[#1A2822] truncate">
            {overallStats.maxGapName}
          </div>
          <div
            className={`mt-1 text-[12px] font-bold tabular-nums ${
              overallStats.maxGapDiff > 0 ? 'text-[#B45309]' : 'text-[#1F6B4A]'
            }`}
          >
            平均 {formatDiff(overallStats.maxGapDiff)}（平均契約 {(overallStats.avgFee / 10000).toFixed(1)}万円）
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Staff comparison */}
        <div className="xl:col-span-6 bg-white border border-[#D4DDD8] rounded-xl p-5">
          <div className="mb-4">
            <h2 className="text-[16px] font-bold text-[#1A2822]">
              担当者別：標準作業時間との平均差（分）
            </h2>
            <p className="text-[12px] text-[#5B6B63] mt-0.5">
              0分より左（緑）は目安より早く完了、右（橙）は目安より時間がかかっています。
            </p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={staffChartData}
                layout="vertical"
                margin={{ top: 8, right: 28, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE8" />
                <XAxis
                  type="number"
                  domain={[-15, 25]}
                  tickFormatter={(v) => `${v > 0 ? `+${v}` : v}分`}
                  tick={{ fontSize: 12, fill: '#4E5E56' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={118}
                  tick={{ fontSize: 12, fill: '#1A2822' }}
                />
                <ReferenceLine x={0} stroke="#1A2822" strokeWidth={1.5} />
                <Tooltip
                  formatter={(value) => {
                    const num = Number(value ?? 0);
                    return [formatDiff(num), '標準との平均差'];
                  }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #D4DDD8',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="avgDiff" radius={[4, 4, 4, 4]} barSize={22}>
                  {staffChartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.avgDiff <= 0 ? '#1F6B4A' : entry.avgDiff <= 8 ? '#C98A2B' : '#B84A3A'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer standard vs actual */}
        <div className="xl:col-span-6 bg-white border border-[#D4DDD8] rounded-xl p-5">
          <div className="mb-4">
            <h2 className="text-[16px] font-bold text-[#1A2822]">
              顧客別：標準時間と実際にかかった平均時間
            </h2>
            <p className="text-[12px] text-[#5B6B63] mt-0.5">
              目安時間との差が大きい上位8社を表示しています。
            </p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={customerChartData}
                margin={{ top: 8, right: 16, left: 0, bottom: 38 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE8" />
                <XAxis
                  dataKey="name"
                  angle={-22}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 11, fill: '#33443C' }}
                />
                <YAxis
                  tickFormatter={(v) => `${v}分`}
                  tick={{ fontSize: 12, fill: '#4E5E56' }}
                />
                <Tooltip
                  formatter={(value, name) => [`${value}分`, String(name)]}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.fullName ?? ''
                  }
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #D4DDD8',
                    fontSize: 13,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Bar dataKey="標準時間" fill="#9CB3A6" radius={[3, 3, 0, 0]} />
                <Bar dataKey="実績平均" fill="#1F6B4A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Volume breakdown strip */}
      <div className="bg-white border border-[#D4DDD8] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[16px] font-bold text-[#1A2822]">
              物量（鉢サイズ）の内訳と月額契約の合計
            </h2>
            <p className="text-[12px] text-[#5B6B63] mt-0.5">
              集計対象の実績に含まれる観葉植物の本数内訳です。
            </p>
          </div>
          <div className="text-[13px] text-[#33443C] tabular-nums">
            対象実績の契約金額合計：
            <strong className="text-[#1A2822] text-[15px] ml-1">
              {(enrichedRecords.reduce((a, r) => a + r.monthlyFee, 0) / 10000).toFixed(1)}万円
            </strong>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {volumeSummary.map((item) => (
            <div
              key={item.label}
              className="border-t-2 pt-3"
              style={{ borderColor: item.color }}
            >
              <div className="text-[13px] text-[#54645C]">{item.label}</div>
              <div className="mt-1 text-[22px] font-bold text-[#1A2822] tabular-nums">
                {item.count}
                <span className="text-[13px] font-normal text-[#607068] ml-1">鉢</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed table */}
      <div className="bg-white border border-[#D4DDD8] rounded-xl overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-[#E5EBE8]">
          <h2 className="text-[16px] font-bold text-[#1A2822]">
            訪問実績の詳細一覧
          </h2>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#5B6B63]" aria-hidden="true" />
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              aria-label="担当者で絞り込み"
              className="min-h-[40px] rounded-lg border border-[#C6D1CB] bg-white px-3 text-[13px] text-[#1A2822] focus:outline-none focus:border-[#1F6B4A]"
            >
              <option value="all">全担当者</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}（{s.tier}）
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#F3F6F4] border-b border-[#DCE3DF] text-[12px] font-bold text-[#415249]">
                <th className="py-3 px-4">訪問日</th>
                <th className="py-3 px-4">担当者</th>
                <th className="py-3 px-4">顧客名</th>
                <th className="py-3 px-4 text-right">移動</th>
                <th className="py-3 px-4 text-right">実績作業</th>
                <th className="py-3 px-4 text-right">標準目安</th>
                <th className="py-3 px-4 text-right">標準との差</th>
                <th className="py-3 px-4">鉢数（L/M/S/他）</th>
                <th className="py-3 px-4 text-right">月額金額</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] text-[13px]">
              {enrichedRecords.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8FAF9]">
                  <td className="py-3 px-4 tabular-nums text-[#4E5E56] whitespace-nowrap">
                    {r.date}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-bold text-[#1A2822]">{r.staffName}</span>
                    <span className="ml-1.5 text-[12px] text-[#607068]">
                      {r.staffTier}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-[#1A2822] font-bold">
                      {r.customerName}
                    </div>
                    {r.hasOtherWork && (
                      <div className="text-[11px] text-[#9A631F]">
                        その他・フリー装飾あり
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-[#4E5E56]">
                    {r.driveMinutes}分
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-bold text-[#1A2822]">
                    {r.actualMinutes}分
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-[#54645C]">
                    {r.standardMinutes}分
                  </td>
                  <td
                    className={`py-3 px-4 text-right tabular-nums font-bold ${
                      r.diffMinutes <= 0
                        ? 'text-[#1F6B4A]'
                        : r.diffMinutes <= 8
                          ? 'text-[#B45309]'
                          : 'text-[#B84A3A]'
                    }`}
                  >
                    {formatDiff(r.diffMinutes)}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[#3E4F47] whitespace-nowrap">
                    {r.plants.l}/{r.plants.m}/{r.plants.s}/{r.plants.other}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-[#3E4F47] whitespace-nowrap">
                    ¥{r.monthlyFee.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
