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

  // V3.4: NGUYÊN TẮC BẮT BUỘC LỊCH CÔNG TÁC (TAB 5):
  // 1. BẮT BUỘC phải có Giấy đề nghị thanh toán Giảng viên phí (Tab 2). Nếu không có Giảng viên phí -> KHÔNG đưa vào Lịch công tác!
  // 2. Ghép cùng 1 hàng khi khớp: Tên khóa học + Đơn vị + Tên giảng viên + Ngày quyết toán (cho phép nằm trong khoảng Từ ngày – Đến ngày của đợt công tác Tab 3).
  function buildRowsFromRecords(allRecords, month, year, allowanceRules = null, options = {}) {
    const U = window.AppUtils;
    const targetM = Number(month);
    const targetY = Number(year);
    const allowDateRange = options.allowDateRange !== false; // Mặc định BẬT theo thống nhất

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
          legalEntity: window.DocTemplates.getUnitShortName(f),
          matched: false
        });
      });
    });

    // Nếu không có bất kỳ Giấy đề nghị thanh toán Giảng viên phí nào trong tháng -> trả về rỗng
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

        const course = U.extractCourseName(f.reason || f.courseName || '').trim();
        const unit = (f.destination || '').trim();
        const allowance = f.detectedAllowance !== undefined && f.detectedAllowance !== null
          ? f.detectedAllowance
          : U.computeAllowanceByLocation(unit, allowanceRules);

        travelEntries.push({
          startDay,
          endDay: safeEnd,
          settleDay,
          unit,
          course,
          legalEntity: window.DocTemplates.getUnitShortName(f),
          allowance
        });
      });
    });

    // Bước 3: Ghép Tab 2 (Giảng viên phí) với Tab 3 (Công tác phí) và gộp chống trùng lặp
    const rowMap = new Map();
    const pushMergedRow = (dayNum, unit, lecturer, content, legalEntity, allowance) => {
      const dayStr = String(dayNum).padStart(2, '0');
      const dedupeKey = [
        dayStr,
        U.normalizeText(unit || '').trim(),
        U.normalizeText(lecturer || '').trim(),
        U.normalizeText(content || '').trim()
      ].join('|');

      if (rowMap.has(dedupeKey)) {
        const ex = rowMap.get(dedupeKey);
        if (!ex.unit && unit) ex.unit = unit;
        if (!ex.lecturer && lecturer) ex.lecturer = lecturer;
        if (!ex.content && content) ex.content = content;
        if (!ex.allowance && allowance) ex.allowance = allowance;
        return;
      }
      rowMap.set(dedupeKey, {
        id: U.generateId('row'),
        day: dayStr,
        weekday: U.getVietnameseWeekday(targetY, targetM, dayNum),
        unit: unit || '',
        lecturer: lecturer || '',
        content: content || '',
        legalEntity: legalEntity || 'CDMS',
        allowance: allowance || '',
        note: ''
      });
    };

    // Kiểm tra từng đợt công tác Tab 3 xem có Tab 2 Giảng viên phí khớp (Khóa học + Đơn vị + Ngày nằm trong khoảng [Từ ngày..Đến ngày]) không
    travelEntries.forEach((tr) => {
      const matchedLecs = lecturerEntries.filter((le) => {
        const dateOk = isDateInRangeOrSame(le.day, tr.startDay, tr.endDay, tr.settleDay, allowDateRange);
        if (!dateOk) return false;

        const courseOk = (!le.course || !tr.course) ? true : textSimilarityMatch(le.course, tr.course);
        const unitOk = (!le.unit || !tr.unit) ? true : textSimilarityMatch(le.unit, tr.unit);
        return courseOk && unitOk;
      });

      // BẮT BUỘC phải có ít nhất 1 giấy đề nghị Giảng viên phí khớp -> nếu không có thì BỎ QUA đợt công tác này!
      if (matchedLecs.length === 0) return;

      matchedLecs.forEach((le) => { le.matched = true; });
      const combinedLecturers = Array.from(new Set(matchedLecs.map((x) => x.lecturer).filter(Boolean))).join(', ');
      const bestCourse = matchedLecs.find((x) => x.course)?.course || tr.course;
      const bestLegal = matchedLecs[0].legalEntity || tr.legalEntity || 'CDMS';

      for (let d = tr.startDay; d <= tr.endDay; d++) {
        pushMergedRow(d, tr.unit, combinedLecturers, bestCourse, bestLegal, tr.allowance);
      }
    });

    // Các hồ sơ Tab 2 Giảng viên phí chưa ghép với Tab 3 (VD: lớp tại Hà Nội không làm giấy Công tác phí) vẫn được đưa vào Lịch công tác
    lecturerEntries.forEach((le) => {
      if (le.matched || !le.day) return;
      const allowance = le.unit ? U.computeAllowanceByLocation(le.unit, allowanceRules) : '';
      pushMergedRow(le.day, le.unit, le.lecturer, le.course, le.legalEntity, allowance);
    });

    const rows = Array.from(rowMap.values());
    rows.sort((a, b) => Number(a.day) - Number(b.day));
    return rows;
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
    buildRowsFromRecords,
    shouldAutoArchiveNow
  };
})();
