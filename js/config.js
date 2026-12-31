window.APP_CONFIG = {
  APP_VERSION: '3.9.7',
  APP_NAME: 'Quyết toán & Theo dõi Đào tạo',
  LOGIN_BRAND_TITLE: 'I OFFICE CDMS',
  SESSION_DURATION_MS: 8 * 60 * 60 * 1000, // 8 giờ
  LOCKOUT_DURATION_MS: 2 * 60 * 60 * 1000, // 2 giờ
  MAX_LOGIN_ATTEMPTS: 5,
  SYNC_INTERVAL_MS: 10000, // 10 giây
  MAX_IMAGE_SIZE_BYTES: 3 * 1024 * 1024, // 3MB: dưới 3MB giữ nguyên, trên 3MB nén xuống <= 3MB giữ nét
  DEFAULT_ADMIN: {
    id: 'admin',
    role: 'admin',
    displayName: 'QUẢN TRỊ VIÊN',
    unitName: 'TRUNG TÂM NGHIÊN CỨU ĐÀO TẠO VÀ PHÁT TRIỂN KỸ NĂNG QUẢN LÝ (CDMS)',
    logo: '',
    signature: '',
    recoveryEmail: '',
    pinSalt: 'qtdt_admin_v1_salt',
    pinHash: '11f93f269708e13abc074f23daf8180ae59b6059eeb95409883025133bf63d08',
    pinLen: 6,
    failedAttempts: 0,
    lockUntil: 0
  },
  DEFAULT_POSITIONS: {
    CDMS: {
      director: '',
      deputyDirector: '',
      accountant: '',
      treasurer: '',
      specialist: ''
    },
    AMSCT: {
      director: '',
      deputyDirector: '',
      accountant: '',
      treasurer: '',
      specialist: ''
    }
  },
  DEFAULT_ALLOWANCE_RULES: {
    innerAmount: '',
    innerKeywords: 'Hà Nội, Ba Đình, Hoàn Kiếm, Tây Hồ, Cầu Giấy, Đống Đa, Hai Bà Trưng, Hoàng Mai, Thanh Xuân, Nam Từ Liêm, Bắc Từ Liêm, Mỹ Đình, Nghĩa Đô, Đan Phượng, Hoài Đức, Thanh Trì, Mua bán nợ Việt Nam, DATC, EVN, Tập đoàn Điện lực Việt Nam, PetroVietnam, Tập đoàn Dầu khí, Viettel, VNPT, MobiFone, Agribank, Vietcombank Hội sở, BIDV Hội sở, VietinBank Hội sở',
    nearAmount: '150.000',
    nearKeywords: 'Long Biên, Nội Bài, Hà Đông, Gia Lâm, Đông Anh, Sóc Sơn, Mê Linh, Sơn Tây, Hòa Lạc, Thạch Thất',
    provinceAmount: '200.000',
    farAmount: '500.000',
    farKeywords: 'Đà Nẵng, Hồ Chí Minh, TP.HCM, TPHCM, Sài Gòn, Khánh Hòa, Nha Trang, Cam Ranh, Phú Quốc, Cần Thơ, Vũng Tàu'
  },
  UNITS: {
    CDMS: {
      id: 'CDMS',
      shortName: 'CDMS',
      label: 'Trung tâm Nghiên cứu Đào tạo và Phát triển Kỹ năng Quản lý (CDMS)',
      lines: [
        'TRUNG TÂM NGHIÊN CỨU ĐÀO TẠO',
        'VÀ PHÁT TRIỂN KỸ NĂNG QUẢN LÝ',
        '(CDMS)'
      ]
    },
    AMSCT: {
      id: 'AMSCT',
      shortName: 'AMSCT',
      label: 'Công ty cổ phần Tư vấn và Đào tạo Kỹ năng Quản lý nâng cao (AMSCT)',
      lines: [
        'CÔNG TY CỔ PHẦN TƯ VẤN',
        'VÀ ĐÀO TẠO KỸ NĂNG QUẢN LÝ NÂNG CAO',
        '(AMSCT)'
      ]
    },
    OTHER: {
      id: 'OTHER',
      shortName: 'KHÁC',
      label: 'Tên đơn vị khác',
      lines: ['', '', '']
    }
  },
  ROLES_LIST: [
    'Giám đốc',
    'Phó Giám đốc',
    'Chuyên viên đào tạo',
    'Kế toán',
    'Khác'
  ],
  TABS: [
    { id: 'tab1', name: 'Chi phí đi lớp', shortName: 'Đi lớp', icon: 'receipt', color: 'blue' },
    { id: 'tab2', name: 'Giảng viên phí', shortName: 'GV phí', icon: 'lecturer', color: 'rose' },
    { id: 'tab3', name: 'Công tác phí', shortName: 'Công tác', icon: 'car', color: 'cyan' },
    { id: 'tab4', name: 'Đề nghị tạm ứng', shortName: 'Tạm ứng', icon: 'wallet', color: 'amber' },
    { id: 'tab5', name: 'Lịch công tác', shortName: 'Lịch CT', icon: 'calendar', color: 'violet' },
    { id: 'tab6', name: 'Mở rộng', shortName: 'Mở rộng', icon: 'spark', color: 'emerald', hasSubmenu: true }
  ],
  EXT_SUBTABS: [
    { id: 'cccd', name: 'Ảnh CCCD', icon: 'card' },
    { id: 'diploma', name: 'Bằng cấp', icon: 'diploma' },
    { id: 'cert', name: 'Chứng chỉ', icon: 'cert' },
    { id: 'qr', name: 'Tạo mã QR', icon: 'qr' }
  ],
  DEFAULT_LECTURER_COLUMNS: [
    'TT',
    'Tên giảng viên',
    'Giảng viên phí',
    'Chuyên đề giảng dạy',
    'Ngày cập nhật'
  ]
};
