window.ScheduleManager = (() => {
  function resolveLecturerNameFromTab2Form(f) {
    if (!f) return '';
    const U = window.AppUtils;
    if (f.lecturerManual && (f.lecturerName || '').trim()) {
      return f.lecturerName.trim();
    }
    const extracted = U.extractLecturerNameFromReason(f.reason || '');
    if (extracted) return extracted;

    const savedLec = (f.lecturerName || '').trim();
    const proposerNorm = U.normalizeText(f.fullName || '').trim();
    if (savedLec && U.normalizeText(savedLec).trim() !== proposerNorm) {
      return savedLec;
    }
    return '';
  }

  function textSimilarityMatch(a, b) {
    const U = window.AppUtils;
    const na = U.normalizeText(a || '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const nb = U.normalizeText(b || '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!na || !nb) return false;
    if (na === nb || na.includes(nb) || nb.includes(na)) return true;

    const stop = new Set(['khoa', 'dao', 'tao', 'hoc', 'lop', 'chuyen', 'de', 'cong', 'ty', 'don', 'vi', 'tai', 'cho', 'va', 'cac', 'cua', 've']);
    const tokA = na.split(' ').filter((w) => w.length >= 2 && !stop.has(w));
    const tokB = nb.split(' ').filter((w) => w.length >= 2 && !stop.has(w));
    if (tokA.length === 0 || tokB.length === 0) return false;
    const setB = new Set(tokB);
    const common = tokA.filter((w) => setB.has(w)).length;
    const ratio = common / Math.min(tokA.length, tokB.length);
    return common >= 2 && ratio >= 0.5;
  }

  function isDateInRangeOrSame(lecDay, tripStart, tripEnd, tripSettleDay, allowRange = true) {
    if (!lecDay) return false;
    if (tripSettleDay && lecDay === tripSettleDay) return true;
    if (allowRange) {
      return lecDay >= tripStart && lecDay <= tripEnd;
    }
    return lecDay === tripStart;
  }

  function formatDayRangeLabel(startDay, endDay) {
    const s = Math.max(1, Number(startDay) || 1);
    const e = Math.max(s, Number(endDay) || s);
    const sStr = String(s).padStart(2, '0');
    const eStr = String(e).padStart(2, '0');
    return s === e ? sStr : `${sStr}–${eStr}`;
  }

  function formatWeekdayRangeLabel(year, month, startDay, endDay) {
    const U = window.AppUtils;
    const s = Math.max(1, Number(startDay) || 1);
    const e = Math.max(s, Number(endDay) || s);
    const ws = U.getVietnameseWeekday(year, month, s);
    const we = U.getVietnameseWeekday(year, month, e);
    if (!ws) return '';
    return (s === e || !we) ? ws : `${ws}–${we}`;
  }

  function formatWeekdayForDayInput(year, month, rawDayStr) {
    const nums = String(rawDayStr || '').match(/\d+/g);
    if (!nums || nums.length === 0) return '';
    const d1 = Number(nums[0]);
    const d2 = nums.length >= 2 ? Number(nums[nums.length - 1]) : d1;
    if (!d1 || d1 < 1 || d1 > 31) return '';
    return formatWeekdayRangeLabel(year, month, d1, d2 >= d1 && d2 <= 31 ? d2 : d1);
  }

  function normalizeGroupKeyPart(str) {
    return window.AppUtils.normalizeText(str || '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // V3.5: GOM TRÙNG VỀ ĐÚNG 1 HÀNG DUY NHẤT KHI CÙNG (TÊN GIẢNG VIÊN + NỘI DUNG GIẢNG DẠY + ĐƠN VỊ CÔNG TÁC + PHÁP NHÂN)!
  // - Bắt buộc có Giấy đề nghị Giảng viên phí (Tab 2).
  // - Cột Ngày & Thứ lấy dựa trên thời gian công tác của Tab 3 (VD: 15–16, Ba–Tư; nếu 1 ngày: 15, Ba).
  // - Cột Công tác phí: ưu tiên lấy số tiền đã nhập trên Tab 3, nếu chưa nhập thì tự tính (Số ngày × Đơn giá định mức).
  function buildRowsFromRecords(allRecords, month, year, allowanceRules = null, options = {}) {
    const U = window.AppUtils;
    const targetM = Number(month);
    const targetY = Number(year);
    const allowDateRange = options.allowDateRange !== false;

    const tab2Recs = (allRecords || []).filter((r) => r.tabId === 'tab2');
    const tab3Recs = (allRecords || []).filter((r) => r.tabId === 'tab3');

    // Bước 1: Thu thập toàn bộ hồ sơ Giảng viên phí (Tab 2) trong tháng/năm chọn
    const lecturerEntries = [];
    tab2Recs.forEach((rec) => {
      (rec.forms || []).forEach((f) => {
        const rm = Number(f.dateMonth);
        const ry = Number(f.dateYear);
        if (rm !== targetM || ry !== targetY) return;
        const lecturer = resolveLecturerNameFromTab2Form(f);
        const course = U.extractCourseName(f.reason || f.courseName || '').trim();
        const unitFromReason = U.extractUnitFromReason(f.reason || '').trim();
        lecturerEntries.push({
          day: Number(f.dateDay) || 0,
          lecturer,
          course,
          unit: unitFromReason,
          legalEntity: window.DocTemplates.getUnitShortName(f) || 'CDMS',
          matched: false
        });
      });
    });

    if (lecturerEntries.length === 0) return [];

    // Bước 2: Thu thập các đợt Công tác phí (Tab 3) trong tháng/năm chọn
    const travelEntries = [];
    tab3Recs.forEach((rec) => {
      (rec.forms || []).forEach((f) => {
        const fm = Number(f.fromMonth || f.dateMonth);
        const fy = Number(f.fromYear || f.dateYear);
        if (fm !== targetM || fy !== targetY) return;

        const startDay = Math.max(1, Number(f.fromDay || f.dateDay || 1));
        const endDay = f.tripMode === 'single'
          ? startDay
          : Math.max(startDay, Number(f.toDay || startDay));
        const safeEnd = Math.min(endDay, 31);
        const settleDay = Number(f.dateDay) || startDay;
        const numDays = Math.max(1, safeEnd - startDay + 1);

        const course = U.extractCourseName(f.reason || f.courseName || '').trim();
        const unit = (f.destination || '').trim();
        const unitDailyAllowanceStr = f.detectedAllowance !== undefined && f.detectedAllowance !== null
          ? f.detectedAllowance
          : U.computeAllowanceByLocation(unit, allowanceRules);
        const dailyRate = U.parseNumberVN(unitDailyAllowanceStr);
        const enteredAmount = U.parseNumberVN(f.amount);

        // Ưu tiên số tiền thực tế đã nhập trên Giấy biên nhận công tác phí Tab 3; nếu để trống thì tự tính (số ngày × đơn giá định mức)
        let totalAllowanceStr = '';
        if (enteredAmount > 0) {
          totalAllowanceStr = U.formatNumberVN(enteredAmount);
        } else if (dailyRate > 0) {
          totalAllowanceStr = U.formatNumberVN(dailyRate * numDays);
        }

        travelEntries.push({
          startDay,
          endDay: safeEnd,
          settleDay,
          numDays,
          unit,
          course,
          legalEntity: window.DocTemplates.getUnitShortName(f) || 'CDMS',
          allowance: totalAllowanceStr,
          dailyRate
        });
      });
    });

    // Bước 3: Gom nhóm chặt chẽ theo 4 khóa (Tên giảng viên + Nội dung giảng dạy + Đơn vị công tác + Pháp nhân)
    const consolidated = [];

    function upsertConsolidatedRow({ startDay, endDay, fromTab3, unit, lecturer, content, legalEntity, allowance, dailyRate }) {
      const kLec = normalizeGroupKeyPart(lecturer);
      const kCrs = normalizeGroupKeyPart(content);
      const kUnit = normalizeGroupKeyPart(unit);
      const kLeg = normalizeGroupKeyPart(legalEntity || 'CDMS');

      const existing = consolidated.find((row) => {
        const sameLegal = normalizeGroupKeyPart(row.legalEntity) === kLeg;
        const sameLec = normalizeGroupKeyPart(row.lecturer) === kLec;
        const sameCourse = (!kCrs || !normalizeGroupKeyPart(row.content))
          ? normalizeGroupKeyPart(row.content) === kCrs
          : textSimilarityMatch(row.content, content);
        const sameUnit = (!kUnit || !normalizeGroupKeyPart(row.unit))
          ? normalizeGroupKeyPart(row.unit) === kUnit
          : textSimilarityMatch(row.unit, unit);
        return sameLegal && sameLec && sameCourse && sameUnit;
      });

      if (existing) {
        // Nếu hàng đã tồn tại: ưu tiên thời gian công tác từ Tab 3; không bao giờ tách thành 2 hàng trùng!
        if (fromTab3) {
          if (!existing._fromTab3) {
            existing._startDay = startDay;
            existing._endDay = endDay;
            existing._fromTab3 = true;
          } else {
            existing._startDay = Math.min(existing._startDay, startDay);
            existing._endDay = Math.max(existing._endDay, endDay);
          }
          if (allowance) {
            const curNum = U.parseNumberVN(existing.allowance);
            const nextNum = U.parseNumberVN(allowance);
            if (nextNum > curNum) existing.allowance = allowance;
          }
        }
        if (!existing.unit && unit) existing.unit = unit;
        if (!existing.content && content) existing.content = content;
        if (!existing.lecturer && lecturer) existing.lecturer = lecturer;
        existing.day = formatDayRangeLabel(existing._startDay, existing._endDay);
        existing.weekday = formatWeekdayRangeLabel(targetY, targetM, existing._startDay, existing._endDay);
        return;
      }

      consolidated.push({
        id: U.generateId('row'),
        _startDay: startDay,
        _endDay: endDay,
        _fromTab3: !!fromTab3,
        day: formatDayRangeLabel(startDay, endDay),
        weekday: formatWeekdayRangeLabel(targetY, targetM, startDay, endDay),
        unit: unit || '',
        lecturer: lecturer || '',
        content: content || '',
        legalEntity: legalEntity || 'CDMS',
        allowance: allowance || '',
        note: ''
      });
    }

    // Ghép từng đợt Công tác phí (Tab 3) với các giấy Giảng viên phí (Tab 2) tương ứng -> CHỈ TẠO 1 HÀNG DUY NHẤT!
    travelEntries.forEach((tr) => {
      const matchedLecs = lecturerEntries.filter((le) => {
        const dateOk = isDateInRangeOrSame(le.day, tr.startDay, tr.endDay, tr.settleDay, allowDateRange);
        if (!dateOk) return false;
        const courseOk = (!le.course || !tr.course) ? true : textSimilarityMatch(le.course, tr.course);
        const unitOk = (!le.unit || !tr.unit) ? true : textSimilarityMatch(le.unit, tr.unit);
        return courseOk && unitOk;
      });

      if (matchedLecs.length === 0) return;

      matchedLecs.forEach((le) => { le.matched = true; });
      const combinedLecturers = Array.from(new Set(matchedLecs.map((x) => x.lecturer).filter(Boolean))).join(', ');
      const bestCourse = matchedLecs.find((x) => x.course)?.course || tr.course;
      const bestLegal = matchedLecs[0].legalEntity || tr.legalEntity || 'CDMS';

      upsertConsolidatedRow({
        startDay: tr.startDay,
        endDay: tr.endDay,
        fromTab3: true,
        unit: tr.unit,
        lecturer: combinedLecturers,
        content: bestCourse,
        legalEntity: bestLegal,
        allowance: tr.allowance,
        dailyRate: tr.dailyRate
      });
    });

    // Các hồ sơ Tab 2 Giảng viên phí chưa khớp Tab 3 (VD: lớp tại Hà Nội không làm giấy Công tác phí)
    lecturerEntries.forEach((le) => {
      if (le.matched || !le.day) return;
      const allowance = le.unit ? U.computeAllowanceByLocation(le.unit, allowanceRules) : '';
      upsertConsolidatedRow({
        startDay: le.day,
        endDay: le.day,
        fromTab3: false,
        unit: le.unit,
        lecturer: le.lecturer,
        content: le.course,
        legalEntity: le.legalEntity,
        allowance,
        dailyRate: U.parseNumberVN(allowance)
      });
    });

    consolidated.sort((a, b) => (a._startDay || 0) - (b._startDay || 0));
    // Dọn trường nội bộ trước khi trả về
    return consolidated.map(({ _startDay, _endDay, _fromTab3, ...cleanRow }) => cleanRow);
  }

  function shouldAutoArchiveNow(archivedKeysSet) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const lastDay = new Date(y, m, 0).getDate();
    const currentKey = `${y}-${String(m).padStart(2, '0')}`;

    if (now.getDate() === lastDay && now.getHours() >= 23 && !archivedKeysSet.has(currentKey)) {
      return { month: m, year: y, key: currentKey };
    }
    const prevDate = new Date(y, m - 2, 1);
    const py = prevDate.getFullYear();
    const pm = prevDate.getMonth() + 1;
    const prevKey = `${py}-${String(pm).padStart(2, '0')}`;
    if (!archivedKeysSet.has(prevKey)) {
      return { month: pm, year: py, key: prevKey, isPastMonth: true };
    }
    return null;
  }

  return {
    resolveLecturerNameFromTab2Form,
    formatDayRangeLabel,
    formatWeekdayRangeLabel,
    formatWeekdayForDayInput,
    buildRowsFromRecords,
    shouldAutoArchiveNow
  };
})();
