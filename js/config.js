window.APP_CONFIG = {
  APP_VERSION: '3.0.0',
  APP_NAME: 'Quyết toán & Theo dõi Đào tạo',
  SESSION_DURATION_MS: 8 * 60 * 60 * 1000, // 8 giờ
  LOCKOUT_DURATION_MS: 2 * 60 * 60 * 1000, // 2 giờ
  MAX_LOGIN_ATTEMPTS: 5,
  SYNC_INTERVAL_MS: 10000, // 10 giây
  MAX_IMAGE_SIZE_BYTES: 5 * 1024 * 1024, // 5MB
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
    { id: 'tab5', name: 'Lịch công tác', shortName: 'Lịch CT', icon: 'calendar', color: 'violet' }
  ],
  DEFAULT_LECTURER_COLUMNS: [
    'TT',
    'Tên giảng viên',
    'Giảng viên phí',
    'Chuyên đề giảng dạy',
    'Ngày cập nhật'
  ]
};
