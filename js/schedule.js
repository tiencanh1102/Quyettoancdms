window.ScheduleManager = (() => {
  function resolveLecturerNameFromTab2Form(f) {
    if (!f) return '';
    const U = window.AppUtils;
    // 1. Nếu người dùng đã chủ động sửa tay tên giảng viên trên thanh nhận diện
    if (f.lecturerManual && (f.lecturerName || '').trim()) {
      return f.lecturerName.trim();
    }
    // 2. Ưu tiên nhận diện tên giảng viên viết hoa từ mục Lý do thanh toán
    const extracted = U.extractLecturerNameFromReason(f.reason || '');
    if (extracted) return extracted;

    // 3. Nếu đã chọn từ bảng Giảng viên phí (và KHÔNG trùng tên người đề nghị/người nhận f.fullName)
    const savedLec = (f.lecturerName || '').trim();
    const proposerNorm = U.normalizeText(f.fullName || '').trim();
    if (savedLec && U.normalizeText(savedLec).trim() !== proposerNorm) {
      return savedLec;
    }
    // Tuyệt đối không lấy f.fullName (tên chuyên viên) làm tên giảng viên!
    return '';
  }

  function buildRowsFromRecords(allRecords, month, year, allowanceRules = null) {
    const targetM = Number(month);
    const targetY = Number(year);

    const tab1Recs = allRecords.filter((r) => r.tabId === 'tab1');
    const tab2Recs = allRecords.filter((r) => r.tabId === 'tab2');
    const tab3Recs = allRecords.filter((r) => r.tabId === 'tab3');

    const lecturerEntries = [];
    tab2Recs.forEach((rec) => {
      (rec.forms || []).forEach((f) => {
        const rm = Number(f.dateMonth);
        const ry = Number(f.dateYear);
        if (rm === targetM && ry === targetY) {
          lecturerEntries.push({
            day: Number(f.dateDay) || 0,
            lecturer: resolveLecturerNameFromTab2Form(f),
            course: (f.courseName || window.AppUtils.extractCourseName(f.reason)).trim(),
            legalEntity: window.DocTemplates.getUnitShortName(f),
            reasonNorm: window.AppUtils.normalizeText(f.reason || '')
          });
        }
      });
    });

    const classEntries = [];
    tab1Recs.forEach((rec) => {
      (rec.forms || []).forEach((f) => {
        const rm = Number(f.dateMonth);
        const ry = Number(f.dateYear);
        if (rm === targetM && ry === targetY) {
          classEntries.push({
            day: Number(f.dateDay) || 0,
            course: (f.courseName || window.AppUtils.extractCourseName(f.reason)).trim(),
            legalEntity: window.DocTemplates.getUnitShortName(f)
          });
        }
      });
    });

    const rows = [];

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

        const courseFromTab3 = (f.courseName || window.AppUtils.extractCourseName(f.reason)).trim();
        const tab3Norm = window.AppUtils.normalizeText(courseFromTab3 || f.reason || '');

        let matchedLec = lecturerEntries.find((le) => {
          if (le.course && tab3Norm && window.AppUtils.normalizeText(le.course).includes(tab3Norm.slice(0, 12))) return true;
          return le.day >= startDay && le.day <= safeEnd;
        });

        const matchedClass = classEntries.find((ce) => ce.day >= startDay && ce.day <= safeEnd);

        const legalEntity = (matchedLec && matchedLec.legalEntity)
          || window.DocTemplates.getUnitShortName(f)
          || (matchedClass && matchedClass.legalEntity)
          || 'CDMS';

        const allowance = f.detectedAllowance !== undefined && f.detectedAllowance !== null
          ? f.detectedAllowance
          : window.AppUtils.computeAllowanceByLocation(f.destination, allowanceRules);

        for (let d = startDay; d <= safeEnd; d++) {
          rows.push({
            id: window.AppUtils.generateId('row'),
            day: String(d).padStart(2, '0'),
            weekday: window.AppUtils.getVietnameseWeekday(targetY, targetM, d),
            unit: (f.destination || '').trim(),
            lecturer: matchedLec ? matchedLec.lecturer : '',
            content: courseFromTab3 || (matchedLec && matchedLec.course) || (matchedClass && matchedClass.course) || '',
            legalEntity,
            allowance,
            note: ''
          });
        }
      });
    });

    const existingDays = new Set(rows.map((r) => Number(r.day)));
    lecturerEntries.forEach((le) => {
      if (le.day > 0 && !existingDays.has(le.day)) {
        existingDays.add(le.day);
        rows.push({
          id: window.AppUtils.generateId('row'),
          day: String(le.day).padStart(2, '0'),
          weekday: window.AppUtils.getVietnameseWeekday(targetY, targetM, le.day),
          unit: '',
          lecturer: le.lecturer,
          content: le.course,
          legalEntity: le.legalEntity,
          allowance: '',
          note: ''
        });
      }
    });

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
