import { useState, useEffect, useRef, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore'; 
import { useNavigate } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { useCart } from '../../contexts/CartContext';
import { toast } from 'react-toastify';
import { 
  HomeContainer, HeroSection, SectionContainer, ProductSlider, HomeCard, 
  FooterContainer, ModalOverlay, ModalContent, 
  LeftColumn, RightColumn, CloseButton, SelectionItem, QuantityControl, 
  SelectionList, TotalFooter, AddCartButton, VerMaisButton,
  FixedCatalogButton, BrandCardsContainer, BrandVideoCard,
  ModalInfoBox, ModalTitle, ModalDescription, VariantBoxWrapper, VariantBalloonWrapper, 
  VariantBalloon, VariantMainBox, VariantImgCol, VariantAddBtn, VariantDescText, 
  AvulsosTitle, ActiveVariantImg, ActiveVariantCol, FooterPriceCol, FooterActionCol, MobileCloseButton,
  CloseButtonWrapper, SwipeHint, ModalMobileHeader, ModalWhatsAppButton, MobileScrollIndicator,
  PriceTag, CatalogHomeCard
} from './styles';

import PantaVideo from '../../../public/Gravando 2026-03-16 100835.mp4'
import ViaVideo from '../../../public/Vídeo_Personalizado_Para_Imagens.mp4'
import CharVideo from '../../../public/Linhas.mp4'
import NatuVideo from '../../../public/Natu_Charm_Vídeo_Pronto.mp4'
import DevIcon from '../../../public/download.png'

// --- COMPONENTES AUXILIARES ---

function AutoSlider({ images, intervalMs }: { images: {url: string, type: string}[], intervalMs: number }) {
  const [idx, setIdx] = useState(0);
  const imagesRef = JSON.stringify(images || []);
  
  useEffect(() => {
     const parsedImages = JSON.parse(imagesRef);
     if (!Array.isArray(parsedImages) || parsedImages.length <= 1) return;
     const timer = setInterval(() => setIdx(prev => (prev + 1) % parsedImages.length), intervalMs);
     return () => clearInterval(timer);
  }, [imagesRef, intervalMs]);
  
  const parsedImages = JSON.parse(imagesRef);
  if (!Array.isArray(parsedImages) || parsedImages.length === 0) return null;
  
  const currentMedia = parsedImages[idx];

  if (currentMedia.type === 'video') {
    return <video src={currentMedia.url} autoPlay muted loop playsInline style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
  }
  return <img src={currentMedia.url} alt="slide" loading="lazy" decoding="async" style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px'}} />;
}

function DynamicScrollBox({ children, className, style, ...props }: any) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasScroll, setHasScroll] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollHeight, clientHeight, scrollTop } = scrollRef.current;
      const scrollable = scrollHeight > clientHeight + 5;
      setHasScroll(scrollable);
      setIsAtBottom(Math.ceil(scrollTop + clientHeight) >= scrollHeight - 5);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    const observer = new MutationObserver(checkScroll);
    if (scrollRef.current) observer.observe(scrollRef.current, { childList: true, subtree: true });
    const timer = setTimeout(checkScroll, 300);
    return () => {
      window.removeEventListener('resize', checkScroll);
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [children]);

  const baseJustify = style?.justifyContent || 'center';

  return (
    <div style={{ position: 'relative', display: 'flex', flex: 1, minHeight: 0, width: '100%', marginBottom: '5px' }}>
      <div 
        {...props}
        ref={scrollRef}
        className={className} 
        style={{ 
          ...style, 
          border: hasScroll ? '2px solid #f8e2f6' : '2px solid transparent',
          overflowY: hasScroll ? 'auto' : 'hidden',
          justifyContent: hasScroll ? 'flex-start' : baseJustify,
          marginBottom: 0, 
          width: '100%',
          flex: 1
        }}
        onScroll={(e) => {
          checkScroll();
          if (props.onScroll) props.onScroll(e);
        }}
      >
        {children}
      </div>

      {hasScroll && (
        <div className="mobile-hide-arrow" style={{
          position: 'absolute', bottom: '-12px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 20, pointerEvents: 'none'
        }}>
          <div style={{
            background: 'var(--primary)', color: 'white', borderRadius: '50%',
            width: '24px', height: '24px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
            transition: 'transform 0.3s ease', transform: isAtBottom ? 'rotate(180deg)' : 'rotate(0deg)',
          }}>
            <style>{`
              @keyframes bounceArrow { 0%, 100% { margin-top: 0; } 50% { margin-top: 4px; } }
              @media (max-width: 1024px) { .mobile-hide-arrow { display: none !important; } }
            `}</style>
            <span style={{ fontSize: '10px', animation: 'bounceArrow 1.5s infinite', display: 'block' }}>▼</span>
          </div>
        </div>
      )}
    </div>
  );
}

interface ProductVariant {
  id: string; name: string; description?: string; price: number; cod?: string; imageUrl?: string;
  modalColor?: string; category?: string; brand?: string;
}

interface Product {
  id: string; name: string; price: number; imageUrl: string; modalImageUrl?: string; 
  description: string; category?: string; brand?: string; isKit?: boolean; 
  variants?: ProductVariant[]; kit1Name?: string; kit1Description?: string; cod?: string;
  homeSection?: string; mediaType?: 'image' | 'video'; videoUrl?: string;
  isExternalLink?: boolean; targetCod?: string; brandPage?: string;
  modalColor?: string; isVariantWithoutKit?: boolean; 
  startingPrice?: number; 
  bannerMedia?: {url: string, type: 'image'|'video'}[];
  navType?: 'brand' | 'modal' | 'keyword';
  navValue?: string;
}

type DisplayItem = Product & {
  uid: string;
  isParentCard?: boolean;
  isStandaloneVariant?: boolean;
  variantData?: ProductVariant;
};

export function Home() {
  const [homeProducts, setHomeProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedProduct, setSelectedProduct] = useState<DisplayItem | null>(null);
  const [kitQuantity, setKitQuantity] = useState(0); 
  const [variantsQuantities, setVariantsQuantities] = useState<{[key: string]: number}>({});
  
  const [isPageAtBottom, setIsPageAtBottom] = useState(false);
  const bottomBoundaryRef = useRef<HTMLDivElement>(null);

  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        setIsPageAtBottom(entries[0].isIntersecting);
      },
      { threshold: 0 } 
    );

    if (bottomBoundaryRef.current) {
      observer.observe(bottomBoundaryRef.current);
    }

    return () => observer.disconnect();
  }, [loading]);

  const modalContentRef = useRef<HTMLDivElement>(null);
  const [isModalAtBottom, setIsModalAtBottom] = useState(false);

  const handleModalScroll = () => {
    if (modalContentRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = modalContentRef.current;
      setIsModalAtBottom(Math.ceil(scrollTop + clientHeight) >= scrollHeight - 20);
    }
  };

  useEffect(() => {
    if (selectedProduct) {
      setIsModalAtBottom(false);
      setTimeout(handleModalScroll, 100); 
    }
  }, [selectedProduct]);

  const getOptimizedUrl = (url?: string, width = 400) => {
    if (!url) return '';
    if (!url.includes('cloudinary.com') && !url.includes('firebasestorage')) return url;
    if (url.includes('wsrv.nl')) return url; 
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&q=80&output=webp`;
  };

  useEffect(() => {
    async function fetchAllData() {
      try {
        const homeRef = collection(db, 'home_products');
        const homeSnap = await getDocs(homeRef);
        setHomeProducts(homeSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
      } catch (error) { 
        console.error("Erro ao buscar dados:", error); 
      } finally { 
        setLoading(false); 
      }
    }
    fetchAllData();
  }, []);

  const displayCatalogItems = useMemo(() => {
    const list: DisplayItem[] = [];
    
    const clonedCatalogProducts = homeProducts.filter(p => p.homeSection === 'catalog');

    clonedCatalogProducts.forEach(p => {
       if (p.isVariantWithoutKit && p.variants && p.variants.length > 0) {
          list.push({ ...p, isParentCard: true, uid: p.id });
       } else {
          list.push({ ...p, uid: p.id });
       }
    });
    return list;
  }, [homeProducts]);

  // =========================================
  // NAVEGAÇÃO DOS BANNERS
  // =========================================
  const handleBannerAction = (item: Product) => {
    if (item.navType === 'brand') {
       navigate(`/catalogo?marca=${encodeURIComponent(item.navValue || '')}`);
    } else if (item.navType === 'keyword') {
       navigate(`/catalogo?busca=${encodeURIComponent(item.navValue || '')}`);
    } else if (item.navType === 'modal') {
       // Usamos o parâmetro "codigo" para o modal abrir direto!
       navigate(`/catalogo?codigo=${encodeURIComponent(item.navValue || '')}`);
    }
  };

  const handleProductAction = (item: DisplayItem) => {
    setSelectedProduct(item);
    setKitQuantity(0); 
    const newVariantsQuantities: { [key: string]: number } = {};
    
    const vCount = Array.isArray(item.variants) ? item.variants.length : 0;
    if (item.isStandaloneVariant && item.variantData) {
       newVariantsQuantities[item.variantData.id] = 1;
       setKitQuantity(1);
    } else if (!item.isVariantWithoutKit && vCount <= 2) {
       setKitQuantity(1);
    } else if (!item.isVariantWithoutKit && !item.isKit) {
       setKitQuantity(1);
    }
    
    setVariantsQuantities(newVariantsQuantities);
  };

  const handleCloseModal = () => setSelectedProduct(null);
  const handleKitChange = (delta: number) => setKitQuantity(prev => Math.max(0, prev + delta));
  const handleVariantChange = (id: string, delta: number) => {
    setVariantsQuantities(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const calculateTotal = () => {
    if (!selectedProduct) return 0;
    if (selectedProduct.isStandaloneVariant) return selectedProduct.price * kitQuantity;
    const variantCount = Array.isArray(selectedProduct.variants) ? selectedProduct.variants.length : 0;
    const isVariantWithoutKitMode = selectedProduct.isVariantWithoutKit === true;
    if (variantCount <= 2 && !isVariantWithoutKitMode) return (selectedProduct.price || 0) * kitQuantity;
    
    let total = 0;
    if (!isVariantWithoutKitMode) total += (selectedProduct.price || 0) * kitQuantity; 
    if (Array.isArray(selectedProduct.variants)) {
      selectedProduct.variants.forEach(v => { total += (v.price || 0) * (variantsQuantities[v.id] || 0); });
    }
    return total;
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    let added = false;

    if (selectedProduct.isStandaloneVariant && selectedProduct.variantData && kitQuantity > 0) {
       const finalId = selectedProduct.variantData.id;
       const finalCod = selectedProduct.variantData.cod || selectedProduct.cod;
       addToCart({
          ...selectedProduct, id: finalId, name: selectedProduct.name, price: selectedProduct.price,
          cod: finalCod, imageUrl: selectedProduct.imageUrl
       }, kitQuantity);
       added = true;
    } else {
      const variantCount = Array.isArray(selectedProduct.variants) ? selectedProduct.variants.length : 0;
      const isVariantWithoutKitMode = selectedProduct.isVariantWithoutKit === true;

      if (variantCount <= 2 && !isVariantWithoutKitMode) {
        if (kitQuantity > 0) {
          let finalName = selectedProduct.name;
          if (variantCount > 0 && Array.isArray(selectedProduct.variants)) finalName = `${selectedProduct.name} (${selectedProduct.variants.map(v=>v.name).join(' + ')})`;
          addToCart({ ...selectedProduct, name: finalName, cod: selectedProduct.cod }, kitQuantity);
          added = true;
        }
      } else {
        if (kitQuantity > 0 && !isVariantWithoutKitMode) {
          addToCart({ ...selectedProduct, name: selectedProduct.kit1Name || selectedProduct.name, cod: selectedProduct.cod }, kitQuantity);
          added = true;
        }
        if (Array.isArray(selectedProduct.variants)) {
          selectedProduct.variants.forEach(v => {
            if ((variantsQuantities[v.id] || 0) > 0) {
              addToCart({ 
                 ...selectedProduct, id: v.id, name: `${selectedProduct.name} - ${v.name}`, 
                 price: v.price || 0, cod: v.cod || selectedProduct.cod, imageUrl: v.imageUrl || selectedProduct.imageUrl
              }, variantsQuantities[v.id]);
              added = true;
            }
          });
        }
      }
    }

    if (added) { toast.success('Adicionado ao carrinho!'); handleCloseModal(); }
  };

  const formatPrice = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const getSafeModalImages = (product: DisplayItem) => {
    const mainImg = product.modalImageUrl || product.imageUrl;
    const imgs = mainImg ? [mainImg] : [];
    if (Array.isArray(product.variants)) {
      product.variants.forEach(v => { if (v.imageUrl) imgs.push(v.imageUrl); });
    }
    return imgs.length > 0 ? imgs : ['https://via.placeholder.com/800'];
  };

  const destaquesDasLojas = homeProducts.filter(p => p.homeSection === 'highlight');

  const renderBannerSlider = (productList: Product[]) => (
    <ProductSlider>
      {productList?.map((prod) => {
        const mediaArray = prod.bannerMedia && prod.bannerMedia.length > 0 
           ? prod.bannerMedia 
           : [{ url: prod.imageUrl || '', type: prod.mediaType || 'image' }];

        return (
          <HomeCard key={prod.id}>
            <div className="video-wrapper" onClick={() => handleBannerAction(prod)}>
              {mediaArray.length > 1 ? (
                <AutoSlider images={mediaArray as any} intervalMs={3000} />
              ) : (
                mediaArray[0].type === 'video' ? (
                  <video src={mediaArray[0].url} autoPlay muted loop playsInline style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                ) : (
                  <img src={getOptimizedUrl(mediaArray[0].url, 400)} alt={prod.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                )
              )}
              <div className="play-overlay"><span>Descubra</span></div>
            </div>
            
            <div className="info">
              <h3>{prod.name}</h3>
              <p>{prod.description}</p>
              
              {prod.startingPrice ? 
                (
                  <PriceTag>
                    <span className="label">A partir de</span>
                    <span className="value">{formatPrice(prod.startingPrice)}</span>
                  </PriceTag>
                ) 
              : 
                <VerMaisButton onClick={() => handleBannerAction(prod)}>
                  Ver Mais
                </VerMaisButton>}
            </div>
          </HomeCard>
        )
      })}
    </ProductSlider>
  );

  const renderProductSlider = (productList: DisplayItem[]) => (
    <ProductSlider>
      {productList?.map((prod) => {
        let btnText = "Ver Detalhes";
        if (prod.isVariantWithoutKit && prod.isParentCard) btnText = "Ver Opções";
        else if (prod.variants && prod.variants.length > 2 && !prod.isStandaloneVariant) btnText = "Ver Kits";

        return (
          <CatalogHomeCard key={prod.uid} onClick={() => handleProductAction(prod)}>
            <div className="img-wrapper">
               <img src={getOptimizedUrl(prod.imageUrl, 400) || 'https://via.placeholder.com/400'} alt={prod.name} style={{ borderRadius: '8px' }} />
            </div>
            
            <div className="info">
              <h3>{prod.name}</h3>
              <p className="desc">{prod.description}</p>
              
              <div className="price-action" style={{ justifyContent: prod.startingPrice ? 'space-between' : 'flex-end' }}>
                {prod.startingPrice ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', marginBottom: '-3px' }}>A partir de</span>
                    <span className="price">{formatPrice(prod.startingPrice)}</span>
                  </div>
                ) : null}
                <button className="buy-btn">{btnText}</button>
              </div>
            </div>
          </CatalogHomeCard>
        )
      })}
    </ProductSlider>
  );

  const variantCount = Array.isArray(selectedProduct?.variants) ? selectedProduct!.variants!.length : 0;
  const isVariantWithoutKitMode = selectedProduct?.isVariantWithoutKit === true;
  const isKitMode = variantCount > 2 && !isVariantWithoutKitMode;
  const currentModalColor = selectedProduct?.modalColor || '#f8e2f6';

  const brands = ['Panta NEOskin', 'Charmelle', 'Natucharm', 'Via Charm'];

  if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Carregando vitrine...</div>;

  return (
    <HomeContainer>

      <FixedCatalogButton>
        <button onClick={() => navigate('/catalogo')}>🛍️ Catálogo Completo</button>
      </FixedCatalogButton>

      <HeroSection>
        <img src="/image-removebg-preview(1).png" alt="Cosméticos Shop" className="hero-logo" />
      </HeroSection>

      <SectionContainer>
        <h2>🔥 Destaques das Lojas</h2>
        <SwipeHint>👉 Deslize para o lado para ver mais</SwipeHint>
        {destaquesDasLojas.length > 0 ? renderBannerSlider(destaquesDasLojas as Product[]) : <p>Nenhum destaque no momento.</p>}
      </SectionContainer>

      <SectionContainer>
        <h2>🎬 Nossas Marcas</h2>
        <SwipeHint>👉 Deslize para o lado para ver mais</SwipeHint>
        <BrandCardsContainer>
          {[
            { name: 'Panta NEOskin', video: PantaVideo, desc: 'Cuidado especializado.' },
            { name: 'Via Charm', video: ViaVideo, desc: 'Performance capilar.' },
            { name: 'Charmelle', video: CharVideo, desc: 'Essência e beleza.' },
            { name: 'Natucharm', video: NatuVideo, desc: 'Cosméticos naturais.' },
          ].map((brand) => (
            <BrandVideoCard key={brand.name} onClick={() => navigate(`/catalogo?marca=${encodeURIComponent(brand.name)}`)}>
              <div className="video-wrapper"><video src={brand.video} autoPlay muted loop playsInline /></div>
              <div className="info"><h3>{brand.name}</h3><p>{brand.desc}</p></div>
            </BrandVideoCard>
          ))}
        </BrandCardsContainer>
      </SectionContainer>

      {/* RENDERIZA OS CLONES NAS RESPECTIVAS MARCAS */}
      {brands.map(brandName => {
         const brandProducts = displayCatalogItems.filter(p => p.brand === brandName);
         if (brandProducts.length === 0) return null; 
         
         return (
           <SectionContainer key={brandName}>
             <h2>⭐ Produtos em Destaque ({brandName})</h2>
             <SwipeHint>👉 Deslize para o lado para ver mais</SwipeHint>
             {renderProductSlider(brandProducts)}
           </SectionContainer>
         );
      })}

      <div ref={bottomBoundaryRef} style={{ height: '1px', width: '100%', clear: 'both' }} />

     <FooterContainer $isAtBottom={isPageAtBottom}>

        <div className="scrollable-area">

          {/* COLUNA 1: DESENVOLVEDOR */}
          <div className="column" id='column1'>
            <span>
              <h6>Desenvolvedor:</h6>
              <img src={DevIcon} alt="Caio" />
            </span>
            <div className="social-links">
              
              <a href="#" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.305-.88-.653-1.474-1.46-1.647-1.757-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .1 5.392.097 11.947c0 2.096.546 4.142 1.585 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.945-5.393 11.947-11.948a11.82 11.82 0 0 0-3.533-8.431"/></svg>
                
              </a>
              <a href="#" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                
              </a>
              
              <a href="#" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                
              </a>
            </div>
          </div>

          <div className='columns'>
    
            {/* COLUNA 2: ATENDIMENTO / LOJA */}
            <div className="column">
              <h3>Charmosa Cosméticos</h3>
              <div style={{justifyContent:'space-around'}} className="social-links">
                {/* Substitua o # pelo link do seu WhatsApp */}
                <a href="#" target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.305-.88-.653-1.474-1.46-1.647-1.757-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .1 5.392.097 11.947c0 2.096.546 4.142 1.585 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.945-5.393 11.947-11.948a11.82 11.82 0 0 0-3.533-8.431"/></svg>
                  
                </a>
                {/* Substitua o # pelo link do seu Instagram */}
                <a href="#" target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                  
                </a>
              </div>
            </div>

            {/*COLUNA 3: SEGURANÇA */}
            <div className="column">
              <h3>Segurança</h3>
              <div className="security-badges">
                <p>🔒 Ambiente 100% Seguro</p>
                <p>🌐 Site Protegido por SSL</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom"><p>&copy; {new Date().getFullYear()} Charmosa Cosméticos. Todos os direitos reservados.</p></div>
      </FooterContainer>

      {/* --- MODAIS DE PRODUTO --- */}
      {selectedProduct && (
        <ModalOverlay onClick={handleCloseModal}>
          <ModalContent 
            ref={modalContentRef} 
            onScroll={handleModalScroll} 
            onClick={e => e.stopPropagation()} 
            $modalColor={currentModalColor} 
            $kitMode={isKitMode || (isVariantWithoutKitMode && selectedProduct.isParentCard)}
          >
            
            <ModalMobileHeader>
              <ModalWhatsAppButton href="https://wa.me/5500000000000" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.305-.88-.653-1.474-1.46-1.647-1.757-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51"/>
                </svg>
              </ModalWhatsAppButton>
              <MobileCloseButton onClick={handleCloseModal}>&times;</MobileCloseButton>
            </ModalMobileHeader>

            {(selectedProduct.isVariantWithoutKit && selectedProduct.isParentCard) ? (
              <>
                <LeftColumn $isSmall>
                  <div className='img-container'>
                     {/* Passa as imagens tratadas para o Autoslider */}
                    <AutoSlider images={getSafeModalImages(selectedProduct).map(url => ({url, type: 'image'}))} intervalMs={3000} />
                  </div>
                  <ModalInfoBox className="mt-3">
                     <ModalTitle>{selectedProduct.name}</ModalTitle>
                     <ModalDescription>{selectedProduct.description}</ModalDescription>
                  </ModalInfoBox>
                </LeftColumn>

                <RightColumn $padLarge>
                  <CloseButtonWrapper>
                     <CloseButton onClick={handleCloseModal}>&times;</CloseButton>
                  </CloseButtonWrapper>

                  <SelectionList as={DynamicScrollBox}>
                    {Array.isArray(selectedProduct.variants) && selectedProduct.variants.map(v => {
                       const qty = variantsQuantities[v.id] || 0;
                       return (
                         <VariantBoxWrapper key={v.id}>
                            <VariantBalloonWrapper>
                               <VariantBalloon>{v.name}</VariantBalloon>
                               <VariantBalloon $isPrice>{formatPrice(v.price)}</VariantBalloon>
                            </VariantBalloonWrapper>
                            <VariantMainBox>
                               <VariantImgCol>
                                  <img src={getOptimizedUrl(v.imageUrl || selectedProduct.imageUrl, 200)} alt={v.name} />
                                  {qty === 0 ? (
                                     <VariantAddBtn onClick={() => handleVariantChange(v.id, 1)}>Adicionar</VariantAddBtn>
                                  ) : (
                                     <QuantityControl className="full-width">
                                        <button onClick={() => handleVariantChange(v.id, -1)}>-</button>
                                        <span>{qty}</span>
                                        <button onClick={() => handleVariantChange(v.id, 1)}>+</button>
                                     </QuantityControl>
                                  )}
                               </VariantImgCol>
                               <VariantDescText>{v.description || 'Nenhuma descrição disponível.'}</VariantDescText>
                            </VariantMainBox>
                         </VariantBoxWrapper>
                       )
                    })}
                  </SelectionList>

                  <TotalFooter>
                     <MobileScrollIndicator $hide={isModalAtBottom}>
                        <div className="arrow">▼</div>
                     </MobileScrollIndicator>
                     <span className="total-text">Total: <strong>{formatPrice(calculateTotal())}</strong></span>
                     <AddCartButton onClick={handleAddToCart} disabled={calculateTotal() === 0}>Adicionar Itens</AddCartButton>
                  </TotalFooter>
                </RightColumn>
              </>
            ) : 

            isKitMode ? (
              <>
                <LeftColumn>
                  <div className='img-container'>
                    <img src={getOptimizedUrl(selectedProduct.modalImageUrl || selectedProduct.imageUrl, 800)} alt={selectedProduct.name} />
                  </div>
                  <ModalInfoBox className="mt-3">
                     <ModalTitle>{selectedProduct.name}</ModalTitle>
                     <ModalDescription>{selectedProduct.description}</ModalDescription>
                  </ModalInfoBox>
                </LeftColumn>

                <RightColumn $padLarge>
                  <CloseButtonWrapper>
                     <CloseButton onClick={handleCloseModal}>&times;</CloseButton>
                  </CloseButtonWrapper>

                  <SelectionList style={{ border: 'none', padding: 0, overflow: 'visible' }}>
                    {selectedProduct.isKit && (
                       <SelectionItem style={{ marginBottom: '1.5rem' }}>
                          <div className="details">
                             <strong>{selectedProduct.kit1Name || 'Kit Completo'}</strong>
                             <small>{selectedProduct.kit1Description || 'Coleção inteira.'}</small>
                          </div>
                          <div className="pricing">
                             <span className="price">{formatPrice(selectedProduct.price || 0)}</span>
                             <QuantityControl>
                                <button onClick={() => handleKitChange(-1)}>-</button>
                                <span>{kitQuantity}</span>
                                <button onClick={() => handleKitChange(1)}>+</button>
                             </QuantityControl>
                          </div>
                       </SelectionItem>
                    )}

                    <AvulsosTitle>Avulsos:</AvulsosTitle>

                    <DynamicScrollBox style={{width: '100%', padding: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly', gap: '10px'}}>                        
                      {Array.isArray(selectedProduct.variants) && selectedProduct.variants.map(v => {
                        const qty = variantsQuantities[v.id] || 0;
                        return (
                            <SelectionItem key={v.id} $isActive={qty > 0}>
                                {qty > 0 ? (
                                  <>
                                    <ActiveVariantImg src={getOptimizedUrl(v.imageUrl || selectedProduct.imageUrl, 200)} alt={v.name} />
                                    <ActiveVariantCol>
                                        <span>{formatPrice(v.price)}</span>
                                        <QuantityControl>
                                          <button onClick={() => handleVariantChange(v.id, -1)}>-</button>
                                          <span>{qty}</span>
                                          <button onClick={() => handleVariantChange(v.id, 1)}>+</button>
                                        </QuantityControl>
                                    </ActiveVariantCol>
                                  </>
                                ) : (
                                  <>
                                    <div className="details">
                                        <strong>{v.name}</strong>
                                        <small>{v.description}</small>
                                    </div>
                                    <div className="pricing">
                                        <span className="price">{formatPrice(v.price)}</span>
                                        <VariantAddBtn onClick={() => handleVariantChange(v.id, 1)}>Adicionar</VariantAddBtn>
                                    </div>
                                  </>
                                )}
                            </SelectionItem>
                        )
                        })}
                    </DynamicScrollBox>
                  </SelectionList>

                  <TotalFooter>
                     <MobileScrollIndicator $hide={isModalAtBottom}>
                        <div className="arrow">▼</div>
                     </MobileScrollIndicator>
                     <span className="total-text">Total: <strong>{formatPrice(calculateTotal())}</strong></span>
                     <AddCartButton onClick={handleAddToCart} disabled={calculateTotal() === 0}>Adicionar Itens</AddCartButton>
                  </TotalFooter>
                </RightColumn>
              </>
            ) : 

            (
              <>
                <LeftColumn>
                  <div className='img-container'>
                    <img src={getOptimizedUrl(selectedProduct.modalImageUrl || selectedProduct.imageUrl, 800)} alt={selectedProduct.name} />
                  </div>
                </LeftColumn>

                <RightColumn>
                  <CloseButtonWrapper>
                     <CloseButton onClick={handleCloseModal}>&times;</CloseButton>
                  </CloseButtonWrapper>
                 
                  <ModalInfoBox className="flex-1">
                    <div style={{ margin: 'auto 0' }}>
                       <ModalTitle>{selectedProduct.name}</ModalTitle>
                       <ModalDescription>{selectedProduct.description}</ModalDescription>
                    </div>
                  </ModalInfoBox>

                  <TotalFooter $alignEnd>
                    <MobileScrollIndicator $hide={isModalAtBottom}>
                        <div className="arrow">▼</div>
                    </MobileScrollIndicator>
                    <FooterPriceCol>
                       <span>{formatPrice(selectedProduct.price)}</span>
                       <QuantityControl>
                          <button onClick={() => handleKitChange(-1)}>-</button>
                          <span>{kitQuantity}</span>
                          <button onClick={() => handleKitChange(1)}>+</button>
                       </QuantityControl>
                    </FooterPriceCol>
                    
                    <FooterActionCol>
                       <span className="variant-checks">
                          {!selectedProduct.isStandaloneVariant && Array.isArray(selectedProduct.variants) && selectedProduct.variants.map(v => `✔️ ${v.name}`).join(' ')}
                       </span>
                       <span className="total-text">Total: <strong>{formatPrice(calculateTotal())}</strong></span>
                       <AddCartButton onClick={handleAddToCart} disabled={kitQuantity === 0}>Adicionar</AddCartButton>
                    </FooterActionCol>
                  </TotalFooter>
                </RightColumn>
              </>
            )}

          </ModalContent>
        </ModalOverlay>
      )}

    </HomeContainer>
  );
}