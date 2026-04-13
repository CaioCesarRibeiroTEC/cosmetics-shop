import styled, { keyframes } from 'styled-components';

// ==========================================
// ANIMAÇÕES
// ==========================================

const bounceArrow = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(4px); }
`;

// ==========================================
// ESTILOS GERAIS DO CATÁLOGO E VITRINE
// ==========================================

export const CatalogContainer = styled.main`
  width: 100%;
  max-width: 1700px;
  margin: 0 auto;
  padding: 0.4rem;
  padding-top: 2.8rem;
  background-color: var(--background);
  min-height: 98vh;
  border-radius: 20px;
  
  @media (max-width: 768px) { 
    padding: 1rem;
    padding-top: 5rem;
  }
`;

export const Title = styled.h1`
  text-align: center; 
  color: crimson; 
  margin-bottom: 0.5rem; 
  font-size: 2rem;

  @media (max-width: 768px) {
    margin-bottom: 0.5rem; 
    font-size: 1.5rem;
  }
`;

export const FilterContainer = styled.div`
  display: flex; 
  justify-content: space-evenly; 
  gap: 1rem; 
  margin-bottom: 15px; 
  flex-wrap: wrap;
`;

export const FilterButton = styled.button<{ active: boolean }>`
  padding: 0.3rem 1rem; 
  border: none; 
  border-radius: 50px;
  background-color: ${props => props.active ? 'var(--primary)' : '#e9ecef'};
  color: ${props => props.active ? 'white' : 'var(--text-secondary)'};
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer; 
  transition: all 0.2s ease;

  &:hover { 
    transform: translateY(-2px); 
    filter: brightness(0.95); 
  }
`;

export const FindProducts = styled.div`
  display: flex; 
  justify-content: space-between; 
  margin-bottom: 5px; 
`;

export const SearchContainer = styled.div`
  width: 40%;
  max-width: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 5px;

  input {
    width: 100%;
    padding: 5px;
    border-radius: 30px;
    border: 2px solid #eee;
    font-size: 1rem;
    transition: all 0.2s;
    box-shadow: 0 4px 6px rgba(0,0,0,0.02);
    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    }
  }
`;

export const CategorySelect = styled.select`
  padding: 5px; 
  border-radius: 8px; 
  border: 1px solid var(--border);
  font-size: 1rem; 
  background-color: #2019191c; 
  cursor: pointer; 
  min-width: 280px; 
  outline: none;

  &:focus { 
    border-color: var(--primary); 
    box-shadow: 0 0 0 2px rgba(100, 108, 255, 0.2); 
  }
`;

export const ProductGrid = styled.div`
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 1rem; 
  width: 100%; 
  height: 80vh;
  padding-bottom: 5rem; 
  padding-top: 1rem; 
  overflow-y: auto;
  padding-right: 15px;
  padding-left: 15px;
  border-top: 1px solid #fff;
  border-radius: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    padding-right: 5px;
    padding-left: 5px;
    gap: 1.2rem;
  }
`;

export const ProductCard = styled.div`
  background: #f8e2f6; 
  border-radius: 10px; 
  box-shadow: 0 0 40px rgb(247, 4, 4);
  transition: transform 0.2s, box-shadow 0.2s; 
  display: flex; 
  flex-direction: column; 
  overflow: hidden; 
  cursor: pointer; 
  height: 700px; 
  padding: 5px;

  @media (max-width: 768px) {
    width: 100%; 
    max-width: 100%;
    min-width: 0;
    margin: 0 auto;
    box-sizing: border-box;
  }

  &:hover { 
    transform: translateY(-5px); 
    box-shadow: 0 10px 25px rgba(0,0,0,0.1); 
  }

  .img-wrapper {
    width: 100%;
    height: 480px; 
    position: relative;
    background-color: transparent;
    border-bottom: 1px solid #f0f0f0;
  }

  img { 
    width: 100%; 
    height: 100%; 
    object-fit: cover; 
    border-radius: 20px 20px 0 0;
    mix-blend-mode: multiply;
  }
`;

export const ProductInfo = styled.div`
  width: 100%;
  padding: 5px; 
  display: flex; 
  flex-direction: column; 
  flex: 1; 
  text-align: center; 
  gap: 0.2rem;

  strong { 
    font-size: 1.2rem; 
    color: var(--text-primary); 
    height: 60px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    overflow: hidden; 
  
  }

  p { 
    font-size: 1rem; 
    color: var(--text-secondary); 
    text-align: center; 
    height: 150px; 
    overflow-y: auto; 
    padding-right: 5px;

    &::-webkit-scrollbar { width: 4px; } 
    &::-webkit-scrollbar-thumb { background-color: #ccc; border-radius: 4px; } 
  }

  button { 
    margin-top: auto; 
    padding: 0.5rem; 
    border: 1px solid var(--primary); 
    background: transparent; 
    color: var(--primary); 
    border-radius: 6px; 
    font-weight: bold; 
    cursor: pointer; 
    transition: 0.2s; 
    width: 100%; 

    &:hover { 
      background: var(--primary); 
      color: white; 
    } 
  }
`;

export const DesktopFilterContainer = styled.div` 
  display: block; 
  @media (max-width: 768px) { display: none; }
`;

export const MobileFilterContainer = styled.div` 
  display: none; 
  @media (max-width: 768px) { 
    display: flex; 
    flex-direction: column; 
    align-items: center; 
    width: 100%; 
    margin-bottom: 1rem; 
  }
`;

export const MobileNavigateButton = styled.button` 
  width: 100%; 
  padding: 12px; 
  background-color: var(--primary); 
  color: white; 
  border: none; 
  border-radius: 12px; 
  font-weight: bold; 
  font-size: 1rem; 
  cursor: pointer; 
  margin-bottom: 10px; 
  box-shadow: 0 4px 10px rgba(0,0,0,0.1); 
  transition: background-color 0.2s; 
  &:hover { background-color: #8a2be2; }
`;

export const FilterPanel = styled.div` 
  width: 100%; 
  background: white; 
  border-radius: 16px; 
  padding: 1.5rem; 
  box-shadow: 0 4px 15px rgba(0,0,0,0.05); 
  border: 1px solid #eee; 
  
  .panel-header { 
    display: flex; 
    justify-content: space-between; 
    align-items: center; 
    margin-bottom: 1.5rem; 
    border-bottom: 1px solid #eee; 
    padding-bottom: 0.5rem; 
    
    h3 { 
      margin: 0; 
      color: var(--text-primary); 
      font-size: 1.2rem; 
    } 
  }
`;

export const CloseFilterButton = styled.button` 
  background: #f0f0f0; 
  border: none; 
  width: 32px; 
  height: 32px; 
  border-radius: 50%; 
  font-size: 1.5rem; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer; 
  color: #333; 
  transition: all 0.2s; 
  &:hover { background: #e0e0e0; color: red; }
`;

export const FilterSection = styled.div` 
  margin-bottom: 1.5rem; 
  .options-group { display: flex; flex-wrap: wrap; gap: 8px; }
`;

export const FilterSectionTitle = styled.h4` 
  font-size: 0.85rem; 
  color: var(--text-secondary); 
  margin-bottom: 0.8rem; 
  text-transform: uppercase; 
  letter-spacing: 1px; 
  font-weight: bold;
`;

export const FilterOptionButton = styled.button<{ active?: boolean }>` 
  padding: 8px 14px; 
  border-radius: 20px; 
  border: 1px solid ${props => props.active ? 'var(--primary)' : '#ddd'}; 
  background: ${props => props.active ? 'var(--primary)' : 'transparent'}; 
  color: ${props => props.active ? 'white' : '#555'}; 
  font-size: 0.9rem; 
  cursor: pointer; 
  transition: all 0.2s; 
  &:hover { border-color: var(--primary); }
`;

export const SearchInput = styled.input` 
  width: 100%; 
  padding: 12px 15px; 
  border-radius: 8px; 
  border: 1px solid #ddd; 
  font-size: 1rem; 
  background-color: #f9f9f9; 
  &:focus { 
    border-color: var(--primary); 
    outline: none; 
    box-shadow: 0 0 0 2px rgba(100, 108, 255, 0.2); 
    background-color: white; 
  }
`;

// ==========================================
// ESTILOS DOS MODAIS E COMPONENTES
// ==========================================

export const ModalOverlay = styled.div`
  position: fixed; 
  top: 0; 
  left: 0; 
  right: 0; 
  bottom: 0;
  background-color: rgba(0,0,0,0.7); 
  z-index: 99998; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  padding: 10px; 
  backdrop-filter: blur(5px);
`;

export const ModalContent = styled.div<{ $modalColor?: string; $kitMode?: boolean }>`
  background: ${props => props.$modalColor ? `${props.$modalColor}7a` : '#f8e2f67a'};
  width: 100%; 
  max-width: 1200px; 
  height: 80%; 
  min-height: ${props => props.$kitMode ? '100%' : '600px'}; 
  max-height: 870px;
  border-radius: 16px; 
  overflow: hidden; 
  display: flex; 
  flex-direction: row; 
  position: relative; 
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);

  @media (max-width: 1024px) { 
    flex-direction: column; 
    height: 100vh; 
    min-height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    overflow-y: auto; 
  }
`;

// ==========================================
// ESTRUTURA DO MODAL NO MOBILE
// ==========================================

export const ModalMobileHeader = styled.div`
  display: none;

  @media (max-width: 1024px) {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: fixed;
    top: 15px;
    left: 50%;
    transform: translateX(-50%);
    width: 95%; 
    z-index: 99999;
    pointer-events: none; 
    
    & > * {
      pointer-events: auto; 
    }
  }
`;

export const ModalWhatsAppButton = styled.a`
  display: flex;
  background-color: #25D366; 
  color: #ffffff; 
  border: 2px solid #ffffff; 
  width: 42px;
  height: 42px;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0,0,0,0.5); 
  transition: transform 0.2s;
  text-decoration: none;
  
  &:active {
    transform: scale(0.9);
  }
`;

export const MobileCloseButton = styled.button`
  display: none;

  @media (max-width: 1024px) {
    display: flex;
    background-color: #2c2c2c; 
    color: #ffffff; 
    border: 2px solid #ffffff; 
    width: 42px;
    height: 42px;
    border-radius: 50%;
    align-items: center;
    justify-content: center;
    font-size: 2.2rem;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(0,0,0,0.5); 
    transition: transform 0.2s;
    
    &:active {
      transform: scale(0.9);
    }
  }
`;

export const LeftColumn = styled.div<{ $isSmall?: boolean }>`
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  justify-content: center;
  padding: 8px; 
  height: 100%;
  flex: ${props => props.$isSmall ? '0 0 48%' : '0 0 55%'}; 
  min-width: 0;

  .img-container { 
    width: 100%; 
    height: ${props => props.$isSmall ? '80%' : '90%'};
    min-height: 0;
    display: flex; 
    align-items: center; 
    justify-content: center; 
    border-radius: 8px; 
    overflow: hidden;
    position: relative; 
  }

  img { 
    width: 100%; 
    height: 100%; 
    border-radius: 20px;
    background-color: white;
    object-fit: cover;
    border-radius: 8px;
  }

  @media (max-width: 1024px) { 
    flex: none; 
    width: 100%; 
    height: auto; 
    padding: 0; 
    
    .img-container { 
      width: 80%; 
      max-width: 80%;
      height: 60vh; 
      min-height: 450px; 
      margin: 0;
      flex: none; 
      padding: 1.5rem; 
      box-sizing: border-box;
      border-radius: 0 0 20px 20px; 
    } 
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover; 
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1); 
    }
  }

  @media (max-width: 600px) { 
    .img-container { 
      width: 100%; 
      max-width: 100%;
      height: 50vh; 
      min-height: 350px; 
      padding: 1rem; 
    } 
  }
`;

export const RightColumn = styled.div<{ $padLarge?: boolean }>`
  flex: 1; 
  display: flex; 
  flex-direction: column; 
  gap: 0.5rem;
  height: 100%;
  overflow: hidden; 
  padding: ${props => props.$padLarge ? '5px' : '3rem 2rem 3rem 0'};
  position: relative;

  @media (max-width: 1024px) { 
    padding: 1rem; 
    overflow: visible !important; 
    height: auto !important; 
    padding-bottom: 140px; 
    flex: none;
  }
`;

export const CloseButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;

  @media (max-width: 1024px) {
    display: none; 
  }
`;

export const CloseButton = styled.button`
  border: none; 
  width: 36px; 
  height: 36px; 
  border-radius: 50%; 
  cursor: pointer; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  font-size: 2rem; 
  color: #0a0a0a; 
  transition: all 0.2s;
  background: #967c7c;

  &.absolute {
    position: absolute;
    top: 5px;
    right: 15px;
    z-index: 20;

    @media (max-width: 1024px) {
      display: none; 
    }
  }

  &:hover { 
    background: #e0e0e0; 
    color: #000; 
  }
`;

// ==========================================
// ESTILOS DOS BLOCOS INTERNOS DOS MODAIS
// ==========================================

export const ModalInfoBox = styled.div<{ $bgColor?: string }>`
  background: #f8e2f6;
  border-radius: 16px;
  padding: 1rem;
  text-align: center;
  width: 100%;
  overflow-y: auto;

  &::-webkit-scrollbar { width: 6px; } 
  &::-webkit-scrollbar-thumb { background-color: #ccc; border-radius: 4px; }

  &.flex-1 {
    flex: 1;
    min-height: 150px; 
    display: flex;
    flex-direction: column;
    padding: 1rem;
  }

  &.mt-3 {
    margin-top: 5px;
    flex-shrink: 0;
    max-height: 40%; 
  }

  @media (max-width: 1024px) {
    max-height: none !important;
    height: auto;
    overflow: visible;
    flex: none;
  }
`;

export const ModalTitle = styled.h2`
  color: var(--text-primary);
  margin: 0 0 10px 0;
  font-size: 1.6rem;
`;

export const ModalDescription = styled.p`
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
`;

export const AvulsosTitle = styled.h4<{ $bgColor?: string }>`
  align-self: flex-start;
  color: var(--text-primary);
  background: #f8e2f6;
  padding: 8px 20px;
  border-radius: 20px;
  flex-shrink: 0;
`;

export const SelectionList = styled.div<{ $hasScroll?: boolean }>`
  display: flex; 
  flex-direction: column;
  margin-top: 0; 
  margin-bottom: 5px; 
  flex: 1;
  min-height: 0; 
  overflow-y: ${props => props.$hasScroll ? 'auto' : 'hidden'};
  border: ${props => props.$hasScroll ? '2px solid #f8e2f6' : '2px solid transparent'};
  border-radius: 8px;
  padding: 5px;
  gap: 0.7rem;
  position: relative;

  &::-webkit-scrollbar { width: 6px; } 
  &::-webkit-scrollbar-thumb { background-color: #ccc; border-radius: 4px; }

  @media (max-width: 1024px) {
    overflow-y: visible !important; 
    height: auto !important;
    border: none !important;
    flex: none;
  }
`;

export const SelectionItem = styled.div<{ $bgColor?: string; $isActive?: boolean }>`
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  padding: 12px; 
  border-radius: 12px; 
  gap: 10px; 
  width: ${props => props.$isActive ? '80%' : '100%'}; 
  margin: ${props => props.$isActive ? '0 auto' : '0'};
  transform: ${props => props.$isActive ? 'scale(0.9)' : 'none'};
  border: ${props => props.$isActive ? '2px solid var(--primary)' : '1px solid #eee'}; 
  background: #f8e2f6;
  transition: all 0.3s ease; 
  flex-shrink: 0; 

  ${props => props.$isActive && `
    justify-content: center;
    gap: 2rem;
    padding: 10px;
  `}

  &:hover { 
    border-color: var(--primary); 
    box-shadow: 0 2px 8px rgba(0,0,0,0.05); 
  } 

  .details { 
    flex: 1; 
    min-width: 0; 
    
    strong { 
      display: block; 
      font-size: 1rem; 
      color: var(--text-primary); 
      margin-bottom: 0.2rem; 
    } 
    small { 
      display: block; 
      color: var(--text-secondary); 
      font-size: 0.85rem; 
      line-height: 1.2;
    } 
  } 

  .pricing { 
    display: flex; 
    flex-direction: column; 
    align-items: flex-end; 
    gap: 0.5rem; 
    flex-shrink: 0; 
    
    .price { 
      font-weight: bold; 
      color: var(--text-primary); 
      font-size: 1.1rem; 
    } 
  } 
`;

export const ActiveVariantImg = styled.img`
  width: 80px; 
  height: 80px; 
  border-radius: 8px; 
  object-fit: cover;
`;

export const ActiveVariantCol = styled.div`
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 10px;
  
  span {
    color: var(--primary);
    font-weight: bold;
    font-size: 1.2rem;
  }
`;

export const VariantBoxWrapper = styled.div`
  margin-bottom: 2rem;
  width: 100%;
  flex-shrink: 0;
`;

export const VariantBalloonWrapper = styled.div`
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-bottom: 8px; 
  padding: 0 10px;
`;

export const VariantBalloon = styled.span<{ $bgColor?: string; $isPrice?: boolean }>`
  background: #f8e2f6;
  padding: 8px; 
  border-radius: 8px; 
  font-size: ${props => props.$isPrice ? '1rem' : '1.05rem'}; 
  font-weight: ${props => props.$isPrice ? 'bold' : 'normal'}; 
  color: ${props => props.$isPrice ? 'var(--primary)' : 'var(--text-primary)'}; 
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);

  @media (max-width: 450px) {
    font-size: ${props => props.$isPrice ? '1rem' : '1rem'}; 
    padding: 3px;
  }
`;

export const VariantMainBox = styled.div<{ $bgColor?: string }>`
  display: flex; 
  gap: 10px; 
  padding: 5px; 
  background: #f8e2f6; 
  border-radius: 8px; 
  align-items: center;
  overflow-y: auto;
`;

export const VariantImgCol = styled.div`
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 1px; 
  width: 120px;

  img {
    width: 120px; 
    height: 120px; 
    border-radius: 12px; 
    object-fit: cover; 
    border: 2px solid white;
  }
`;

export const VariantDescText = styled.div`
  flex: 1; 
  color: var(--text-secondary); 
  font-size: 1.05rem; 
  line-height: 1.5;
  overflow-y: auto;
  height: 150px;
`;

export const VariantAddBtn = styled.button`
  background: var(--primary); 
  color: white; 
  padding: 8px 15px; 
  border-radius: 8px; 
  border: none; 
  cursor: pointer; 
  font-weight: bold; 
  width: 100%;
  transition: all 0.2s;

  &:hover { filter: brightness(0.9); }
`;

// ==========================================
// ESTILOS DO FOOTER, COMPRA E SCROLL ANIMADO
// ==========================================

export const QuantityControl = styled.div`
  display: flex; 
  align-items: center; 
  border: 1px solid #ddd; 
  border-radius: 6px; 
  overflow: hidden; 
  background: white; 

  &.full-width {
    width: 100%;
    justify-content: space-between;
  }

  button { 
    width: 32px; 
    height: 32px; 
    border: none; 
    background: #f8f9fa; 
    cursor: pointer; 
    font-size: 1.1rem; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    
    &:hover { background: #e0e0e0; } 
  } 

  span { 
    min-width: 35px; 
    text-align: center; 
    font-weight: 600; 
    font-size: 0.9rem; 
  } 
`;

export const TotalFooter = styled.div<{ $bgColor?: string; $alignEnd?: boolean }>`
  border-top: 3px solid #eee; 
  position: sticky; 
  bottom: 0; 
  z-index: 10;
  border-radius: 8px;
  padding: 0.5rem;
  background-color: #f8e2f6;
  margin-top: auto;
  flex-shrink: 0; 
  display: flex; 
  justify-content: space-between; 
  align-items: ${props => props.$alignEnd ? 'flex-end' : 'center'}; 
  width: 100%;
  
  @media (max-width: 1024px) { 
    position: fixed; 
    bottom: 0; 
    left: 0; 
    width: 100%; 
    padding: 8px 12px; 
    box-shadow: 0 -4px 15px rgba(0,0,0,0.1); 
    z-index: 99999; 
    border-top: 3px solid rgba(127, 7, 240, 0.3); 
    border-radius: 0; 
  }
`;

export const FooterPriceCol = styled.div`
  display: flex; 
  flex-direction: column; 
  gap: 10px;

  @media (max-width: 1024px) { 
    gap: 2px; 
  }

  span {
    font-size: 1.4rem; 
    font-weight: bold; 
    color: var(--primary);

    @media (max-width: 1024px) { 
      font-size: 1.2rem; 
    }
  }
`;

export const FooterActionCol = styled.div`
  display: flex; 
  flex-direction: column; 
  align-items: flex-end; 
  gap: 5px;

  @media (max-width: 1024px) { 
    gap: 2px; 
  }

  .variant-checks {
    color: #666; 
    font-size: 0.9rem;

    @media (max-width: 1024px) { 
      font-size: 0.75rem; 
    }
  }

  .total-text {
    font-size: 1.2rem; 
    font-weight: bold;
    color: var(--text-secondary);

    @media (max-width: 1024px) { 
      font-size: 1rem; 
    }

    strong { color: var(--primary); }
  }
`;

export const AddCartButton = styled.button`
  width: auto; 
  padding: 10px 30px; 
  background: var(--success); 
  color: white; 
  border: none; 
  border-radius: 12px; 
  font-weight: bold; 
  font-size: 1.1rem; 
  cursor: pointer; 
  transition: all 0.2s; 
  box-shadow: 0 4px 12px rgba(37, 211, 102, 0.2); 

  &:hover { 
    background: var(--success-hover); 
    transform: translateY(-2px); 
  } 

  &:disabled { 
    background: #ccc; 
    cursor: not-allowed; 
    transform: none; 
    box-shadow: none; 
  } 

  @media (max-width: 1024px) { 
    padding: 8px 16px; 
    font-size: 1rem;
    border-radius: 8px;
  }
`;

export const MobileScrollIndicator = styled.div<{ $hide?: boolean }>`
  display: none;

  @media (max-width: 1024px) {
    display: flex;
    justify-content: center;
    position: absolute; 
    top: -15px; 
    left: 0;
    width: 100%;
    pointer-events: none; 
    opacity: ${props => props.$hide ? 0 : 1}; 
    transition: opacity 0.3s ease;

    .arrow {
      background: var(--primary);
      color: white;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      animation: ${bounceArrow} 1.5s infinite; 
    }
  }
`;