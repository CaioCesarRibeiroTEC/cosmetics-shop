import { useState, useEffect, useMemo, useRef } from 'react';
import { collection, getDocs, query, where, limit, startAfter } from 'firebase/firestore';
import { useSearchParams } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { useCart } from '../../contexts/CartContext';
import { toast } from 'react-toastify';

import {
  CatalogContainer, Title, FilterContainer, FilterButton, CategorySelect,
  ProductGrid, ProductCard, ProductInfo, ModalOverlay, ModalContent,
  LeftColumn, RightColumn, CloseButton, SelectionItem, QuantityControl,
  SelectionList, AddCartButton, TotalFooter, FindProducts, SearchContainer,
  MobileFilterContainer, DesktopFilterContainer, MobileNavigateButton,
  FilterPanel, FilterSection, FilterSectionTitle, FilterOptionButton,
  CloseFilterButton, SearchInput, CloseButtonWrapper, ModalInfoBox, 
  ModalTitle, ModalDescription, VariantBoxWrapper, VariantBalloonWrapper, 
  VariantBalloon, VariantMainBox, VariantImgCol, VariantAddBtn, 
  VariantDescText, AvulsosTitle, ActiveVariantImg, ActiveVariantCol, 
  FooterPriceCol, FooterActionCol, MobileCloseButton, ModalMobileHeader, 
  ModalWhatsAppButton, MobileScrollIndicator
} from './styles';
import { Header } from '../../components/header';

// --- COMPONENTES AUXILIARES ---

function AutoSlider({ images, intervalMs }: { images: string[], intervalMs: number }) {
  const [idx, setIdx] = useState(0);
  const imagesRef = JSON.stringify(images);
  
  useEffect(() => {
     const parsedImages = JSON.parse(imagesRef);
     if(parsedImages.length <= 1) return;
     const timer = setInterval(() => setIdx(prev => (prev + 1) % parsedImages.length), intervalMs);
     return () => clearInterval(timer);
  }, [imagesRef, intervalMs]);
  
  const parsedImages = JSON.parse(imagesRef);
  if(!parsedImages.length) return null;

  return <ProgressiveImage src={parsedImages[idx]} alt="slide" />;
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

function ProgressiveImage({ src, alt, width = 400, className, style }: any) {
  const [isLoaded, setIsLoaded] = useState(false);

  let safeUrl = src || '';
  if (safeUrl.includes('cloudinary.com') && safeUrl.includes('/upload/')) {
     safeUrl = safeUrl.replace(/\/upload\/.*?(v\d+\/)/, '/upload/$1');
  }

  const encodedUrl = encodeURIComponent(safeUrl);
  const placeholderSrc = `https://wsrv.nl/?url=${encodedUrl}&w=50&blur=5&q=10&output=webp`;
  const finalSrc = `https://wsrv.nl/?url=${encodedUrl}&w=${width}&q=80&output=webp`;

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...style }}>
      <img
        src={placeholderSrc}
        alt={alt}
        style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover',
          filter: isLoaded ? 'blur(0px)' : 'blur(10px)', opacity: isLoaded ? 0 : 1, transition: 'all 0.5s ease-out', zIndex: 1
        }}
      />
      <img
        src={finalSrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        onError={() => setIsLoaded(true)}
        style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover',
          opacity: isLoaded ? 1 : 0, transition: 'opacity 0.5s ease-in', zIndex: 2
        }}
      />
    </div>
  );
}

// --- INTERFACES ---

interface ProductVariant {
  id: string; name: string; description?: string; price: number; cod?: string; imageUrl?: string;
  modalColor?: string; category?: string; brand?: string; 
}

interface Product {
  id: string; name: string; price: number; imageUrl: string; modalImageUrl?: string;
  description: string; category: string; brand: string; isKit?: boolean;
  variants?: ProductVariant[]; kit1Name?: string; kit1Description?: string; cod?: string;
  modalColor?: string; isVariantWithoutKit?: boolean;
}

type DisplayItem = Product & {
  uid: string;
  isParentCard?: boolean;
  isStandaloneVariant?: boolean;
  variantData?: ProductVariant;
};

// --- PÁGINA PRINCIPAL DO CATÁLOGO ---

export function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeBrandParam = searchParams.get('marca');
  const brandTitle = activeBrandParam || 'Todos nossos Produtos';

  // --- LÓGICA DE NAVEGAÇÃO DE BANNERS INICIALIZADA AQUI ---
  const initialSearch = searchParams.get('busca') || searchParams.get('codigo') || '';
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas as Categorias');

  // Controle de Paginação
  const lastVisibleRef = useRef<any>(null);
  const hasMoreRef = useRef<boolean>(true);
  const observerRef = useRef<HTMLDivElement>(null);

  // Mémoria do Embaralhador Inteligente
  const orderRef = useRef<string[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<DisplayItem | null>(null);
  const [kitQuantity, setKitQuantity] = useState(0);
  const [variantsQuantities, setVariantsQuantities] = useState<{ [key: string]: number }>({});

  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const { addToCart } = useCart();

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

  const getOptimizedUrl = (url: string, width = 400) => {
    if (!url) return '';
    let safeUrl = url;
    if (safeUrl.includes('cloudinary.com') && safeUrl.includes('/upload/')) {
       safeUrl = safeUrl.replace(/\/upload\/.*?(v\d+\/)/, '/upload/$1');
    }
    return `https://wsrv.nl/?url=${encodeURIComponent(safeUrl)}&w=${width}&q=80&output=webp`;
  };

  const fetchProducts = async (isLoadMore = false) => {
    const brandToFilter = activeBrandParam || 'Todas';
    
    let constraints: any[] = [];
    if (brandToFilter !== 'Todas') constraints.push(where('brand', '==', brandToFilter));
    if (selectedCategory !== 'Todas as Categorias') constraints.push(where('category', '==', selectedCategory));

    const isSearching = searchTerm.trim().length > 0;
    
    if (!isSearching) {
      constraints.push(limit(12)); 
      if (isLoadMore && lastVisibleRef.current) {
        constraints.push(startAfter(lastVisibleRef.current));
      }
    }

    try {
      if (!isLoadMore) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const q = query(collection(db, 'products'), ...constraints);
      const snap = await getDocs(q);
      const fetchedProducts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];

      if (!isSearching) {
         lastVisibleRef.current = snap.docs[snap.docs.length - 1];
         hasMoreRef.current = snap.docs.length === 12;
      } else {
         hasMoreRef.current = false;
      }

      if (isLoadMore) {
        setProducts(prev => {
           const newIds = new Set(fetchedProducts.map(p => p.id));
           const filteredPrev = prev.filter(p => !newIds.has(p.id));
           return [...filteredPrev, ...fetchedProducts];
        });
      } else {
        setProducts(fetchedProducts);
      }
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Garante que a barra de pesquisa seja atualizada caso a URL mude repentinamente (Back button)
  useEffect(() => {
    const busca = searchParams.get('busca');
    const codigo = searchParams.get('codigo');
    if (busca) setSearchTerm(busca);
    else if (codigo) setSearchTerm(codigo);
  }, [searchParams]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      lastVisibleRef.current = null;
      hasMoreRef.current = true;
      fetchProducts(false);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [activeBrandParam, selectedCategory, searchTerm]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreRef.current && !loadingMore && !loading) {
         fetchProducts(true);
      }
    }, { threshold: 0.1 });

    if (observerRef.current) observer.observe(observerRef.current);
    
    return () => observer.disconnect();
  }, [loading, loadingMore]);

  const handleEnterBrand = (brandName: string) => {
    if (brandName === 'Todas') { setSearchParams({}); } 
    else { setSearchParams({ marca: brandName }); }
    setSearchTerm(''); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredProducts = products.filter(product => {
    const searchLower = searchTerm.toLowerCase();
    if (!searchLower) return true; 

    const parentMatchSearch = (product.name || '').toLowerCase().includes(searchLower) || (product.cod || '').toLowerCase().includes(searchLower);
    let isMatch = parentMatchSearch;

    if (!isMatch && product.isVariantWithoutKit && product.variants) {
      const variantMatches = product.variants.some(v => {
        const vName = v.name || '';
        const vCod = v.cod || '';
        return vName.toLowerCase().includes(searchLower) || vCod.toLowerCase().includes(searchLower);
      });
      isMatch = variantMatches;
    }
    return isMatch;
  });

  const displayProducts = useMemo(() => {
    const list: DisplayItem[] = [];
    
    filteredProducts.forEach(p => {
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

    const newItems = list.filter(item => !orderRef.current.includes(item.uid));

    for (let i = newItems.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newItems[i], newItems[j]] = [newItems[j], newItems[i]];
    }

    newItems.forEach(item => orderRef.current.push(item.uid));

    list.sort((a, b) => orderRef.current.indexOf(a.uid) - orderRef.current.indexOf(b.uid));

    return list;
  }, [filteredProducts]);

  const handleOpenModal = (item: DisplayItem) => {
    setSelectedProduct(item);
    setKitQuantity(0); 
    const newVariantsQuantities: { [key: string]: number } = {};
    
    if (item.isStandaloneVariant && item.variantData) {
       newVariantsQuantities[item.variantData.id] = 1;
       setKitQuantity(1);
    } else if (!item.isVariantWithoutKit && (item.variants?.length || 0) <= 2) {
       setKitQuantity(1);
    } else if (!item.isVariantWithoutKit && !item.isKit) {
       setKitQuantity(1);
    }
    
    setVariantsQuantities(newVariantsQuantities);
  };

  // ==============================================================
  // MAGIA DA NAVEGAÇÃO: ABERTURA DE MODAL AUTOMÁTICA E LIMPEZA
  // ==============================================================
  useEffect(() => {
    const codigo = searchParams.get('codigo');
    
    // Se existe um código na URL e a lista de produtos acabou de ser populada
    if (codigo && displayProducts.length > 0 && !selectedProduct) {
      
      const productToOpen = displayProducts.find(p => {
         if (p.cod?.toLowerCase() === codigo.toLowerCase()) return true;
         if (p.isStandaloneVariant && p.variantData?.cod?.toLowerCase() === codigo.toLowerCase()) return true;
         if (p.variants?.some(v => v.cod?.toLowerCase() === codigo.toLowerCase())) return true;
         return false;
      });
      
      if (productToOpen) {
        // Abre o modal do produto
        handleOpenModal(productToOpen);
        
        // Remove o código da URL silenciosamente e limpa a barra de pesquisa
        searchParams.delete('codigo');
        setSearchParams(searchParams, { replace: true });
        setSearchTerm(''); 
      }
    }
  }, [displayProducts, searchParams, selectedProduct, setSearchParams]);


  const handleCloseModal = () => setSelectedProduct(null);
  const handleKitChange = (delta: number) => setKitQuantity(prev => Math.max(0, prev + delta));
  const handleVariantChange = (id: string, delta: number) => {
    setVariantsQuantities(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const calculateTotal = () => {
    if (!selectedProduct) return 0;
    if (selectedProduct.isStandaloneVariant) return selectedProduct.price * kitQuantity;

    const variantCount = selectedProduct.variants?.length || 0;
    const isVariantWithoutKitMode = selectedProduct.isVariantWithoutKit || false;

    if (variantCount <= 2 && !isVariantWithoutKitMode) return (selectedProduct.price || 0) * kitQuantity;
    
    let total = 0;
    if (!isVariantWithoutKitMode) {
       total += (selectedProduct.price || 0) * kitQuantity; 
    }
    if (selectedProduct.variants) {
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
      const variantCount = selectedProduct.variants?.length || 0;
      const isVariantWithoutKitMode = selectedProduct.isVariantWithoutKit || false;

      if (variantCount <= 2 && !isVariantWithoutKitMode) {
        if (kitQuantity > 0) {
          let finalName = selectedProduct.name;
          if (variantCount > 0) finalName = `${selectedProduct.name} (${selectedProduct.variants!.map(v=>v.name).join(' + ')})`;
          addToCart({ ...selectedProduct, name: finalName, cod: selectedProduct.cod }, kitQuantity);
          added = true;
        }
      } else {
        if (kitQuantity > 0 && !isVariantWithoutKitMode) {
          addToCart({ ...selectedProduct, name: selectedProduct.kit1Name || selectedProduct.name, cod: selectedProduct.cod }, kitQuantity);
          added = true;
        }
        if (selectedProduct.variants) {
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
  
  const variantCount = selectedProduct?.variants?.length || 0;
  const isVariantWithoutKitMode = selectedProduct?.isVariantWithoutKit || false;
  const isKitMode = variantCount > 2 && !isVariantWithoutKitMode;
  
  const currentModalColor = selectedProduct?.modalColor || '#f8e2f6';

  return (
    <CatalogContainer>
      <Header />
      
      {/* --- MENU FILTROS E BUSCA --- */}
      <MobileFilterContainer>
        {!isFilterPanelOpen ? (
          <><MobileNavigateButton onClick={() => setIsFilterPanelOpen(true)}>🔍 Navegar / Filtrar</MobileNavigateButton><Title>{brandTitle}</Title></>
        ) : (
          <FilterPanel>
            <div className="panel-header"><h3>Filtros e Busca</h3><CloseFilterButton onClick={() => setIsFilterPanelOpen(false)}>&times;</CloseFilterButton></div>
            <FilterSection><FilterSectionTitle>MARCAS</FilterSectionTitle><div className="options-group">{['Todas', 'Panta NEOskin', 'Via Charm', 'Charmelle', 'Natucharm'].map(brand => (<FilterOptionButton key={brand} active={(!activeBrandParam && brand === 'Todas') || activeBrandParam === brand} onClick={() => handleEnterBrand(brand)}>{brand}</FilterOptionButton>))}</div></FilterSection>
            <FilterSection><FilterSectionTitle>CATEGORIAS</FilterSectionTitle><div className="options-group">{['Todas as Categorias', 'Cabelo', 'Rosto', 'Corpo', 'Perfume', 'Kit'].map(cat => (<FilterOptionButton key={cat} active={selectedCategory === cat} onClick={() => setSelectedCategory(cat)}>{cat}</FilterOptionButton>))}</div></FilterSection>
            <FilterSection><FilterSectionTitle>NOME / CÓDIGO</FilterSectionTitle><SearchInput type="text" placeholder="Buscar por nome ou código..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></FilterSection>
          </FilterPanel>
        )}
      </MobileFilterContainer>

      <DesktopFilterContainer>
        <Title>{brandTitle}</Title>
        <FilterContainer>{['Todas', 'Panta NEOskin', 'Via Charm', 'Charmelle', 'Natucharm'].map(brand => (<FilterButton key={brand} active={(!activeBrandParam && brand === 'Todas') || activeBrandParam === brand} onClick={() => handleEnterBrand(brand)}>{brand}</FilterButton>))}</FilterContainer>
        <FindProducts><CategorySelect value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}><option>Todas as Categorias</option><option>Cabelo</option><option>Rosto</option><option>Corpo</option><option>Perfume</option><option>Kit</option></CategorySelect><SearchContainer><input type="text" placeholder="Buscar por nome ou código do produto..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></SearchContainer></FindProducts>
      </DesktopFilterContainer>

      {/* --- GRID DE PRODUTOS COM SCROLL INFINITO --- */}
      <ProductGrid>
        {loading && displayProducts.length === 0 ? (
           <p style={{ textAlign: 'center', gridColumn: '1/-1', padding: '2rem' }}>A carregar catálogo...</p>
        ) : displayProducts.length > 0 ? (
           displayProducts.map(item => {
             let btnText = "Ver mais";
             if (item.isVariantWithoutKit && item.isParentCard) btnText = "Ver Opções de Sabores";
             else if (item.variants && item.variants.length > 2 && !item.isStandaloneVariant) btnText = "Ver Kit e Variantes";

             const sliderImages = item.isVariantWithoutKit && item.isParentCard && item.variants
                ? [item.imageUrl, ...item.variants.map(v => v.imageUrl).filter(Boolean) as string[]] : [item.imageUrl];

             return (
               <ProductCard key={item.uid} onClick={() => handleOpenModal(item)}>
                 <div className="img-wrapper"><AutoSlider images={sliderImages} intervalMs={1800} /></div>
                 <ProductInfo>
                   <strong>{item.name}</strong><p>{item.description}</p>
                   <button>{btnText}</button>
                 </ProductInfo>
               </ProductCard>
             );
          })
        ) : (
          <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '2rem', color: '#666' }}>Nenhum produto encontrado.</p>
        )}

        {/* --- A LINHA INVISÍVEL DO OBSERVADOR (Faz a paginação funcionar) --- */}
        <div ref={observerRef} style={{ height: '20px', width: '100%', clear: 'both' }} />

        {/* INDICADOR VISUAL DE CARREGAMENTO */}
        {loadingMore && (
           <div style={{ width: '100%', textAlign: 'center', gridColumn: '1/-1', padding: '1rem', color: 'var(--primary)', fontWeight: 'bold' }}>
             Carregando mais produtos...
           </div>
        )}
      </ProductGrid>

      {/* --- RENDERIZAÇÃO CONDICIONAL DOS MODAIS --- */}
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
              <ModalWhatsAppButton href="https://wa.me/5562999856268" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.305-.88-.653-1.474-1.46-1.647-1.757-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .1 5.392.097 11.947c0 2.096.546 4.142 1.585 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.945-5.393 11.947-11.948a11.82 11.82 0 0 0-3.533-8.431"/>
                </svg>
              </ModalWhatsAppButton>
              <MobileCloseButton onClick={handleCloseModal}>&times;</MobileCloseButton>
            </ModalMobileHeader>

            {/* ========================================================= */}
            {/* LÓGICA 3A: PAI DA VARIANTE SEM KIT (O Agrupador Principal)*/}
            {/* ========================================================= */}
            {(selectedProduct.isVariantWithoutKit && selectedProduct.isParentCard) ? (
              <>
                <LeftColumn $isSmall>
                  <div className='img-container'>
                    <AutoSlider 
                       images={[selectedProduct.modalImageUrl || selectedProduct.imageUrl, ...(selectedProduct.variants?.map(v=>v.imageUrl).filter(Boolean) as string[] || [])]} 
                       intervalMs={3000} 
                    />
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
                    {selectedProduct.variants?.map(v => {
                       const qty = variantsQuantities[v.id] || 0;
                       
                       return (
                         <VariantBoxWrapper key={v.id}>
                            <VariantBalloonWrapper>
                               <VariantBalloon>
                                  {v.name}
                               </VariantBalloon>
                               <VariantBalloon $isPrice>
                                  {formatPrice(v.price)}
                               </VariantBalloon>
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
                               <VariantDescText>
                                  {v.description || 'Nenhuma descrição disponível.'}
                               </VariantDescText>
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

            /* ========================================================= */
            /* LÓGICA 2: MODO KIT (+ DE 2 VARIANTES COMUNS)              */
            /* ========================================================= */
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

                    <div style={{width:'100%', display:'flex', alignItems:'center', justifyContent:'center'}}>
                      <AvulsosTitle>Itens Avulsos:</AvulsosTitle>

                    </div>

                    <DynamicScrollBox style={{width: '100%', padding: '5px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly', gap: '10px'}}>                        
                      {selectedProduct.variants?.map(v => {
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

            /* ========================================================= */
            /* LÓGICA 1: MODO SIMPLES ORIGINAL (< 3 var OU Variante Avulsa) */
            /* ========================================================= */
            (
              <>
                <LeftColumn>
                  <div className='img-container'>
                    <img src={getOptimizedUrl(selectedProduct.modalImageUrl || selectedProduct.imageUrl, 800)} alt={selectedProduct.name} />
                  </div>
                </LeftColumn>

                <RightColumn>
                  <CloseButton onClick={handleCloseModal} className="absolute">&times;</CloseButton>
                 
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
                          {!selectedProduct.isStandaloneVariant && selectedProduct.variants?.map(v => `✔️ ${v.name}`).join(' ')}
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
    </CatalogContainer>
  );
}