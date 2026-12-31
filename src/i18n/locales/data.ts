import type { AppLanguageCode } from '../../lib/clientAccountService';

type DataLang = Exclude<AppLanguageCode, 'pt'>;

// Structured 4-language source entries for siteData.ts content (services, flagship projects, portfolio, clients, process, web projects, store metadata)
const DATA_TRANSLATIONS: Record<string, Record<DataLang, string>> = {
  // === Serviços principais ===
  'Diagnóstico tecnológico, planeamento de infraestruturas, segurança de dados, transformação digital e apoio executivo na aquisição de soluções para empresas e instituições.': {
    en: 'Technology diagnostics, infrastructure planning, data security, digital transformation, and executive support for IT procurement.',
    fr: 'Diagnostic technologique, planification d’infrastructures, sécurité des données, transformation numérique et accompagnement IT.',
    sw: 'Uchunguzi wa teknolojia, mipango ya miundombinu, usalama wa data, mageuzi ya kidijitali na ushauri wa ununuzi wa vifaa.',
    ar: 'التشخيص التقني، تخطيط البنية التحتية، أمن البيانات، التحول الرقمي والدعم التنفيذي لشراء الحلول التقنية.',
  },
  'Assistência técnica contínua ou avulsa, instalação e configuração de redes, servidores, backups, licenciamento e suporte diário a utilizadores presenciais ou remotos.': {
    en: 'Ongoing or on-demand technical support, network and server setup, backups, licensing, and daily on-site or remote user assistance.',
    fr: 'Assistance technique continue ou ponctuelle, installation réseaux et serveurs, sauvegardes, licences et support utilisateur.',
    sw: 'Msaada wa kiufundi wa kudumu au wa mara moja, usakinishaji wa mitandao, seva, nakala rudufu na msaada wa watumiaji.',
    ar: 'دعم فني مستمر أو عند الطلب، تركيب وإعداد الشبكات والخوادم والنسخ الاحتياطي والتراخيص والدعم اليومي.',
  },
  'Desenvolvimento de Páginas e Projetos Web': {
    en: 'Website & Web Project Development',
    fr: 'Développement de Sites et Projets Web',
    sw: 'Uundaji wa Tovuti na Miradi ya Wavuti',
    ar: 'تطوير المواقع ومشاريع الويب',
  },
  'Referências SIGEP & MOÇAMBOLA': {
    en: 'SIGEP & MOÇAMBOLA References',
    fr: 'Références SIGEP & MOÇAMBOLA',
    sw: 'Marejeleo ya SIGEP & MOÇAMBOLA',
    ar: 'مرجعيات SIGEP و MOÇAMBOLA',
  },
  'Criação de websites institucionais, portais comerciais, plataformas de gestão e sistemas web sob medida — incluindo soluções como o SIGEP e o MOÇAMBOLA.': {
    en: 'Creation of institutional websites, commercial portals, management platforms, and custom web systems — including solutions like SIGEP and MOÇAMBOLA.',
    fr: 'Création de sites institutionnels, portails commerciaux, plateformes de gestion et systèmes web sur mesure.',
    sw: 'Uundaji wa tovuti za taasisi, malango ya biashara, majukwaa ya usimamizi na mifumo ya wavuti maalum.',
    ar: 'إنشاء المواقع المؤسسية والبوابات التجارية ومنصات الإدارة وأنظمة الويب المخصصة مثل SIGEP و MOÇAMBOLA.',
  },
  'Oficina de Reparação e Montagem de Computadores': {
    en: 'Computer Repair & Assembly Workshop',
    fr: 'Atelier de Réparation et Montage de PC',
    sw: 'Karakana ya Ukarabati na Uundaji wa Kompyuta',
    ar: 'ورشة صيانة وتجميع الحواسيب',
  },
  'Hardware & Laboratório': {
    en: 'Hardware & Lab',
    fr: 'Matériel & Laboratoire',
    sw: 'Vifaa & Maabara',
    ar: 'الأجهزة والمختبر',
  },
  'Diagnóstico rigoroso e reparação de portáteis e desktops, substituição de componentes, upgrades de desempenho e montagem de computadores personalizados à medida de cada necessidade.': {
    en: 'Thorough diagnostics and repair of laptops and desktops, component replacement, performance upgrades, and custom PC builds.',
    fr: 'Diagnostic rigoureux et réparation de PC portables et fixes, remplacement de composants, mises à niveau et montage sur mesure.',
    sw: 'Uchunguzi makini na ukarabati wa kompyuta, ubadilishaji wa vipuri, uboreshaji wa utendaji na uundaji wa PC maalum.',
    ar: 'تشخيص دقيق وإصلاح الحواسيب المحمولة والمكتبية، استبدال القطع، ترقية الأداء وتجميع الحواسيب حسب الطلب.',
  },
  'Intermediação, aquisição e fornecimento internacional de equipamentos informáticos, peças de reposição, periféricos e mercadorias sob encomenda com acompanhamento completo.': {
    en: 'International sourcing, procurement, and supply of IT equipment, spare parts, peripherals, and custom goods with end-to-end tracking.',
    fr: 'Intermédiation, acquisition et fourniture internationale d’équipements informatiques, pièces et périphériques avec suivi complet.',
    sw: 'Uagizaji na usambazaji wa kimataifa wa vifaa vya TEHAMA, vipuri na bidhaa kwa agizo na ufuatiliaji kamili.',
    ar: 'الوساطة والشراء والتوريد الدولي للمعدات التقنية وقطع الغيار والملحقات حسب الطلب مع متابعة كاملة.',
  },

  // === Projetos Flagship ===
  'Sistema Integrado de Gestão e Planificação Institucional': {
    en: 'Integrated Institutional Management & Planning System',
    fr: 'Système Intégré de Gestion et Planification Institutionnelle',
    sw: 'Mfumo Jumuishi wa Usimamizi na Mipango ya Taasisi',
    ar: 'النظام المتكامل للإدارة والتخطيط المؤسسي',
  },
  'Plataforma web concebida para centralizar a gestão, planificação, administração, acompanhamento de processos e automatização de relatórios institucionais num único ambiente seguro.': {
    en: 'Web platform designed to centralize management, planning, administration, workflow tracking, and automated institutional reporting in one secure environment.',
    fr: 'Plateforme web conçue pour centraliser la gestion, la planification, le suivi des processus et l’automatisation des rapports.',
    sw: 'Jukwaa la wavuti la kuunganisha usimamizi, mipango, ufuatiliaji wa michakato na ripoti za taasisi katika mazingira salama.',
    ar: 'منصة ويب مصممة لتوحيد الإدارة والتخطيط ومتابعة العمليات وأتمتة التقارير المؤسسية في بيئة آمنة واحدة.',
  },
  'Núcleo integrado de gestão': {
    en: 'Integrated management core',
    fr: 'Noyau de gestion intégré',
    sw: 'Msingi jumuishi wa usimamizi',
    ar: 'نواة إدارة متكاملة',
  },
  'Acesso por níveis de permissão': {
    en: 'Role-based access levels',
    fr: 'Accès par niveaux d’autorisation',
    sw: 'Viwango vya ruhusa vya ufikiaji',
    ar: 'صلاحيات وصول متعددة المستويات',
  },
  'Sem instalação local obrigatória': {
    en: 'No local installation required',
    fr: 'Aucune installation locale requise',
    sw: 'Haihitaji usakinishaji wa ndani',
    ar: 'لا يحتاج إلى تثبيت محلي',
  },
  'Plataforma Digital de Acompanhamento Desportivo': {
    en: 'Digital Sports Tracking Platform',
    fr: 'Plateforme Numérique de Suivi Sportif',
    sw: 'Jukwaa la Kidijitali la Kufuatilia Michezo',
    ar: 'منصة رقمية لمتابعة الرياضة',
  },
  'Portal moderno dedicado ao acompanhamento da principal competição nacional de futebol, reunindo jogos, clubes, classificações, resultados e estatísticas com leitura rápida.': {
    en: 'Modern portal covering the premier national football league with fixtures, clubs, standings, results, and fast-reading statistics.',
    fr: 'Portail moderne dédié au championnat national de football : matchs, clubs, classements, résultats et statistiques.',
    sw: 'Tovuti ya kisasa ya kufuatilia ligi kuu ya soka: mechi, klabu, msimamo, matokeo na takwimu.',
    ar: 'بوابة حديثة لمتابعة الدوري الوطني لكرة القدم شاملة المباريات والأندية والترتيب والنتائج والإحصائيات.',
  },
  'Estrutura de época completa': {
    en: 'Full season structure',
    fr: 'Structure de saison complète',
    sw: 'Muundo kamili wa msimu',
    ar: 'هيكل موسم كامل',
  },
  'Cobertura de calendário e resultados': {
    en: 'Fixture & results coverage',
    fr: 'Calendrier et résultats complets',
    sw: 'Ratiba na matokeo ya mechi',
    ar: 'تغطية الجدول والنتائج',
  },
  'Leitura imediata em qualquer ecrã': {
    en: 'Instant reading on any screen',
    fr: 'Lecture instantanée sur tout écran',
    sw: 'Inasomwa kirahisi kwenye kila skrini',
    ar: 'قراءة فورية على أي شاشة',
  },
  'Oficina de Reparação & Montagem': {
    en: 'Repair & Assembly Workshop',
    fr: 'Atelier de Réparation & Montage',
    sw: 'Karakana ya Ukarabati & Uundaji',
    ar: 'ورشة الصيانة والتجميع',
  },
  'Laboratório Técnico de Computadores, Upgrades e Estações à Medida': {
    en: 'Technical Lab for Computers, Upgrades & Custom Workstations',
    fr: 'Laboratoire Technique d’Ordinateurs, Upgrades et Stations sur Mesure',
    sw: 'Maabara ya Kompyuta, Uboreshaji na Mashine Maalum',
    ar: 'المختبر التقني للحواسيب والترقيات ومحطات العمل المخصصة',
  },
  'Oficina Técnica': {
    en: 'Technical Workshop',
    fr: 'Atelier Technique',
    sw: 'Karakana ya Kiufundi',
    ar: 'الورشة التقنية',
  },
  'Avaliação clara antes da reparação': {
    en: 'Clear assessment before repair',
    fr: 'Évaluation claire avant réparation',
    sw: 'Tathmini ya wazi kabla ya ukarabati',
    ar: 'تقييم واضح قبل الصيانة',
  },
  'Serviços e peças testados em bancada': {
    en: 'Bench-tested services and parts',
    fr: 'Services et pièces testés en atelier',
    sw: 'Huduma na vipuri vilivyopimwa karakanani',
    ar: 'خدمات وقطع مفحوصة على المنضدة',
  },
  'Configuração adaptada ao seu uso': {
    en: 'Configuration tailored to your use',
    fr: 'Configuration adaptée à votre usage',
    sw: 'Mipangilio inayoendana na matumizi yako',
    ar: 'إعداد مخصص لاستخدامك',
  },
  'Fornecimento Tecnológico e Logística Internacional': {
    en: 'Technology Supply & International Logistics',
    fr: 'Fourniture Technologique et Logistique Internationale',
    sw: 'Usambazaji wa Teknolojia na Usafirishaji wa Kimataifa',
    ar: 'التوريد التقني واللوجستيات الدولية',
  },
  'Atendimento a empresas e particulares': {
    en: 'Serving businesses and individuals',
    fr: 'Service aux entreprises et particuliers',
    sw: 'Tunahudumia kampuni na watu binafsi',
    ar: 'خدمة للشركات والأفراد',
  },
  'Cotações rápidas e detalhadas': {
    en: 'Fast, detailed quotations',
    fr: 'Devis rapides et détaillés',
    sw: 'Nukuu za haraka na za kina',
    ar: 'عروض أسعار سريعة ومفصلة',
  },
  'Acompanhamento de cada etapa': {
    en: 'Tracking at every stage',
    fr: 'Suivi à chaque étape',
    sw: 'Ufuatiliaji wa kila hatua',
    ar: 'متابعة كل مرحلة',
  },

  // === Setores de Clientes ===
  'Instituições Públicas': {
    en: 'Public Institutions',
    fr: 'Institutions Publiques',
    sw: 'Taasisi za Umma',
    ar: 'المؤسسات العامة',
  },
  'Consultoria informática, sistemas de planificação e gestão (SIGEP), manutenção de equipamentos e fornecimento sob medida.': {
    en: 'IT consulting, planning and management systems (SIGEP), equipment maintenance, and tailored procurement.',
    fr: 'Conseil IT, systèmes de planification et gestion (SIGEP), maintenance et fourniture sur mesure.',
    sw: 'Ushauri wa TEHAMA, mifumo ya mipango (SIGEP), matengenezo na usambazaji maalum.',
    ar: 'استشارات تقنية، أنظمة التخطيط والإدارة (SIGEP)، صيانة المعدات والتوريد المخصص.',
  },
  'Direções · Serviços · Departamentos': {
    en: 'Directorates · Services · Departments',
    fr: 'Directions · Services · Départements',
    sw: 'Kurugenzi · Huduma · Idara',
    ar: 'المديريات · الخدمات · الأقسام',
  },
  'Empresas e PMEs': {
    en: 'Businesses & SMEs',
    fr: 'Entreprises & PME',
    sw: 'Makampuni & SME',
    ar: 'الشركات والمؤسسات الصغيرة',
  },
  'Suporte técnico contínuo, desenvolvimento de páginas web, redes corporativas e importação de equipamentos informáticos.': {
    en: 'Ongoing technical support, web development, corporate networks, and IT hardware imports.',
    fr: 'Support technique continu, création web, réseaux d’entreprise et import de matériel IT.',
    sw: 'Msaada wa kudumu, uundaji wa tovuti, mitandao ya kampuni na uagizaji wa vifaa.',
    ar: 'دعم فني مستمر، تطوير المواقع، شبكات الشركات واستيراد المعدات التقنية.',
  },
  'Escritórios · Comércio · Indústria': {
    en: 'Offices · Retail · Industry',
    fr: 'Bureaux · Commerce · Industrie',
    sw: 'Ofisi · Biashara · Viwanda',
    ar: 'المكاتب · التجارة · الصناعة',
  },
  'Entidades Desportivas e Sociais': {
    en: 'Sports & Social Organizations',
    fr: 'Entités Sportives et Sociales',
    sw: 'Mashirika ya Michezo na Kijamii',
    ar: 'الكيانات الرياضية والاجتماعية',
  },
  'Plataformas digitais de acompanhamento de competições (MOÇAMBOLA), websites institucionais e apoio técnico em eventos.': {
    en: 'Digital competition platforms (MOÇAMBOLA), institutional websites, and event technical support.',
    fr: 'Plateformes numériques sportives (MOÇAMBOLA), sites institutionnels et support événementiel.',
    sw: 'Majukwaa ya michezo (MOÇAMBOLA), tovuti za taasisi na msaada wa matukio.',
    ar: 'منصات رقمية للمنافسات (MOÇAMBOLA)، مواقع مؤسسية ودعم تقني للفعاليات.',
  },
  'Ligas · Clubes · Associações': {
    en: 'Leagues · Clubs · Associations',
    fr: 'Ligues · Clubs · Associations',
    sw: 'Ligi · Klabu · Vyama',
    ar: 'الدوريات · الأندية · الجمعيات',
  },
  'Particulares e Empreendedores': {
    en: 'Individuals & Entrepreneurs',
    fr: 'Particuliers et Entrepreneurs',
    sw: 'Watu Binafsi na Wajasiriamali',
    ar: 'الأفراد ورواد الأعمال',
  },
  'Reparação e montagem de computadores na nossa oficina, páginas web profissionais e encomendas internacionais de tecnologia.': {
    en: 'Computer repair and assembly in our workshop, professional websites, and international tech orders.',
    fr: 'Réparation et montage de PC en atelier, sites web pros et commandes internationales.',
    sw: 'Ukarabati na uundaji wa PC karakanani, tovuti za kitaalamu na maagizo ya nje.',
    ar: 'صيانة وتجميع الحواسيب في ورشتنا، مواقع احترافية وطلبات دولية للتقنية.',
  },
  'Estudantes · Profissionais · Negócios': {
    en: 'Students · Professionals · Businesses',
    fr: 'Étudiants · Professionnels · Affaires',
    sw: 'Wanafunzi · Wataalamu · Biashara',
    ar: 'الطلاب · المهنيون · الأعمال',
  },

  // === Etapas do Processo ===
  'Contacto e Diagnóstico': {
    en: 'Contact & Assessment',
    fr: 'Contact et Diagnostic',
    sw: 'Mawasiliano na Uchunguzi',
    ar: 'التواصل والتشخيص',
  },
  'Analisamos a sua necessidade — seja consultoria, projeto web, reparação na oficina ou pedido de importação/exportação.': {
    en: 'We evaluate your need — whether consulting, a web project, workshop repair, or import/export order.',
    fr: 'Nous analysons votre besoin : conseil, projet web, réparation ou import/export.',
    sw: 'Tunachambua mahitaji yako — ushauri, wavuti, ukarabati au uagizaji.',
    ar: 'نحلل احتياجك سواء كان استشارة أو مشروع ويب أو صيانة أو استيراد وتصدير.',
  },
  'Proposta Transparente': {
    en: 'Transparent Proposal',
    fr: 'Proposition Transparente',
    sw: 'Pendekezo la Wazi',
    ar: 'عرض شفاف',
  },
  'Apresentamos o plano técnico, os prazos estimados, especificações e orçamento detalhado antes de iniciar qualquer trabalho.': {
    en: 'We present the technical plan, timelines, specifications, and detailed budget before starting any work.',
    fr: 'Nous présentons le plan technique, les délais et le devis détaillé avant tout travail.',
    sw: 'Tunatoa mpango wa kiufundi, muda na bajeti ya kina kabla ya kuanza kazi.',
    ar: 'نقدم الخطة الفنية والمواعيد والمواصفات والميزانية المفصلة قبل بدء أي عمل.',
  },
  'Execução e Testes': {
    en: 'Execution & Testing',
    fr: 'Exécution et Tests',
    sw: 'Utekelezaji na Majaribio',
    ar: 'التنفيذ والاختبار',
  },
  'Desenvolvimento do sistema, intervenção em bancada ou coordenação logística com atualizações claras em cada fase.': {
    en: 'System development, bench repair, or logistics coordination with clear updates at every stage.',
    fr: 'Développement, intervention en atelier ou logistique avec suivi à chaque étape.',
    sw: 'Uundaji wa mfumo, ukarabati au usafirishaji na taarifa wazi kwa kila hatua.',
    ar: 'تطوير النظام أو العمل الفني أو التنسيق اللوجستي مع تحديثات واضحة في كل مرحلة.',
  },
  'Entrega e Acompanhamento': {
    en: 'Delivery & Follow-Up',
    fr: 'Livraison et Suivi',
    sw: 'Utoaji na Ufuatiliaji',
    ar: 'التسليم والمتابعة',
  },
  'Validação conjunta com o cliente, entrega documentada e suporte técnico contínuo para garantir tranquilidade.': {
    en: 'Joint validation with the client, documented delivery, and ongoing technical support for peace of mind.',
    fr: 'Validation conjointe, livraison documentée et support technique continu.',
    sw: 'Uhakiki wa pamoja na mteja, utoaji wenye nyaraka na msaada wa kudumu.',
    ar: 'مراجعة مشتركة مع العميل وتسليم موثق ودعم فني مستمر لراحة بالك.',
  },

  // === Projetos Web ===
  'Projecto Loja Online': {
    en: 'Online Store Project',
    fr: 'Projet Boutique en Ligne',
    sw: 'Mradi wa Duka Mtandaoni',
    ar: 'مشروع المتجر الإلكتروني',
  },
  'Plataforma de comércio electrónico': {
    en: 'E-commerce platform',
    fr: 'Plateforme e-commerce',
    sw: 'Jukwaa la biashara mtandaoni',
    ar: 'منصة تجارة إلكترونية',
  },
  'Plataforma de comércio electrónico.': {
    en: 'E-commerce platform.',
    fr: 'Plateforme e-commerce.',
    sw: 'Jukwaa la biashara mtandaoni.',
    ar: 'منصة تجارة إلكترونية.',
  },
  'Sistema de Gestão Escolar': {
    en: 'School Management System',
    fr: 'Système de Gestion Scolaire',
    sw: 'Mfumo wa Usimamizi wa Shule',
    ar: 'نظام إدارة المدارس',
  },
  'Comércio Electrónico': {
    en: 'E-Commerce',
    fr: 'E-Commerce',
    sw: 'Biashara Mtandaoni',
    ar: 'التجارة الإلكترونية',
  },
  'Arquitectura e catálogo de produtos': {
    en: 'Architecture & product catalog',
    fr: 'Architecture et catalogue produits',
    sw: 'Muundo na katalogi ya bidhaa',
    ar: 'الهندسة وكتالوج المنتجات',
  },
  'Carrinho de compras e checkout responsivo': {
    en: 'Shopping cart & responsive checkout',
    fr: 'Panier et paiement responsive',
    sw: 'Kikapu na malipo yanayofaa simu',
    ar: 'سلة التسوق والدفع المتجاوب',
  },
  'Integração de pagamentos móveis e e-mail': {
    en: 'Mobile payment & email integration',
    fr: 'Intégration paiements mobiles et e-mail',
    sw: 'Muunganisho wa malipo ya simu na barua pepe',
    ar: 'ربط الدفع عبر الهاتف والبريد الإلكتروني',
  },
  'Painel administrativo de encomendas e stock': {
    en: 'Admin dashboard for orders & inventory',
    fr: 'Tableau admin commandes et stock',
    sw: 'Jopo la admin la maagizo na stoo',
    ar: 'لوحة إدارة الطلبات والمخزون',
  },
  'Montra e Catálogo Principal': {
    en: 'Storefront & Main Catalog',
    fr: 'Vitrine et Catalogue Principal',
    sw: 'Duka na Katalogi Kuu',
    ar: 'الواجهة والكتالوج الرئيسي',
  },
  'Carrinho e Experiência Multi-Dispositivo': {
    en: 'Cart & Multi-Device Experience',
    fr: 'Panier et Expérience Multi-Appareils',
    sw: 'Kikapu na Matumizi kwenye Vifaa Vyote',
    ar: 'السلة وتجربة الأجهزة المتعددة',
  },

  // === Portfólio & Destaques ===
  'Painel Executivo e Planificação SIGEP': {
    en: 'SIGEP Executive Dashboard & Planning',
    fr: 'Tableau Exécutif et Planification SIGEP',
    sw: 'Dashibodi ya Uongozi na Mipango SIGEP',
    ar: 'لوحة القيادة والتخطيط في SIGEP',
  },
  'Central de Jogos e Classificação MOÇAMBOLA': {
    en: 'MOÇAMBOLA Match Center & Standings',
    fr: 'Centre de Matchs et Classement MOÇAMBOLA',
    sw: 'Kituo cha Mechi na Msimamo MOÇAMBOLA',
    ar: 'مركز المباريات والترتيب في MOÇAMBOLA',
  },
  'Montagem de Estações e Reparação Avançada': {
    en: 'Workstation Assembly & Advanced Repair',
    fr: 'Montage de Stations et Réparation Avancée',
    sw: 'Uundaji wa Mashine na Ukarabati wa Hali ya Juu',
    ar: 'تجميع محطات العمل والصيانة المتقدمة',
  },
  'Fornecimento e Logística de Equipamentos TI': {
    en: 'IT Equipment Supply & Logistics',
    fr: 'Fourniture et Logistique d’Équipements IT',
    sw: 'Usambazaji na Usafirishaji wa Vifaa vya TEHAMA',
    ar: 'توريد ولوجستيات معدات تقنية المعلومات',
  },
  'Páginas Institucionais e Portais Corporativos': {
    en: 'Institutional Websites & Corporate Portals',
    fr: 'Sites Institutionnels et Portails d’Entreprise',
    sw: 'Tovuti za Taasisi na Malango ya Kampuni',
    ar: 'المواقع المؤسسية والبوابات التجارية',
  },
  'Consultoria, Redes e Suporte Empresarial': {
    en: 'Consulting, Networks & Business Support',
    fr: 'Conseil, Réseaux et Support Entreprise',
    sw: 'Ushauri, Mitandao na Msaada wa Biashara',
    ar: 'الاستشارات والشبكات ودعم الأعمال',
  },
  'Consultoria & Serviços': {
    en: 'Consulting & Services',
    fr: 'Conseil & Services',
    sw: 'Ushauri & Huduma',
    ar: 'الاستشارات والخدمات',
  },
};

export function getDataTranslations(lang: DataLang): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [ptKey, map] of Object.entries(DATA_TRANSLATIONS)) {
    out[ptKey] = map[lang];
  }
  return out;
}
