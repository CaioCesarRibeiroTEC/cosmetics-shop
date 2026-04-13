import styled, { keyframes } from 'styled-components';

// ==========================================
// ANIMAÇÕES GERAIS
// ==========================================

const fadeIn = keyframes`
  from { 
    opacity: 0; 
    transform: translateY(10px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
`;

const swipeAnim = keyframes`
  0%, 100% { 
    transform: translateX(0); 
  }
  50% { 
    transform: translateX(10px); 
  }
`;

const bounceArrow = keyframes`
  0%, 100% { 
    transform: translateY(0); 
  }
  50% { 
    transform: translateY(4px); 
  }
`;

// ==========================================
// ESTILOS GERAIS DA HOME
// ==========================================

export const HomeContainer = styled.div`
  width: 90%;
  max-width: 1400px;
  padding-top: 100px;
  min-height: 100vh;
  background-color: #fdfbfd; 
  padding-bottom: 0;
  overflow-x: hidden;
  margin: 0 auto;

  @media (max-width: 900px) {
    width: 100%;
    padding-top: 85px;
  }
`;

export const FixedCatalogButton = styled.div`
  position: fixed;
  top: 25px;
  width: 100vw;
  right: 1px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;

  button {
    padding: 12px 28px;
    color: white;
    font-weight: 700;
    font-size: 0.95rem;
    letter-spacing: 0.5px;
    border: none;
    border-radius: 50px;
    cursor: pointer;
    background: linear-gradient(135deg, #7f07f0 0%, #a236ff 100%);
    box-shadow: 0 8px 20px rgba(127, 7, 240, 0.3);
    transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);

    &:hover {
      transform: scale(1.05) translateY(-2px);
      box-shadow: 0 12px 25px rgba(127, 7, 240, 0.4);
    }
  }
`;

export const HeroSection = styled.section`
  background: white;
  padding: 4rem 2rem;
  text-align: center;
  margin-bottom: 3rem;
  border-radius: 24px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.02);
  animation: ${fadeIn} 0.8s ease-out;

  /* NOVO ESTILO PARA A IMAGEM DO LOGÓTIPO */
  .hero-logo {
    max-width: 350px;
    width: 90%;
    height: auto;
    margin: 0 auto 1.5rem auto;
    display: block;
    object-fit: cover;
    border-radius: 50%;

    @media (max-width: 600px) {
      max-width: 250px;
      margin-bottom: 1rem;
    }
  }

  p {
    font-size: 1.2rem;
    color: #666;
    max-width: 600px;
    margin: 0 auto;
    line-height: 1.6;
  }
`;

export const SectionContainer = styled.section`
  margin-bottom: 5rem;
  padding: 0 1rem;

  h2 {
    font-size: 2rem;
    color: #1a1a1a;
    margin-bottom: 0.5rem;
    display: flex;
    align-items: center;
    gap: 12px;

    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, #eee, transparent);
    }

    @media (max-width: 600px) {
      font-size: 1.5rem;
    }
  }
`;

export const SwipeHint = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
    color: var(--primary);
    font-weight: 600;
    margin-bottom: 1.5rem;
    animation: ${swipeAnim} 1.5s infinite ease-in-out;
  }
`;

// ==========================================
// CARDS E VITRINE DA HOME
// ==========================================

export const ProductSlider = styled.div`
  display: flex;
  gap: 2rem;
  overflow-x: auto;
  padding: 1rem 0.5rem 2.5rem;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar { 
    height: 6px; 
  }
  &::-webkit-scrollbar-track { 
    background: #f0f0f0; 
    border-radius: 10px; 
  }
  &::-webkit-scrollbar-thumb { 
    background: #ddd; 
    border-radius: 10px; 
  }
`;

export const HomeCard = styled.div`
  flex: 0 0 320px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  transition: all 0.4s ease;
  scroll-snap-align: start;
  border: 1px solid rgba(0,0,0,0.03);
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    flex: 0 0 85vw;
    min-width: 85vw;
  }

  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
    border-color: #7f07f040;
  }

  .video-wrapper {
    position: relative;
    height: 400px;
    background: #f8f8f8;
    overflow: hidden;

    video { 
      width: 100%; 
      height: 100%; 
      object-fit: cover; 
    }
  }

  .play-overlay {
    position: absolute; 
    top: 50%; 
    left: 50%; 
    transform: translate(-50%, -50%);
    background: rgba(255, 255, 255, 0.2); 
    backdrop-filter: blur(5px);
    width: 60px; 
    height: 60px; 
    border-radius: 50%; 
    display: flex;
    align-items: center; 
    justify-content: center; 
    color: white;
    font-size: 1.5rem; 
    opacity: 0; 
    transition: all 0.3s;
  }

  &:hover .play-overlay { 
    opacity: 1; 
  }

  img {
    width: 100%; 
    height: 320px; 
    object-fit: contain;
    padding: 20px; 
    background: white; 
    transition: transform 0.5s;
  }

  &:hover img { 
    transform: scale(1.05); 
  }

  .info {
    padding: 1.5rem; 
    flex: 1; 
    display: flex; 
    flex-direction: column; 
    text-align: center;

    h3 { 
      font-size: 1.2rem; 
      font-weight: 700; 
      color: #1a1a1a; 
      margin-bottom: 0.8rem; 
      line-height: 1.3; 
    }

    p { 
      font-size: 0.9rem; 
      color: #777; 
      line-height: 1.5; 
      margin-bottom: 1.5rem; 
      height: 45px; 
      overflow: hidden; 
    }
  }
`;

export const VerMaisButton = styled.button`
  margin-top: auto; 
  padding: 0.8rem; 
  background: #f8f0ff; 
  border: 1px solid #7f07f020;
  color: #7f07f0; 
  border-radius: 12px; 
  font-weight: 700; 
  font-size: 0.85rem;
  text-transform: uppercase; 
  letter-spacing: 1px; 
  cursor: pointer; 
  transition: all 0.3s;

  &:hover { 
    background: #7f07f0; 
    color: white; 
  }
`;

export const BrandCardsContainer = styled.div`
  display: flex; 
  gap: 1.5rem; 
  overflow-x: auto; 
  padding-bottom: 2rem; 
  scroll-snap-type: x mandatory;

  &::-webkit-scrollbar { 
    height: 6px; 
  }
  &::-webkit-scrollbar-thumb { 
    background: #ddd; 
    border-radius: 10px; 
  }
`;

export const BrandVideoCard = styled.div`
  flex: 0 0 350px; 
  background: white; 
  border-radius: 20px; 
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05); 
  cursor: pointer; 
  transition: 0.3s;
  scroll-snap-align: start;

  @media (max-width: 768px) {
    flex: 0 0 85vw;
    min-width: 85vw;
  }

  &:hover { 
    transform: scale(1.02); 
    border: 1px solid #7f07f0; 
  }

  .video-wrapper { 
    height: 480px; 

    video { 
      width: 100%; 
      height: 100%; 
      object-fit: cover; 
    } 
  }

  .info { 
    padding: 1.5rem; 

    h3 { 
      margin-bottom: 0.5rem; 
    } 

    p { 
      color: #777; 
      font-size: 0.9rem; 
    } 
  }
`;

export const VideoModalOverlay = styled.div`
  position: fixed; 
  top: 0; 
  left: 0; 
  right: 0; 
  bottom: 0; 
  background: rgba(0, 0, 0, 0.95);
  z-index: 3000; 
  display: flex; 
  align-items: center; 
  justify-content: center;
`;

export const VideoContainer = styled.div`
  width: 90%; 
  max-width: 1100px; 
  aspect-ratio: 16/9; 
  position: relative;

  .close-video { 
    position: absolute; 
    top: -50px; 
    right: 0; 
    color: white; 
    background: none; 
    border: none; 
    font-size: 2.5rem; 
    cursor: pointer; 
  }
`;

// ==========================================
// AVALIAÇÕES E FOOTER DA PÁGINA
// ==========================================

export const ReviewsSection = styled.section`
  padding: 5rem 1rem; 

  h2 { 
    text-align: center; 
    margin-bottom: 4rem; 
  }

  .reviews-grid { 
    display: grid; 
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
    gap: 2rem; 
    max-width: 1200px; 
    margin: 0 auto; 
  }
`;

export const ReviewCard = styled.div`
  background: white; 
  padding: 2rem; 
  border-radius: 20px; 
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03);

  .user { 
    display: flex; 
    align-items: center; 
    gap: 12px; 
    margin-bottom: 15px; 
    font-weight: 700;

    span { 
      background: #f0f0f0; 
      width: 40px; 
      height: 40px; 
      border-radius: 50%; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
    }
  }

  p { 
    font-style: italic; 
    color: #666; 
  }
`;

export const FooterContainer = styled.footer`
  background: #0a0a0a; 
  color: white; 
  padding: 5rem 2rem 2rem; 
  border-radius: 40px 40px 0 0;

  .footer-content { 
    max-width: 1200px; 
    margin: 0 auto; 
    display: grid; 
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
    gap: 4rem; 
  }

  .column {
    h3 { 
      color: #7f07f0; 
      margin-bottom: 1.5rem; 
      font-size: 1.2rem; 
      text-transform: uppercase; 
      letter-spacing: 2px; 
    }

    p, a { 
      color: #999; 
      font-size: 0.95rem; 
      line-height: 1.8; 
      text-decoration: none; 
      transition: 0.2s; 
    }

    a:hover { 
      color: #7f07f0; 
      padding-left: 5px; 
    }
  }

  .footer-bottom { 
    margin-top: 5rem; 
    padding-top: 2rem; 
    border-top: 1px solid #1a1a1a; 
    text-align: center; 
    color: #555; 
    font-size: 0.85rem; 
  }
`;

// ==========================================
// ESTILOS DOS MODAIS DE PRODUTO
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
  height: 75vh; 
  min-height: ${props => props.$kitMode ? '870px' : '600px'}; 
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
  padding: 1rem; 
  height: 100%; 
  flex: ${props => props.$isSmall ? '0 0 48%' : '0 0 45%'}; 
  min-width: 0;

  .img-container { 
    width: 100%; 
    height: ${props => props.$isSmall ? '70%' : '100%'}; 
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
      width: 100%; 
      max-width: 100%; 
      height: 50vh; 
      min-height: 250px; 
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
`;

export const RightColumn = styled.div<{ $padLarge?: boolean }>`
  flex: 1; 
  display: flex; 
  flex-direction: column; 
  gap: 0.5rem;
  height: 100%;
  overflow: hidden; 
  
  padding: ${props => props.$padLarge ? '1rem 1.5rem 1.5rem 0' : '3rem 1rem 1rem 0'};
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
  padding: 1.5rem;
  text-align: center;
  width: 100%;
  overflow-y: auto;

  &::-webkit-scrollbar { 
    width: 6px; 
  }
  
  &::-webkit-scrollbar-thumb { 
    background-color: #ccc; 
    border-radius: 4px; 
  }

  &.flex-1 { 
    flex: 1; 
    min-height: 150px; 
    display: flex; 
    flex-direction: column; 
    padding: 1.5rem; 
  }

  &.mt-3 { 
    margin-top: 1.5rem; 
    flex-shrink: 0; 
    max-height: 45%; 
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
  margin: 10px 0; 
  background: #f8e2f6; 
  padding: 8px 20px; 
  border-radius: 20px; 
  flex-shrink: 0;
`;

export const SelectionList = styled.div<{ $hasScroll?: boolean }>`
  display: flex; 
  flex-direction: column; 
  align-items: center; 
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

  &::-webkit-scrollbar { 
    width: 6px; 
  }
  
  &::-webkit-scrollbar-thumb { 
    background-color: #ccc; 
    border-radius: 4px; 
  }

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

  &:hover { 
    filter: brightness(0.9); 
  }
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

    &:hover { 
      background: #e0e0e0; 
    } 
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

    strong { 
      color: var(--primary); 
    } 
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