/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ClientsSection } from './components/ClientsSection';
import { ConsultancyPage } from './components/ConsultancyPage';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ItServicesPlatformPage } from './components/ItServicesPlatformPage';
import { PageHeader } from './components/PageHeader';
import { PortfolioSection } from './components/PortfolioSection';
import { ProjectModal, type ModalContent } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { QuoteDrawer, type OrderItem } from './components/QuoteDrawer';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import { ServicesSection } from './components/ServicesSection';
import { StorePage } from './components/StorePage';
import { WebProjectDetailView } from './components/WebProjectDetailView';
import { WebProjectsPage } from './components/WebProjectsPage';
import { WorkshopPlatformPage } from './components/WorkshopPlatformPage';
import { PcBuilderPage } from './components/PcBuilderPage';
import { StoreCheckoutModal } from './components/StoreCheckoutModal';
import { EmployeePortalPage } from './components/EmployeePortalPage';
import { DirectorPortalPage } from './components/DirectorPortalPage';
import {
  FLAGSHIP_PROJECTS,
  IMAGES,
  WEB_PROJECTS,
  type PortfolioItem,
  type ProjectItem,
  type StoreProduct,
} from './data/siteData';
import { PAGE_TITLES, pageToHash, parseHashRoute, type PageId } from './routes';

const QUOTE_STORAGE_KEY = 'hd_computer_quote_list';

const SERVICE_PAGE_TITLES: Record<string, string> = {
  'importacao-exportacao': 'Importação e Exportação',
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(() =>
    parseHashRoute(window.location.hash)
  );
  const [selectedService, setSelectedService] = useState<string>('');
  const [initialStoreProductId, setInitialStoreProductId] = useState<string | null>(null);
  const [isStoreCheckoutOpen, setIsStoreCheckoutOpen] = useState(false);
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);
  const [quoteDrawerOpen, setQuoteDrawerOpen] = useState(false);
  const [orderItems, setOrderItems] = useState<OrderItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(QUOTE_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((entry: unknown): OrderItem | null => {
          if (typeof entry === 'string') {
            return { id: entry, title: entry, kind: 'service', quantity: 1 };
          }
          if (
            entry &&
            typeof entry === 'object' &&
            'id' in entry &&
            'title' in entry &&
            'kind' in entry
          ) {
            const obj = entry as Partial<OrderItem>;
            return {
              id: String(obj.id),
              title: String(obj.title),
              kind: obj.kind === 'product' ? 'product' : 'service',
              price: typeof obj.price === 'number' ? obj.price : undefined,
              sku: typeof obj.sku === 'string' ? obj.sku : undefined,
              quantity:
                typeof obj.quantity === 'number' && obj.quantity > 0 ? obj.quantity : 1,
            };
          }
          return null;
        })
        .filter((x): x is OrderItem => x !== null);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(orderItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [orderItems]);

  useEffect(() => {
    document.title = PAGE_TITLES[activePage];
  }, [activePage]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = useCallback((page: PageId, serviceTitle?: string) => {
    if (serviceTitle) {
      setSelectedService(serviceTitle);
    }
    setActivePage(page);
    const nextHash = pageToHash(page);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const serviceQuoteTitles = orderItems
    .filter((i) => i.kind === 'service')
    .map((i) => i.title);

  const productQuantities = orderItems.reduce<Record<string, number>>((acc, item) => {
    if (item.kind === 'product') {
      acc[item.id] = item.quantity;
    }
    return acc;
  }, {});

  const totalOrderCount = orderItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleToggleQuoteItem = (serviceTitle: string) => {
    setOrderItems((prev) =>
      prev.some((item) => item.id === serviceTitle && item.kind === 'service')
        ? prev.filter((item) => !(item.id === serviceTitle && item.kind === 'service'))
        : [...prev, { id: serviceTitle, title: serviceTitle, kind: 'service', quantity: 1 }]
    );
  };

  const handleAddProduct = (product: StoreProduct, quantity: number) => {
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.id === product.id && i.kind === 'product');
      if (existing) {
        return prev.map((i) =>
          i.id === product.id && i.kind === 'product'
            ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.name,
          kind: 'product',
          price: product.price,
          sku: product.sku,
          quantity,
        },
      ];
    });
  };

  const handleUpdateOrderQuantity = (id: string, delta: number) => {
    setOrderItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleOpenStoreProduct = useCallback(
    (productId: string) => {
      setInitialStoreProductId(productId);
      navigateTo('loja');
    },
    [navigateTo]
  );

  const handleOpenProject = (project: ProjectItem) => {
    if (project.id === 'sigep') {
      navigateTo('sigep');
      return;
    }
    if (project.id === 'mocambola') {
      navigateTo('mocambola');
      return;
    }
    setModalContent({
      title: project.title,
      subtitle: project.subtitle,
      category: project.category,
      year: project.year,
      summary: project.summary,
      challenge: project.challenge,
      solution: project.solution,
      highlights: project.highlights,
      image: project.image,
      imageAlt: project.imageAlt,
      demoType: project.demoType,
      serviceOption: project.serviceOption,
    });
  };

  const handleOpenPortfolioItem = (item: PortfolioItem) => {
    if (item.linkedProjectId) {
      const linked = FLAGSHIP_PROJECTS.find((p) => p.id === item.linkedProjectId);
      if (linked) {
        handleOpenProject(linked);
        return;
      }
    }
    setModalContent({
      title: item.title,
      subtitle: item.context,
      category: item.category,
      year: item.year,
      summary: item.summary,
      highlights: item.deliverables,
      image: item.image,
      imageAlt: item.imageAlt,
      serviceOption: item.serviceOption,
    });
  };

  const renderPage = () => {
    if (activePage in SERVICE_PAGE_TITLES) {
      const quoteLabel = SERVICE_PAGE_TITLES[activePage];
      return (
        <ServiceDetailPage
          pageId={activePage}
          isInQuote={serviceQuoteTitles.includes(quoteLabel)}
          onToggleQuote={handleToggleQuoteItem}
          onNavigate={navigateTo}
        />
      );
    }

    if (
      activePage === 'sigep' ||
      activePage === 'mocambola' ||
      activePage === 'loja-online' ||
      activePage === 'sistema-escolar'
    ) {
      const wp = WEB_PROJECTS.find((p) => p.id === activePage);
      const quoteLabel = wp?.serviceOption ?? 'Desenvolvimento de Páginas e Projetos Web';
      return (
        <WebProjectDetailView
          key={activePage}
          projectId={activePage}
          isInQuote={serviceQuoteTitles.includes(quoteLabel)}
          onToggleQuote={handleToggleQuoteItem}
          onNavigate={navigateTo}
        />
      );
    }

    switch (activePage) {
      case 'oficina-reparacao':
        return <WorkshopPlatformPage onNavigate={navigateTo} />;

      case 'montagem-pcs':
        return <PcBuilderPage onNavigate={navigateTo} />;

      case 'servicos-informaticos':
        return <ItServicesPlatformPage onNavigate={navigateTo} />;

      case 'consultoria-ti':
        return <ConsultancyPage initialTab="solicitar" onNavigate={navigateTo} />;

      case 'painel-admin':
        return <ConsultancyPage initialTab="admin" onNavigate={navigateTo} />;

      case 'painel-funcionario':
        return <EmployeePortalPage onNavigate={navigateTo} />;

      case 'painel-director':
        return <DirectorPortalPage onNavigate={navigateTo} />;

      case 'projetos-web':
        return (
          <WebProjectsPage
            isInQuote={serviceQuoteTitles.includes('Desenvolvimento de Páginas e Projetos Web')}
            onToggleQuote={handleToggleQuoteItem}
            onNavigate={navigateTo}
          />
        );

      case 'loja':
        return (
          <StorePage
            productQuantities={productQuantities}
            initialProductId={initialStoreProductId}
            onClearInitialProduct={() => setInitialStoreProductId(null)}
            onAddProduct={handleAddProduct}
            onNavigate={navigateTo}
          />
        );

      case 'destaques':
        return (
          <>
            <PageHeader
              breadcrumbLabel="Projetos & Destaques"
              kicker="SIGEP · MOÇAMBOLA · Oficina · Comércio Internacional"
              title="Projetos e operações em destaque"
              description="Conheça as plataformas desenvolvidas, o nosso laboratório de reparação e montagem de computadores e as linhas de importação e exportação."
              onNavigateHome={() => navigateTo('inicio')}
              onRequestProposal={() => navigateTo('contactos')}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <ProjectsSection
              onOpenProject={handleOpenProject}
              onRequestSimilar={(service) => navigateTo('contactos', service)}
            />
          </>
        );

      case 'portfolio':
        return (
          <>
            <PageHeader
              breadcrumbLabel="Portfólio"
              kicker="Trabalhos & Demonstrações"
              title="Portfólio de projetos e capacidades"
              description="Filtre por área de atuação para explorar os nossos trabalhos em consultoria, sistemas web, oficina técnica e importação e exportação."
              image={IMAGES.digitalSolutions}
              imageAlt="Portfólio de soluções digitais e sistemas web"
              onNavigateHome={() => navigateTo('inicio')}
              onRequestProposal={() => navigateTo('contactos')}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <PortfolioSection onOpenPortfolioItem={handleOpenPortfolioItem} />
          </>
        );

      case 'clientes':
        return (
          <>
            <PageHeader
              breadcrumbLabel="Clientes"
              kicker="Sectores Atendidos · Metodologia"
              title="Clientes, instituições e organizações atendidas"
              description="Atendimento adaptado a instituições públicas, empresas, entidades desportivas e clientes particulares com processo claro em quatro etapas."
              image={IMAGES.institutionalPortal}
              imageAlt="Edifício institucional moderno representando os clientes atendidos"
              onNavigateHome={() => navigateTo('inicio')}
              onRequestProposal={() => navigateTo('contactos')}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <ClientsSection />
          </>
        );

      case 'sobre':
        return (
          <>
            <PageHeader
              breadcrumbLabel="Sobre Nós"
              kicker="Missão · Visão · Valores · Compromisso"
              title="Sobre a HD Computer"
              description="Empresa moçambicana sediada em Songo, distrito de Cahora Bassa, província de Tete, dedicada a serviços informáticos, equipamentos tecnológicos e soluções digitais."
              onNavigateHome={() => navigateTo('inicio')}
              onRequestProposal={() => navigateTo('contactos')}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <AboutSection onNavigate={navigateTo} />
          </>
        );

      case 'contactos':
        return (
          <>
            <PageHeader
              breadcrumbLabel="Contactos"
              kicker="WhatsApp · E-mail · Pedido de Proposta"
              title="Contactos e atendimento comercial"
              description="Envie o seu pedido de proposta para consultoria, desenvolvimento web, reparação ou montagem de computadores e importação e exportação."
              onNavigateHome={() => navigateTo('inicio')}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <ContactSection preselectedService={selectedService} />
          </>
        );

      case 'inicio':
      default:
        return (
          <>
            <HeroSection
              onContactClick={() => navigateTo('contactos')}
              onNavigate={navigateTo}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <ServicesSection
              quoteItems={serviceQuoteTitles}
              onToggleQuoteItem={handleToggleQuoteItem}
              onSelectService={(service) => navigateTo('contactos', service)}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <ProjectsSection
              onOpenProject={handleOpenProject}
              onRequestSimilar={(service) => navigateTo('contactos', service)}
            />
            <div className="rgb-divider" aria-hidden="true" />
            <ClientsSection />
          </>
        );
    }
  };

  return (
    <ErrorBoundary>
      <div className="app-rgb-shell">
        <div className="app-rgb-frame">
          <div className="app-rgb-inner text-[#0A1628]">
            <Header
              activePage={activePage}
              quoteCount={totalOrderCount}
              onNavigate={navigateTo}
              onOpenQuoteDrawer={() => setQuoteDrawerOpen(true)}
              onOpenProject={handleOpenProject}
              onOpenPortfolioItem={handleOpenPortfolioItem}
              onOpenStoreProduct={handleOpenStoreProduct}
            />

            <div className="rgb-divider" aria-hidden="true" />
            <main className="flex flex-1 flex-col gap-[2px] bg-[#030d1f]">{renderPage()}</main>
            <div className="rgb-divider" aria-hidden="true" />

            <Footer onNavigate={(page) => navigateTo(page)} />

        <ProjectModal
          content={modalContent}
          onClose={() => setModalContent(null)}
          onRequestService={(service) => navigateTo('contactos', service)}
        />

        <QuoteDrawer
          isOpen={quoteDrawerOpen}
          items={orderItems}
          onClose={() => setQuoteDrawerOpen(false)}
          onUpdateQuantity={handleUpdateOrderQuantity}
          onRemoveItem={(id) => setOrderItems((prev) => prev.filter((i) => i.id !== id))}
          onClearItems={() => setOrderItems([])}
          onSendToForm={(firstService) => navigateTo('contactos', firstService)}
          onCheckoutStore={() => setIsStoreCheckoutOpen(true)}
        />

        <StoreCheckoutModal
          isOpen={isStoreCheckoutOpen}
          items={orderItems
            .filter((i) => i.kind === 'product' && typeof i.price === 'number')
            .map((i) => ({
              id: i.id,
              name: i.title,
              price: i.price ?? 0,
              quantity: i.quantity,
            }))}
          onClose={() => setIsStoreCheckoutOpen(false)}
          onOrderSuccess={() => {
            setOrderItems((prev) => prev.filter((i) => i.kind !== 'product'));
            navigateTo('loja');
          }}
        />
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
