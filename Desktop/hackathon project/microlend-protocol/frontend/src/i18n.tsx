import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'es' | 'fr' | 'pt' | 'ar' | 'zh';

export interface TranslationKeys {
  // Navigation
  'nav.borrow': string;
  'nav.lend': string;
  'nav.profile': string;

  // Common Actions
  'common.connect': string;
  'common.disconnect': string;
  'common.submit': string;
  'common.cancel': string;
  'common.loading': string;
  'common.error': string;
  'common.success': string;

  // Authentication
  'auth.title': string;
  'auth.subtitle': string;
  'auth.login': string;
  'auth.signup': string;
  'auth.email': string;
  'auth.password': string;
  'auth.name': string;
  'auth.welcome': string;

  // Dashboard
  'dashboard.totalLoans': string;
  'dashboard.totalVolume': string;
  'dashboard.activeUsers': string;
  'dashboard.avgRate': string;

  // Loan Categories
  'loans.equipment': string;
  'loans.skill': string;
  'loans.emergency': string;
  'loans.equipmentDesc': string;
  'loans.skillDesc': string;
  'loans.emergencyDesc': string;

  // Form Fields
  'form.amount': string;
  'form.interestRate': string;
  'form.duration': string;
  'form.currency': string;

  // Status
  'status.active': string;
  'status.pending': string;
  'status.repaid': string;
  'status.defaulted': string;

  // Notifications
  'notification.connected': string;
  'notification.disconnected': string;
  'notification.loanSubmitted': string;
  'notification.paymentSuccess': string;
  'notification.loanFunded': string;

  // Profile
  'profile.reputation': string;
  'profile.creditScore': string;
  'profile.loanHistory': string;
  'profile.communityTrust': string;

  // Analytics
  'analytics.portfolio': string;
  'analytics.marketRates': string;
  'analytics.riskLevel': string;
  'analytics.expectedReturns': string;

  // Social Proof
  'social.trustedBy': string;
  'social.countries': string;
  'social.users': string;
  'social.funded': string;
}

const translations: Record<Language, TranslationKeys> = {
  en: {
    // Navigation
    'nav.borrow': 'Borrow',
    'nav.lend': 'Lend',
    'nav.profile': 'Profile',

    // Common Actions
    'common.connect': 'Connect',
    'common.disconnect': 'Disconnect',
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',

    // Authentication
    'auth.title': 'Welcome to MicroLend',
    'auth.subtitle': 'Decentralized Micro-Credit for Gig Workers',
    'auth.login': 'Login',
    'auth.signup': 'Sign Up',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.name': 'Full Name',
    'auth.welcome': 'Welcome back!',

    // Dashboard
    'dashboard.totalLoans': 'Total Loans',
    'dashboard.totalVolume': 'Volume',
    'dashboard.activeUsers': 'Active Users',
    'dashboard.avgRate': 'Avg Rate',

    // Loan Categories
    'loans.equipment': 'Equipment Financing',
    'loans.skill': 'Skill Development',
    'loans.emergency': 'Emergency Funds',
    'loans.equipmentDesc': 'Laptops, phones, tools for your work',
    'loans.skillDesc': 'Courses, certifications, training',
    'loans.emergencyDesc': 'Urgent needs, unexpected expenses',

    // Form Fields
    'form.amount': 'Loan Amount',
    'form.interestRate': 'Interest Rate (%)',
    'form.duration': 'Duration (Days)',
    'form.currency': 'Currency',

    // Status
    'status.active': 'Active',
    'status.pending': 'Pending',
    'status.repaid': 'Repaid',
    'status.defaulted': 'Defaulted',

    // Notifications
    'notification.connected': 'Wallet Connected!',
    'notification.disconnected': 'Logged Out',
    'notification.loanSubmitted': 'Loan Application Submitted!',
    'notification.paymentSuccess': 'Payment Successful!',
    'notification.loanFunded': 'Loan Funded!',

    // Profile
    'profile.reputation': 'Account & Reputation',
    'profile.creditScore': 'Credit Score',
    'profile.loanHistory': 'Loan History',
    'profile.communityTrust': 'Community Trust',

    // Analytics
    'analytics.portfolio': 'Portfolio Overview',
    'analytics.marketRates': 'Market Rates',
    'analytics.riskLevel': 'Risk Analysis',
    'analytics.expectedReturns': 'Expected Returns',

    // Social Proof
    'social.trustedBy': 'Trusted by Global Gig Workers',
    'social.countries': 'Countries',
    'social.users': 'Users',
    'social.funded': 'Funded',
  },

  es: {
    // Navigation
    'nav.borrow': 'Pedir Prestado',
    'nav.lend': 'Prestar',
    'nav.profile': 'Perfil',

    // Common Actions
    'common.connect': 'Conectar',
    'common.disconnect': 'Desconectar',
    'common.submit': 'Enviar',
    'common.cancel': 'Cancelar',
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.success': 'Éxito',

    // Authentication
    'auth.title': 'Bienvenido a MicroLend',
    'auth.subtitle': 'Microcrédito Descentralizado para Trabajadores Gig',
    'auth.login': 'Iniciar Sesión',
    'auth.signup': 'Registrarse',
    'auth.email': 'Correo Electrónico',
    'auth.password': 'Contraseña',
    'auth.name': 'Nombre Completo',
    'auth.welcome': '¡Bienvenido de vuelta!',

    // Dashboard
    'dashboard.totalLoans': 'Préstamos Totales',
    'dashboard.totalVolume': 'Volumen',
    'dashboard.activeUsers': 'Usuarios Activos',
    'dashboard.avgRate': 'Tasa Promedio',

    // Loan Categories
    'loans.equipment': 'Financiamiento de Equipos',
    'loans.skill': 'Desarrollo de Habilidades',
    'loans.emergency': 'Fondos de Emergencia',
    'loans.equipmentDesc': 'Laptops, teléfonos, herramientas para tu trabajo',
    'loans.skillDesc': 'Cursos, certificaciones, entrenamiento',
    'loans.emergencyDesc': 'Necesidades urgentes, gastos inesperados',

    // Form Fields
    'form.amount': 'Cantidad del Préstamo',
    'form.interestRate': 'Tasa de Interés (%)',
    'form.duration': 'Duración (Días)',
    'form.currency': 'Moneda',

    // Status
    'status.active': 'Activo',
    'status.pending': 'Pendiente',
    'status.repaid': 'Pagado',
    'status.defaulted': 'Incumplido',

    // Notifications
    'notification.connected': '¡Billetera Conectada!',
    'notification.disconnected': 'Sesión Cerrada',
    'notification.loanSubmitted': '¡Solicitud de Préstamo Enviada!',
    'notification.paymentSuccess': '¡Pago Exitoso!',
    'notification.loanFunded': '¡Préstamo Financiado!',

    // Profile
    'profile.reputation': 'Cuenta y Reputación',
    'profile.creditScore': 'Puntuación Crediticia',
    'profile.loanHistory': 'Historial de Préstamos',
    'profile.communityTrust': 'Confianza Comunitaria',

    // Analytics
    'analytics.portfolio': 'Resumen de Portafolio',
    'analytics.marketRates': 'Tasas de Mercado',
    'analytics.riskLevel': 'Análisis de Riesgos',
    'analytics.expectedReturns': 'Retornos Esperados',

    // Social Proof
    'social.trustedBy': 'Confiado por Trabajadores Gig Globales',
    'social.countries': 'Países',
    'social.users': 'Usuarios',
    'social.funded': 'Financiado',
  },

  fr: {
    // Navigation
    'nav.borrow': 'Emprunter',
    'nav.lend': 'Prêter',
    'nav.profile': 'Profil',

    // Common Actions
    'common.connect': 'Connecter',
    'common.disconnect': 'Déconnecter',
    'common.submit': 'Soumettre',
    'common.cancel': 'Annuler',
    'common.loading': 'Chargement...',
    'common.error': 'Erreur',
    'common.success': 'Succès',

    // Authentication
    'auth.title': 'Bienvenue chez MicroLend',
    'auth.subtitle': 'Microcrédit Décentralisé pour Travailleurs Indépendants',
    'auth.login': 'Connexion',
    'auth.signup': 'S\'inscrire',
    'auth.email': 'Email',
    'auth.password': 'Mot de Passe',
    'auth.name': 'Nom Complet',
    'auth.welcome': 'Bienvenue!',

    // Dashboard
    'dashboard.totalLoans': 'Prêts Totaux',
    'dashboard.totalVolume': 'Volume',
    'dashboard.activeUsers': 'Utilisateurs Actifs',
    'dashboard.avgRate': 'Taux Moyen',

    // Loan Categories
    'loans.equipment': 'Financement d\'Équipement',
    'loans.skill': 'Développement de Compétences',
    'loans.emergency': 'Fonds d\'Urgence',
    'loans.equipmentDesc': 'Ordinateurs portables, téléphones, outils pour votre travail',
    'loans.skillDesc': 'Cours, certifications, formation',
    'loans.emergencyDesc': 'Besoins urgents, dépenses imprévues',

    // Form Fields
    'form.amount': 'Montant du Prêt',
    'form.interestRate': 'Taux d\'Intérêt (%)',
    'form.duration': 'Durée (Jours)',
    'form.currency': 'Devise',

    // Status
    'status.active': 'Actif',
    'status.pending': 'En Attente',
    'status.repaid': 'Remboursé',
    'status.defaulted': 'Défaillant',

    // Notifications
    'notification.connected': 'Portefeuille Connecté!',
    'notification.disconnected': 'Déconnecté',
    'notification.loanSubmitted': 'Demande de Prêt Soumise!',
    'notification.paymentSuccess': 'Paiement Réussi!',
    'notification.loanFunded': 'Prêt Financé!',

    // Profile
    'profile.reputation': 'Compte et Réputation',
    'profile.creditScore': 'Score de Crédit',
    'profile.loanHistory': 'Historique des Prêts',
    'profile.communityTrust': 'Confiance Communautaire',

    // Analytics
    'analytics.portfolio': 'Aperçu du Portefeuille',
    'analytics.marketRates': 'Taux du Marché',
    'analytics.riskLevel': 'Analyse des Risques',
    'analytics.expectedReturns': 'Rendements Attendus',

    // Social Proof
    'social.trustedBy': 'Approuvé par les Travailleurs Indépendants Mondiaux',
    'social.countries': 'Pays',
    'social.users': 'Utilisateurs',
    'social.funded': 'Financé',
  },

  pt: {
    // Navigation
    'nav.borrow': 'Emprestar',
    'nav.lend': 'Emprestar',
    'nav.profile': 'Perfil',

    // Common Actions
    'common.connect': 'Conectar',
    'common.disconnect': 'Desconectar',
    'common.submit': 'Enviar',
    'common.cancel': 'Cancelar',
    'common.loading': 'Carregando...',
    'common.error': 'Erro',
    'common.success': 'Sucesso',

    // Authentication
    'auth.title': 'Bem-vindo ao MicroLend',
    'auth.subtitle': 'Microcrédito Descentralizado para Trabalhadores Gig',
    'auth.login': 'Entrar',
    'auth.signup': 'Cadastrar',
    'auth.email': 'Email',
    'auth.password': 'Senha',
    'auth.name': 'Nome Completo',
    'auth.welcome': 'Bem-vindo de volta!',

    // Dashboard
    'dashboard.totalLoans': 'Empréstimos Totais',
    'dashboard.totalVolume': 'Volume',
    'dashboard.activeUsers': 'Usuários Ativos',
    'dashboard.avgRate': 'Taxa Média',

    // Loan Categories
    'loans.equipment': 'Financiamento de Equipamentos',
    'loans.skill': 'Desenvolvimento de Habilidades',
    'loans.emergency': 'Fundos de Emergência',
    'loans.equipmentDesc': 'Laptops, telefones, ferramentas para seu trabalho',
    'loans.skillDesc': 'Cursos, certificações, treinamento',
    'loans.emergencyDesc': 'Necessidades urgentes, despesas inesperadas',

    // Form Fields
    'form.amount': 'Valor do Empréstimo',
    'form.interestRate': 'Taxa de Juros (%)',
    'form.duration': 'Duração (Dias)',
    'form.currency': 'Moeda',

    // Status
    'status.active': 'Ativo',
    'status.pending': 'Pendente',
    'status.repaid': 'Pago',
    'status.defaulted': 'Inadimplente',

    // Notifications
    'notification.connected': 'Carteira Conectada!',
    'notification.disconnected': 'Desconectado',
    'notification.loanSubmitted': 'Solicitação de Empréstimo Enviada!',
    'notification.paymentSuccess': 'Pagamento Bem-sucedido!',
    'notification.loanFunded': 'Empréstimo Financiado!',

    // Profile
    'profile.reputation': 'Conta e Reputação',
    'profile.creditScore': 'Pontuação de Crédito',
    'profile.loanHistory': 'Histórico de Empréstimos',
    'profile.communityTrust': 'Confiança Comunitária',

    // Analytics
    'analytics.portfolio': 'Visão Geral do Portfólio',
    'analytics.marketRates': 'Taxas de Mercado',
    'analytics.riskLevel': 'Análise de Riscos',
    'analytics.expectedReturns': 'Retornos Esperados',

    // Social Proof
    'social.trustedBy': 'Confiado por Trabalhadores Gig Globais',
    'social.countries': 'Países',
    'social.users': 'Usuários',
    'social.funded': 'Financiado',
  },

  ar: {
    // Navigation
    'nav.borrow': 'استعارة',
    'nav.lend': 'إقراض',
    'nav.profile': 'الملف الشخصي',

    // Common Actions
    'common.connect': 'اتصال',
    'common.disconnect': 'قطع الاتصال',
    'common.submit': 'إرسال',
    'common.cancel': 'إلغاء',
    'common.loading': 'جارٍ التحميل...',
    'common.error': 'خطأ',
    'common.success': 'نجح',

    // Authentication
    'auth.title': 'مرحباً بك في مايكروليند',
    'auth.subtitle': 'ائتمان مصغر للعاملين المستقلين',
    'auth.login': 'تسجيل الدخول',
    'auth.signup': 'إنشاء حساب',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.name': 'الاسم الكامل',
    'auth.welcome': 'مرحباً بعودتك!',

    // Dashboard
    'dashboard.totalLoans': 'إجمالي القروض',
    'dashboard.totalVolume': 'الحجم',
    'dashboard.activeUsers': 'المستخدمون النشطون',
    'dashboard.avgRate': 'متوسط السعر',

    // Loan Categories
    'loans.equipment': 'تمويل المعدات',
    'loans.skill': 'تطوير المهارات',
    'loans.emergency': 'صناديق الطوارئ',
    'loans.equipmentDesc': 'أجهزة كمبيوتر محمولة، هواتف، أدوات لعملك',
    'loans.skillDesc': 'دورات، شهادات، تدريب',
    'loans.emergencyDesc': 'الاحتياجات العاجلة، النفقات غير المتوقعة',

    // Form Fields
    'form.amount': 'مبلغ القرض',
    'form.interestRate': 'معدل الفائدة (%)',
    'form.duration': 'المدة (أيام)',
    'form.currency': 'العملة',

    // Status
    'status.active': 'نشط',
    'status.pending': 'معلق',
    'status.repaid': 'مدفوع',
    'status.defaulted': 'متخلف',

    // Notifications
    'notification.connected': 'تم توصيل المحفظة!',
    'notification.disconnected': 'تم تسجيل الخروج',
    'notification.loanSubmitted': 'تم إرسال طلب القرض!',
    'notification.paymentSuccess': 'تم الدفع بنجاح!',
    'notification.loanFunded': 'تم تمويل القرض!',

    // Profile
    'profile.reputation': 'الحساب والسمعة',
    'profile.creditScore': 'نقاط الائتمان',
    'profile.loanHistory': 'تاريخ القروض',
    'profile.communityTrust': 'الثقة المجتمعية',

    // Analytics
    'analytics.portfolio': 'نظرة عامة على المحفظة',
    'analytics.marketRates': 'أسعار السوق',
    'analytics.riskLevel': 'تحليل المخاطر',
    'analytics.expectedReturns': 'العوائد المتوقعة',

    // Social Proof
    'social.trustedBy': 'موثوق به من قبل العاملين المستقلين العالميين',
    'social.countries': 'البلدان',
    'social.users': 'المستخدمون',
    'social.funded': 'ممول',
  },

  zh: {
    // Navigation
    'nav.borrow': '借贷',
    'nav.lend': '出借',
    'nav.profile': '个人资料',

    // Common Actions
    'common.connect': '连接',
    'common.disconnect': '断开连接',
    'common.submit': '提交',
    'common.cancel': '取消',
    'common.loading': '加载中...',
    'common.error': '错误',
    'common.success': '成功',

    // Authentication
    'auth.title': '欢迎来到微贷平台',
    'auth.subtitle': '零工经济者的去中心化微型信贷',
    'auth.login': '登录',
    'auth.signup': '注册',
    'auth.email': '电子邮件',
    'auth.password': '密码',
    'auth.name': '全名',
    'auth.welcome': '欢迎回来！',

    // Dashboard
    'dashboard.totalLoans': '贷款总数',
    'dashboard.totalVolume': '交易量',
    'dashboard.activeUsers': '活跃用户',
    'dashboard.avgRate': '平均利率',

    // Loan Categories
    'loans.equipment': '设备融资',
    'loans.skill': '技能发展',
    'loans.emergency': '紧急资金',
    'loans.equipmentDesc': '笔记本电脑、手机、工作工具',
    'loans.skillDesc': '课程、证书、培训',
    'loans.emergencyDesc': '紧急需求、意外支出',

    // Form Fields
    'form.amount': '贷款金额',
    'form.interestRate': '利率 (%)',
    'form.duration': '期限（天）',
    'form.currency': '货币',

    // Status
    'status.active': '活跃',
    'status.pending': '待处理',
    'status.repaid': '已还清',
    'status.defaulted': '违约',

    // Notifications
    'notification.connected': '钱包已连接！',
    'notification.disconnected': '已登出',
    'notification.loanSubmitted': '贷款申请已提交！',
    'notification.paymentSuccess': '支付成功！',
    'notification.loanFunded': '贷款已资助！',

    // Profile
    'profile.reputation': '账户和声誉',
    'profile.creditScore': '信用评分',
    'profile.loanHistory': '贷款历史',
    'profile.communityTrust': '社区信任',

    // Analytics
    'analytics.portfolio': '投资组合概览',
    'analytics.marketRates': '市场利率',
    'analytics.riskLevel': '风险分析',
    'analytics.expectedReturns': '预期回报',

    // Social Proof
    'social.trustedBy': '全球零工经济者信任',
    'social.countries': '国家',
    'social.users': '用户',
    'social.funded': '资助',
  },
};

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof TranslationKeys) => string;
  languages: { code: Language; name: string; flag: string }[];
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};

interface I18nProviderProps {
  children: ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  // Load language preference from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('microlend-language') as Language;
    if (savedLanguage && translations[savedLanguage]) {
      setLanguage(savedLanguage);
    } else {
      // Detect browser language
      const browserLang = navigator.language.split('-')[0] as Language;
      if (translations[browserLang]) {
        setLanguage(browserLang);
      }
    }
  }, []);

  // Save language preference to localStorage
  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('microlend-language', lang);
  };

  const t = (key: keyof TranslationKeys): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  const languages = [
    { code: 'en' as Language, name: 'English', flag: '🇺🇸' },
    { code: 'es' as Language, name: 'Español', flag: '🇪🇸' },
    { code: 'fr' as Language, name: 'Français', flag: '🇫🇷' },
    { code: 'pt' as Language, name: 'Português', flag: '🇵🇹' },
    { code: 'ar' as Language, name: 'العربية', flag: '🇸🇦' },
    { code: 'zh' as Language, name: '中文', flag: '🇨🇳' },
  ];

  return (
    <I18nContext.Provider value={{ language, setLanguage: handleSetLanguage, t, languages }}>
      {children}
    </I18nContext.Provider>
  );
};