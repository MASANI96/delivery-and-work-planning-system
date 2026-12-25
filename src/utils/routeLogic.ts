import { HQ_LOCATION, WEEKDAYS } from '../data/mockData';
import {
  Course,
  CourseRecommendation,
  Customer,
  PlacementType,
  PlantCounts,
  RouteBreak,
  RouteResult,
  RouteStop,
  SimulationInput,
  StandardTimeSettings,
  Weekday,
} from '../types';

export function getWeekdayFromDate(dateStr: string): Weekday {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const jsDay = dt.getDay(); // 0 = Sun
  return jsDay === 0 ? '日' : WEEKDAYS[jsDay - 1];
}

export function formatMinutesToHM(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}分`;
  if (m === 0) return `${h}時間`;
  return `${h}時間${m}分`;
}

export function formatClock(totalMinutesFromMidnight: number): string {
  const safe = Math.max(0, Math.round(totalMinutesFromMidnight));
  const h = Math.floor(safe / 60) % 24;
  const m = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getPlacementAddMinutes(
  placement: PlacementType,
  settings: StandardTimeSettings,
): number {
  if (placement === 'entrance') return settings.addEntrance;
  if (placement === 'inner') return settings.addInner;
  return settings.addMultiFloor;
}

export function calcStandardMinutes(
  plants: PlantCounts,
  placement: PlacementType,
  settings: StandardTimeSettings,
): { potMinutes: number; addMinutes: number; totalMinutes: number } {
  const potMinutes =
    plants.l * settings.perPotL +
    plants.m * settings.perPotM +
    plants.s * settings.perPotS +
    plants.other * settings.perPotOther;
  const addMinutes = getPlacementAddMinutes(placement, settings);
  return {
    potMinutes,
    addMinutes,
    totalMinutes: Math.max(5, potMinutes + addMinutes),
  };
}

export function totalPlantCount(plants: PlantCounts): number {
  return plants.l + plants.m + plants.s + plants.other;
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a.lat)) *
      Math.cos(toRad(b.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  return Math.round(R * c * 10) / 10;
}

export function estimateDriveMinutes(straightKm: number): number {
  if (straightKm <= 0.2) return 5;
  // Road winding factor ~1.32, slower in inner city (< 10km), slightly faster on longer stretches
  const roadKm = straightKm * 1.32;
  const avgSpeedKmh = straightKm > 18 ? 38 : straightKm > 8 ? 28 : 22;
  return Math.max(8, Math.round((roadKm / avgSpeedKmh) * 60));
}

function getConstraintPriorityBucket(customer: Customer): number {
  if (
    customer.timeWindowPreset === '午後NG' ||
    (customer.latestHour !== undefined && customer.latestHour <= 12)
  ) {
    return 0; // Morning priority
  }
  if (
    customer.timeWindowPreset === 'その他指定' &&
    customer.latestHour !== undefined &&
    customer.latestHour <= 15
  ) {
    return 1; // Early afternoon deadline
  }
  if (customer.timeWindowPreset === '昼休み指定(12-13時)') {
    return 2; // Midday slot
  }
  if (customer.timeWindowPreset === '終日OK') {
    return 3; // Flexible
  }
  // 午前NG -> afternoon
  return 4;
}

function pickNearest(
  current: { lat: number; lng: number },
  candidates: Customer[],
): Customer {
  let best = candidates[0];
  let bestDist = haversineKm(current, best);
  for (let i = 1; i < candidates.length; i++) {
    const d = haversineKm(current, candidates[i]);
    if (d < bestDist) {
      bestDist = d;
      best = candidates[i];
    }
  }
  return best;
}

export function orderCustomersSmart(customers: Customer[]): Customer[] {
  if (customers.length <= 1) return [...customers];

  const remaining = [...customers];
  const morning = remaining.filter((c) => getConstraintPriorityBucket(c) === 0);
  const earlyDead = remaining.filter((c) => getConstraintPriorityBucket(c) === 1);
  const midday = remaining.filter((c) => getConstraintPriorityBucket(c) === 2);
  const flexible = remaining.filter((c) => getConstraintPriorityBucket(c) === 3);
  const afternoon = remaining.filter((c) => getConstraintPriorityBucket(c) === 4);

  const ordered: Customer[] = [];
  let cursor: { lat: number; lng: number } = {
    lat: HQ_LOCATION.lat,
    lng: HQ_LOCATION.lng,
  };

  // Phase 1: Morning priority (closest first)
  const drainByNearest = (list: Customer[]) => {
    const pool = [...list];
    while (pool.length > 0) {
      const next = pickNearest(cursor, pool);
      ordered.push(next);
      cursor = { lat: next.lat, lng: next.lng };
      const idx = pool.findIndex((x) => x.id === next.id);
      pool.splice(idx, 1);
    }
  };

  drainByNearest(morning);

  // If no morning stop and flexible exists, take closest flexible stop first to make good use of morning before lunch
  const flexPool = [...flexible];
  if (morning.length === 0 && flexPool.length > 0 && midday.length > 0) {
    const first = pickNearest(cursor, flexPool);
    ordered.push(first);
    cursor = { lat: first.lat, lng: first.lng };
    const idx = flexPool.findIndex((x) => x.id === first.id);
    flexPool.splice(idx, 1);
  }

  // Phase 2: Early deadline (e.g., 15:00まで)
  drainByNearest(earlyDead);

  // Phase 3: Midday window (12:00-13:00)
  drainByNearest(midday);

  // Phase 4: Remaining flexible + afternoon-only (nearest from last point)
  drainByNearest([...flexPool, ...afternoon]);

  return ordered;
}

function buildPlacementReason(
  customer: Customer,
  order: number,
  total: number,
  prevName: string,
  distanceKm: number,
): { short: string; detail: string; hasPriority: boolean } {
  if (customer.timeWindowPreset === '午後NG') {
    return {
      short: '午前指定のため優先',
      detail: `${customer.name}：「午後NG（${customer.timeWindowNote || '午前中希望'}）」のため、早い時間帯（${order}番目）に配置しました。`,
      hasPriority: true,
    };
  }
  if (customer.timeWindowPreset === '昼休み指定(12-13時)') {
    return {
      short: '昼休み指定に合わせ配置',
      detail: `${customer.name}：「12:00〜13:00の昼休み指定」があるため、正午前後（${order}番目）に届く順番へ調整しました。`,
      hasPriority: true,
    };
  }
  if (customer.timeWindowPreset === '午前NG') {
    return {
      short: '午前NGのため午後配置',
      detail: `${customer.name}：「午前NG（${customer.timeWindowNote || '13時以降'}）」のため、午後の時間帯（${order}番目）に配置しました。`,
      hasPriority: true,
    };
  }
  if (customer.timeWindowPreset === 'その他指定') {
    return {
      short: '時間指定を優先配置',
      detail: `${customer.name}：${customer.timeWindowNote || '時間指定'}の条件を満たすよう、${order}番目に配置しました。`,
      hasPriority: true,
    };
  }
  if (order === 1) {
    return {
      short: '本社から近い先頭訪問',
      detail: `${customer.name}：時間指定なしのため、柏本社から移動距離が短い先頭（約${distanceKm}km）に配置しました。`,
      hasPriority: false,
    };
  }
  if (order === total) {
    return {
      short: '帰社しやすい終盤配置',
      detail: `${customer.name}：時間指定なしのため、${prevName}から近く（約${distanceKm}km）帰社しやすい最後に配置しました。`,
      hasPriority: false,
    };
  }
  return {
    short: `${prevName.slice(0, 6)}…から最短順`,
    detail: `${customer.name}：${prevName}から距離が近い順（直線約${distanceKm}km）につなぎ、移動時間を抑えています。`,
    hasPriority: false,
  };
}

export function buildRouteFromOrderedList(
  date: string,
  courseId: string,
  staffId: string,
  orderedCustomers: Customer[],
  settings: StandardTimeSettings,
): RouteResult {
  const weekday = getWeekdayFromDate(date);
  const startMin = 8 * 60 + 30; // 08:30 departure
  let clock = startMin;
  let prevPoint = { lat: HQ_LOCATION.lat, lng: HQ_LOCATION.lng };
  let prevName = '柏本社';

  const stops: RouteStop[] = [];
  const breaks: RouteBreak[] = [];
  let totalDriveMin = 0;
  let totalWorkMin = 0;
  let totalBreakMin = 0;
  let totalDistanceKm = 0;
  let lunchInserted = false;

  orderedCustomers.forEach((customer, idx) => {
    const order = idx + 1;
    const dist = haversineKm(prevPoint, customer);
    const driveMin = estimateDriveMinutes(dist);
    clock += driveMin;
    totalDriveMin += driveMin;
    totalDistanceKm += dist;

    // Wait if arriving before earliestHour (e.g., 午前NG = 13:00, 昼休み指定 = 12:00)
    if (customer.timeWindowPreset === '昼休み指定(12-13時)') {
      const targetStart = 12 * 60;
      if (clock < targetStart - 5 && !lunchInserted && targetStart - clock >= 25) {
        // Take lunch break before noon visit
        breaks.push({
          afterOrder: idx,
          startTime: formatClock(clock),
          endTime: formatClock(targetStart),
          durationMin: Math.min(45, targetStart - clock),
          label: '昼休憩（訪問時間調整）',
        });
        totalBreakMin += Math.min(45, targetStart - clock);
        lunchInserted = true;
        clock = targetStart;
      } else if (clock < targetStart) {
        clock = targetStart;
      }
    } else if (customer.timeWindowPreset === '午前NG') {
      const targetStart = (customer.earliestHour ?? 13) * 60;
      if (clock < targetStart) {
        if (!lunchInserted) {
          const breakDur = Math.min(45, targetStart - clock);
          if (breakDur >= 20) {
            breaks.push({
              afterOrder: idx,
              startTime: formatClock(clock),
              endTime: formatClock(clock + breakDur),
              durationMin: breakDur,
              label: '昼休憩',
            });
            totalBreakMin += breakDur;
            lunchInserted = true;
          }
        }
        clock = targetStart;
      }
    } else if (!lunchInserted && clock >= 12 * 60 && clock <= 13 * 60 + 20) {
      breaks.push({
        afterOrder: idx,
        startTime: formatClock(clock),
        endTime: formatClock(clock + 45),
        durationMin: 45,
        label: '昼休憩',
      });
      clock += 45;
      totalBreakMin += 45;
      lunchInserted = true;
    }

    const arrivalMin = clock;
    const std = calcStandardMinutes(customer.plants, customer.placement, settings);
    const workMin = std.totalMinutes;
    const endMin = arrivalMin + workMin;
    clock = endMin;
    totalWorkMin += workMin;

    // Warnings check (Step 1)
    const warnings: string[] = [];
    if (customer.ngDays.includes(weekday)) {
      warnings.push(`定休日・NG曜日（${weekday}曜）に該当`);
    }
    if (customer.timeWindowPreset === '午後NG' && endMin > 12 * 60 + 15) {
      warnings.push('午後NGの指定時間を過ぎる予定');
    }
    if (customer.timeWindowPreset === '午前NG' && arrivalMin < 12 * 60 + 55) {
      warnings.push('午前NGの時間帯に到着予定');
    }
    if (
      customer.timeWindowPreset === '昼休み指定(12-13時)' &&
      (arrivalMin < 11 * 60 + 50 || arrivalMin > 13 * 60 + 5)
    ) {
      warnings.push('昼休み指定（12〜13時）から外れています');
    }
    if (
      customer.timeWindowPreset === 'その他指定' &&
      customer.latestHour !== undefined &&
      endMin > customer.latestHour * 60 + 10
    ) {
      warnings.push(`指定時刻（${customer.timeWindowNote || `${customer.latestHour}時まで`}）を超過`);
    }

    const reason = buildPlacementReason(
      customer,
      order,
      orderedCustomers.length,
      prevName,
      dist,
    );

    stops.push({
      order,
      customer,
      driveFromPrevMin: driveMin,
      distanceFromPrevKm: dist,
      arrivalTime: formatClock(arrivalMin),
      workStartTime: formatClock(arrivalMin),
      workEndTime: formatClock(endMin),
      workMinutes: workMin,
      standardMinutes: std.totalMinutes,
      placementAddMinutes: std.addMinutes,
      reasonShort: reason.short,
      reasonDetail: reason.detail,
      warnings,
      hasTimePriority: reason.hasPriority,
    });

    prevPoint = { lat: customer.lat, lng: customer.lng };
    prevName = customer.name;
  });

  // Insert afternoon lunch break if route goes past 13:00 and none yet
  if (!lunchInserted && orderedCustomers.length >= 2 && clock > 12 * 60 + 45) {
    const midIdx = Math.floor(stops.length / 2);
    const refStop = stops[midIdx - 1];
    breaks.push({
      afterOrder: refStop.order,
      startTime: refStop.workEndTime,
      endTime: refStop.workEndTime,
      durationMin: 45,
      label: '昼休憩（45分確保目安）',
    });
    totalBreakMin += 45;
    clock += 45;
  }

  const returnDistanceKm =
    orderedCustomers.length > 0
      ? haversineKm(prevPoint, HQ_LOCATION)
      : 0;
  const returnDriveMin =
    orderedCustomers.length > 0 ? estimateDriveMinutes(returnDistanceKm) : 0;
  totalDriveMin += returnDriveMin;
  totalDistanceKm += returnDistanceKm;
  clock += returnDriveMin;

  const warningCount = stops.reduce((acc, s) => acc + s.warnings.length, 0);

  return {
    date,
    weekday,
    courseId,
    staffId,
    stops,
    breaks,
    returnDriveMin,
    returnDistanceKm,
    departureTime: formatClock(startMin),
    returnTime: formatClock(clock),
    totalDriveMin,
    totalWorkMin,
    totalBreakMin,
    totalOperatingMin: Math.max(0, clock - startMin),
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    warningCount,
  };
}

export function buildGoogleMapsUrl(stops: RouteStop[]): string {
  const origin = `${HQ_LOCATION.lat},${HQ_LOCATION.lng}`;
  const destination = `${HQ_LOCATION.lat},${HQ_LOCATION.lng}`;
  if (stops.length === 0) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(origin)}`;
  }
  const waypoints = stops
    .map((s) => `${s.customer.lat},${s.customer.lng}`)
    .join('|');
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&waypoints=${encodeURIComponent(waypoints)}&travelmode=driving`;
}

export function evaluateNewCustomerFit(
  input: SimulationInput,
  courses: Course[],
  customers: Customer[],
  settings: StandardTimeSettings,
  areaCoords: { lat: number; lng: number },
): CourseRecommendation[] {
  const std = calcStandardMinutes(input.plants, input.placement, settings);
  const dailyCapacityMin = 8.5 * 60; // 8時間30分（標準稼働枠）

  return courses
    .map((course) => {
      const courseCustomers = customers.filter((c) => c.courseId === course.id);
      let nearestCustomer = courseCustomers[0];
      let nearestDist = nearestCustomer
        ? haversineKm(areaCoords, nearestCustomer)
        : haversineKm(areaCoords, { lat: course.centerLat, lng: course.centerLng });

      for (const c of courseCustomers) {
        const d = haversineKm(areaCoords, c);
        if (d < nearestDist) {
          nearestDist = d;
          nearestCustomer = c;
        }
      }

      const routeEstimate = buildRouteFromOrderedList(
        '2027-01-15',
        course.id,
        course.defaultStaffId,
        orderCustomersSmart(courseCustomers),
        settings,
      );

      const addedDriveMin = Math.min(45, Math.max(8, Math.round(estimateDriveMinutes(nearestDist) * 0.9)));
      const currentTotalMin = routeEstimate.totalOperatingMin;
      const projectedTotalMin = currentTotalMin + std.totalMinutes + addedDriveMin;
      const remainingMinAfterAdd = dailyCapacityMin - projectedTotalMin;

      const suggestedDays = course.defaultWeekdays.filter(
        (d) => !input.ngDays.includes(d),
      );
      const conflictDays = course.defaultWeekdays.filter((d) =>
        input.ngDays.includes(d),
      );

      const reasons: string[] = [];
      if (course.id === input.courseId) {
        reasons.push('ご希望のエリアと一致しています');
      }
      if (nearestCustomer) {
        reasons.push(`既存顧客（${nearestCustomer.name}）から直線約${nearestDist}kmと近接`);
      }
      if (suggestedDays.length > 0) {
        reasons.push(`定番曜日（${suggestedDays.join('・')}曜）はNG曜日と重なりません`);
      } else {
        reasons.push('定番曜日がNG曜日と重なるため曜日調整が必要です');
      }
      if (remainingMinAfterAdd >= 30) {
        reasons.push(`追加後も約${formatMinutesToHM(remainingMinAfterAdd)}の稼働余裕があります`);
      } else if (remainingMinAfterAdd >= 0) {
        reasons.push('定時枠内に収まりますが、余裕はやや少なめです');
      } else {
        reasons.push(`標準稼働枠を約${formatMinutesToHM(Math.abs(remainingMinAfterAdd))}超過する見込みです`);
      }

      let suitability: 'おすすめ' | '相談可' | '余裕少なめ' = '相談可';
      if (
        suggestedDays.length > 0 &&
        nearestDist <= 12 &&
        remainingMinAfterAdd >= 20
      ) {
        suitability = 'おすすめ';
      } else if (suggestedDays.length === 0 || remainingMinAfterAdd < 0) {
        suitability = '余裕少なめ';
      }

      return {
        course,
        suggestedDays,
        conflictDays,
        currentStopCount: courseCustomers.length,
        currentTotalMin,
        addedWorkMin: std.totalMinutes,
        addedDriveMin,
        projectedTotalMin,
        remainingMinAfterAdd,
        nearestCustomerName: nearestCustomer?.name ?? course.areaLabel,
        nearestDistanceKm: Math.round(nearestDist * 10) / 10,
        suitability,
        reasons,
      };
    })
    .sort((a, b) => {
      const rank = { おすすめ: 0, 相談可: 1, 余裕少なめ: 2 };
      if (rank[a.suitability] !== rank[b.suitability]) {
        return rank[a.suitability] - rank[b.suitability];
      }
      if (a.course.id === input.courseId && b.course.id !== input.courseId) {
        return -1;
      }
      if (b.course.id === input.courseId && a.course.id !== input.courseId) {
        return 1;
      }
      return a.nearestDistanceKm - b.nearestDistanceKm;
    });
}
