import { useState, useEffect, useRef, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore'; 
import { useNavigate } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { useCart } from '../../contexts/CartContext';
import { toast } from 'react-toastify';
import { 
  HomeContainer, HeroSection, SectionContainer, ProductSlider, HomeCard, 
  ReviewsSection, ReviewCard, FooterContainer, ModalOverlay, ModalContent, 
  LeftColumn, RightColumn, CloseButton, SelectionItem, QuantityControl, 
  SelectionList, TotalFooter, AddCartButton, VerMaisButton, VideoModalOverlay,
  VideoContainer, FixedCatalogButton, BrandCardsContainer, BrandVideoCard,
  ModalInfoBox, ModalTitle, ModalDescription, VariantBoxWrapper, VariantBalloonWrapper, 
  VariantBalloon, VariantMainBox, VariantImgCol, VariantAddBtn, VariantDescText, 
  AvulsosTitle, ActiveVariantImg, ActiveVariantCol, FooterPriceCol, FooterActionCol, MobileCloseButton,
  CloseButtonWrapper, SwipeHint, ModalMobileHeader, ModalWhatsAppButton, MobileScrollIndicator // TODOS IMPORTADOS AQUI
} from './styles';

import PantaVideo from '../../../public/Gravando 2026-03-16 100835.mp4'
import ViaVideo from '../../../public/Vídeo_Personalizado_Para_Imagens.mp4'
import CharVideo from '../../../public/Linhas.mp4'
import NatuVideo from '../../../public/Natu_Charm_Vídeo_Pronto.mp4'

function AutoSlider({ images, intervalMs }: { images: string[], intervalMs: number }) {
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
  return <img src={parsedImages[idx]} alt="slide" loading="lazy" decoding="async" />;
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
  isExternalLink?: boolean; targetCod?: string;
  modalColor?: string; isVariantWithoutKit?: boolean;
}

type DisplayItem = Product & {
  uid: string;
  isParentCard?: boolean;
  isStandaloneVariant?: boolean;
  variantData?: ProductVariant;
};

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedProduct, setSelectedProduct] = useState<DisplayItem | null>(null);
  const [kitQuantity, setKitQuantity] = useState(0); 
  const [variantsQuantities, setVariantsQuantities] = useState<{[key: string]: number}>({});
  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);

  const { addToCart } = useCart();
  const navigate = useNavigate();

  // --- LÓGICA DO NOVO INDICADOR DE SCROLL MOBILE ---
  const modalContentRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(false);

  const handleModalScroll = () => {
    if (modalContentRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = modalContentRef.current;
      setIsAtBottom(Math.ceil(scrollTop + clientHeight) >= scrollHeight - 20);
    }
  };

  useEffect(() => {
    if (selectedProduct) {
      setIsAtBottom(false);
      setTimeout(handleModalScroll, 100); 
    }
  }, [selectedProduct]);

  const getOptimizedUrl = (url?: string, width = 400) => {
    if (!url) return '';
    if (!url.includes('cloudinary.com')) return url;
    if (url.includes('/upload/w_') || url.includes('/upload/q_')) return url;
    return url.replace('/upload/', `/upload/w_${width},c_limit,q_auto:eco,f_auto/`);
  };

  useEffect(() => {
    async function fetchHomeProducts() {
      try {
        const productsRef = collection(db, 'home_products');
        const snapshot = await getDocs(productsRef);
        const fetchedProducts = snapshot.docs.map(doc => ({ 
          id: doc.id, ...doc.data() 
        })) as Product[];
        setProducts(fetchedProducts);
      } catch (error) { 
        console.error("Erro ao buscar produtos:", error); 
      } finally { 
        setLoading(false); 
      }
    }
    fetchHomeProducts();
  }, []);

  const displayProducts = useMemo(() => {
    const list: DisplayItem[] = [];
    products.forEach(p => {
       if (p.isVariantWithoutKit && p.variants && p.variants.length > 0) {
          list.push({ ...p, isParentCard: true, uid: p.id });
          p.variants.forEach(v => {
             list.push({
                ...p, uid: `${p.id}-${v.id}`, isStandaloneVariant: true, variantData: v,
                name: v.name, 
                price: v.price || p.price,
                imageUrl: v.imageUrl || p.imageUrl, description: v.description || p.description,
                modalImageUrl: v.imageUrl || p.modalImageUrl || p.imageUrl,
                modalColor: v.modalColor || p.modalColor,
                category: v.category || p.category, 
                brand: v.brand || p.brand           
             });
          });
       } else {
          list.push({ ...p, uid: p.id });
       }
    });
    return list;
  }, [products]);

  const handleProductAction = (item: DisplayItem) => {
    if (item.isExternalLink) {
      let url = `/catalogo?marca=${encodeURIComponent(item.brand || '')}`;
      if (item.targetCod) url += `&produto=${encodeURIComponent(item.targetCod)}`;
      navigate(url);
    } else {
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
    }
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
    if (!isVariantWithoutKitMode) {
       total += (selectedProduct.price || 0) * kitQuantity; 
    }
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
      product.variants.forEach(v => {
        if (v.imageUrl) imgs.push(v.imageUrl);
      });
    }
    return imgs.length > 0 ? imgs : ['https://via.placeholder.com/800'];
  };

  const highlights = displayProducts.filter(p => p.homeSection === 'highlight');
  const bestSellers = displayProducts.filter(p => p.homeSection === 'bestseller');

  const renderProductSlider = (productList: DisplayItem[]) => (
    <ProductSlider>
      {productList?.map((prod) => {
        let btnText = "Ver mais";
        if (prod.isVariantWithoutKit && prod.isParentCard) btnText = "Ver Opções de Sabores";
        else if (prod.variants && prod.variants.length > 2 && !prod.isStandaloneVariant) btnText = "Ver Kit e Variantes";

        return (
          <HomeCard key={prod.uid}>
            {prod.mediaType === 'video' && prod.videoUrl ? (
              <div className="video-wrapper" onClick={() => handleProductAction(prod)}>
                <video src={prod.videoUrl} autoPlay muted loop playsInline style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                <div className="play-overlay"><span>Ver Detalhes</span></div>
              </div>
            ) : (
              <img 
                src={getOptimizedUrl(prod.imageUrl, 400) || 'https://via.placeholder.com/400'} 
                alt={prod.name} 
                onClick={() => handleProductAction(prod)} 
                style={{ cursor: 'pointer' }}
              />
            )}
            <div className="info">
              <h3>{prod.name}</h3>
              <p>{prod.description}</p>
              <VerMaisButton onClick={() => handleProductAction(prod)}>
                {btnText}
              </VerMaisButton>
            </div>
          </HomeCard>
        )
      })}
    </ProductSlider>
  );

  const variantCount = Array.isArray(selectedProduct?.variants) ? selectedProduct!.variants!.length : 0;
  const isVariantWithoutKitMode = selectedProduct?.isVariantWithoutKit === true;
  const isKitMode = variantCount > 2 && !isVariantWithoutKitMode;
  const currentModalColor = selectedProduct?.modalColor || '#f8e2f6';

  if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Carregando vitrine...</div>;

  return (
    <HomeContainer>

      <FixedCatalogButton>
        <button onClick={() => navigate('/catalogo')}>🛍️ Catálogo Completo</button>
      </FixedCatalogButton>

      <HeroSection>
        <img src="/image-removebg-preview(1).png" alt="Cosméticos Shop" className="hero-logo" />
        <p>A excelência em produtos profissionais agora ao seu alcance.</p>
      </HeroSection>

      <SectionContainer>
        <h2>🔥 Destaques da Semana</h2>
        <SwipeHint>👉 Deslize para o lado para ver mais</SwipeHint>
        {highlights.length > 0 ? renderProductSlider(highlights) : <p>Novidades em breve.</p>}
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

      <SectionContainer>
        <h2>⭐ Mais Vendidos</h2>
        <SwipeHint>👉 Deslize para o lado para ver mais</SwipeHint>
        {bestSellers.length > 0 ? renderProductSlider(bestSellers) : <p>Confira nossos sucessos.</p>}
      </SectionContainer>

      <ReviewsSection>
        <div className="container">
          <h2>Depoimentos 💬</h2>
          <div className="reviews-grid">
            <ReviewCard>
              <div className="user"><span>A</span> Ana Paula</div>
              <p>"Qualidade de salão em casa!"</p>
            </ReviewCard>
          </div>
        </div>
      </ReviewsSection>

      <FooterContainer>
        <div className="footer-content">
          <div className="column"><h3>Sobre Nós</h3><p>Sua beleza é nossa prioridade.</p></div>
          <div className="column"><h3>Atendimento</h3><p>contato@cosmeticoshop.com.br</p></div>
          <div className="column"><h3>Segurança</h3><p>🔒 Site Protegido por SSL</p></div>
        </div>
        <div className="footer-bottom"><p>&copy; {new Date().getFullYear()} Cosméticos Shop.</p></div>
      </FooterContainer>

      {/* --- O MODAL COM AS 3 LÓGICAS CLONADAS DO CATÁLOGO --- */}
      {selectedProduct && (
        <ModalOverlay onClick={handleCloseModal}>
          <ModalContent 
            ref={modalContentRef} 
            onScroll={handleModalScroll} 
            onClick={e => e.stopPropagation()} 
            $modalColor={currentModalColor} 
            $kitMode={isKitMode || (isVariantWithoutKitMode && selectedProduct.isParentCard)}
          >
            
            {/* NOVO HEADER MOBILE (95% e Fixado) */}
            <ModalMobileHeader>
              <ModalWhatsAppButton href="https://wa.me/5500000000000" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.305-.88-.653-1.474-1.46-1.647-1.757-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .1 5.392.097 11.947c0 2.096.546 4.142 1.585 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.945-5.393 11.947-11.948a11.82 11.82 0 0 0-3.533-8.431"/>
                </svg>
              </ModalWhatsAppButton>
              <MobileCloseButton onClick={handleCloseModal}>&times;</MobileCloseButton>
            </ModalMobileHeader>

            {/* LÓGICA 3A: PAI DA VARIANTE SEM KIT (O Agrupador Principal) */}
            {(selectedProduct.isVariantWithoutKit && selectedProduct.isParentCard) ? (
              <>
                <LeftColumn $isSmall>
                  <div className='img-container'>
                    <AutoSlider images={getSafeModalImages(selectedProduct)} intervalMs={3000} />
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
                     <MobileScrollIndicator $hide={isAtBottom}>
                        <div className="arrow">▼</div>
                     </MobileScrollIndicator>
                     <span className="total-text">Total: <strong>{formatPrice(calculateTotal())}</strong></span>
                     <AddCartButton onClick={handleAddToCart} disabled={calculateTotal() === 0}>Adicionar Itens</AddCartButton>
                  </TotalFooter>
                </RightColumn>
              </>
            ) : 

            /* LÓGICA 2: MODO KIT (+ DE 2 VARIANTES COMUNS) */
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
                     <MobileScrollIndicator $hide={isAtBottom}>
                        <div className="arrow">▼</div>
                     </MobileScrollIndicator>
                     <span className="total-text">Total: <strong>{formatPrice(calculateTotal())}</strong></span>
                     <AddCartButton onClick={handleAddToCart} disabled={calculateTotal() === 0}>Adicionar Itens</AddCartButton>
                  </TotalFooter>
                </RightColumn>
              </>
            ) : 

            /* LÓGICA 1: MODO SIMPLES ORIGINAL (< 3 var OU Variante Avulsa) */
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
                    <MobileScrollIndicator $hide={isAtBottom}>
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

      {videoModalUrl && (
        <VideoModalOverlay onClick={() => setVideoModalUrl(null)}>
          <VideoContainer onClick={(e) => e.stopPropagation()}>
            <button className="close-video" onClick={() => setVideoModalUrl(null)}>&times;</button>
            <video src={videoModalUrl} controls autoPlay style={{width: '100%', height: '100%'}} />
          </VideoContainer>
        </VideoModalOverlay>
      )}
    </HomeContainer>
  );
}