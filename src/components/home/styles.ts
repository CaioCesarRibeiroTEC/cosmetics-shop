import styled, { keyframes } from 'styled-components';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const swipeAnim = keyframes`
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(10px); }
`;

/* ANIMAÇÕES QUE FAZEM A SETA GIRAR E PULAR */
const bounceDown = keyframes`
  0%, 100% { transform: translateX(-50%) translateY(0) rotate(0deg); }
  50% { transform: translateX(-50%) translateY(5px) rotate(0deg); }
`;

const bounceUp = keyframes`
  0%, 100% { transform: translateX(-50%) translateY(0) rotate(180deg); }
  50% { transform: translateX(-50%) translateY(-5px) rotate(180deg); }
`;

export const HomeContainer = styled.div`
  width: 90%;
  max-width: 1400px;
  padding-top: 50px;
  min-height: 100vh;
  background: #f8e2f6; 
  overflow-x: hidden;
  margin: 0 auto;
  border-radius: 20px;

  @media (max-width: 900px) {
    width: 100%;
    padding-top: 50px;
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
    padding: 5px;
    color: white;
    font-weight: 700;
    font-size: 1.2rem;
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
  text-align: center;
  border-radius: 24px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.02);
  animation: ${fadeIn} 0.8s ease-out;
  background: #f8e2f6; 
  display: flex;
  align-items: center;
  justify-content: center;

  .hero-logo {
    width: 85%;
    height: 20vh;
    object-fit: cover;

    @media (max-width: 770px) {
      width: 100%;
      height: 15vh;
      object-fit: cover;
      padding: 0 5px;
      margin-bottom: 15px;

    }

    @media (max-width: 500px) {
      width: 100%;
      height: 10vh;
      object-fit: contain;
      padding: 0 10px;
      margin-bottom: 15px;

    }
  }
`;

export const SectionContainer = styled.section`

  h2 {
    font-size: 1.8rem;
    color: #1a1a1a;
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
      font-size: 1.4rem;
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
    animation: ${swipeAnim} 1.5s infinite ease-in-out;
  }
`;

export const ProductSlider = styled.div`
  display: flex;
  gap: 2rem;
  overflow-x: auto;
  padding: 1rem 0.5rem 1rem;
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
  flex: 0 0 380px; 
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0,0,0,0.04);
  transition: all 0.3s ease;
  scroll-snap-align: start;
  border: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  

  @media (max-width: 768px) {
    flex: 0 0 85vw;
    min-width: 85vw;
  }

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
    border-color: #7f07f040;
  }

  .video-wrapper {
    width: 100%;
    height: 350px;
    padding: 15px;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;

    video { 
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s;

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

  .img-wrapper {
    width: 100%; 
    height: 300px; 
    background: white; 
    padding: 15px;
    display: flex; 
    align-items: center; 
    justify-content: center;

    img { 
      width: 100%; 
      height: 100%; 
      object-fit: cover; 
      transition: transform 0.5s; 
      border-radius: 8px;
    }
  }

  &:hover .img-wrapper img { 
    transform: scale(1.05); 
  }

  .info {
 
    flex: 1; 
    display: flex; 
    flex-direction: column; 
    text-align: center;
    gap: 0.5rem;

    h3 { 
      font-size: 1.2rem; 
      font-weight: 700; 
      color: #1a1a1a; 
      line-height: 1.3; 
    }

    p { 
      font-size: 1rem; 
      color: #777; 
      line-height: 1; 
      height: 80px; 
      overflow: auto; 
      padding: 5px;
    }
  }
`;

export const CatalogHomeCard = styled.div`
  flex: 0 0 280px; 
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0,0,0,0.04);
  transition: all 0.3s ease;
  scroll-snap-align: start;
  border: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  cursor: pointer;

  @media (max-width: 768px) {
    flex: 0 0 75vw;
    min-width: 75vw;
  }

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0,0,0,0.08);
    border-color: var(--primary);
  }

  .img-wrapper {
    width: 100%;
    height: 250px;
    padding: 15px;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s;
    }
  }

  &:hover .img-wrapper img {
    transform: scale(1.08);
  }

  .info {
    padding: 1.2rem;
    flex: 1;
    display: flex;
    flex-direction: column;
    
    h3 {
      font-size: 1.1rem;
      color: #222;
      margin-bottom: 0.5rem;
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .desc {
      font-size: 0.85rem;
      color: #777;
      margin-bottom: 1rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .price-action {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .price {
        font-size: 1.2rem;
        font-weight: 800;
        color: var(--primary);
      }

      .buy-btn {
        background: #f8f0ff;
        color: var(--primary);
        border: none;
        padding: 8px 16px;
        border-radius: 8px;
        font-weight: 700;
        font-size: 0.85rem;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: var(--primary);
          color: white;
        }
      }
    }
  }
`;

export const PriceTag = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  border-radius: 12px;
  border: 1px dashed #f8e2f6; 
  margin-top: auto; 
  
  .label {
    font-size: 0.8rem;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .value {
    font-size: 1.3rem;
    font-weight: 800;
    color: var(--primary);
  }
`;

export const VerMaisButton = styled.button`
  margin-top: auto; 
  padding: 0.3rem; 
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
  flex: 0 0 550px; 
  background: white; 
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05); 
  cursor: pointer; 
  transition: 0.3s; 
  scroll-snap-align: start;
  text-align: center;
  border-radius: 20px; 


  @media (max-width: 768px) { 
    flex: 0 0 85vw; 
    min-width: 85vw; 
  }

  &:hover { 
    transform: scale(1.02); 
    border: 1px solid #7f07f0; 
  }

  .video-wrapper { 
    height: 380px; 
    video { 
      width: 100%; 
      height: 100%; 
      object-fit: cover; 
      border-radius: 20px; 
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

export const FooterContainer = styled.footer<{ $isAtBottom?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding-bottom: 50px; 

  
  /* &::before {
    content: '▼';
    position: absolute;
    top: -20px; 
    left: 50%;
    width: 40px;
    height: 40px;
    background: var(--primary);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    pointer-events: none;
    z-index: 10;
    animation: ${props => props.$isAtBottom ? bounceUp : bounceDown} 1.5s infinite;
  } */

  .scrollable-area {
    width: 80%;
    max-width: 1400px;
    overflow-y: hidden;
    padding: 1rem 1.5rem;
    color: crimson;
    background: #ff00004d;
    border-radius: 15px ; 
    transition: border-color 0.3s ease;
    box-shadow: 0 -10px 30px rgba(0,0,0,0.15);
    display: flex;
    align-items: center;
    justify-content: space-between;

    &::-webkit-scrollbar { 
      width: 4px; 
    }
    &::-webkit-scrollbar-thumb { 
      background: #333; 
      border-radius: 4px; 
    }

    @media (max-width: 768px) { 
      width: 100%
    }

    @media (max-width: 400px) { 
      padding: 0.3rem 0.3rem;
    }

  }

  #column1{
    width: 50%;
    border-radius: 6px;
    
    span{
      width: 100%;
    }

  }

  .columns {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 50%;
  }

  .column {
    width: 60%;
    text-align: center;
    span{
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;

      h6 {
        color: #f007a2;
        font-size: 0.9rem;

        @media (max-width: 500px) { 
          font-size: 0.7rem;       
        }
      }

      img{
        width: 100px;

        @media (max-width: 400px) { 
          width: 90px;
        }
      }

      padding-bottom: 5px;
    }

    h3 { 
      color: #f007a2; 
      margin-bottom: 0.3rem; 
      font-size: 1.1rem; 
      text-transform: uppercase; 
      letter-spacing: 1px; 

      @media (max-width: 400px) { 
        font-size: 0.8rem;
      }
    }

    .social-links {
      display: flex;
      align-items: center;
      justify-content: space-evenly;
    }
    
    p { 
      color: crimson; 
      font-size: 0.85rem; 
      line-height: 1.2; 
      text-decoration: none; 
      transition: 0.2s; 

      @media (max-width: 530px) { 
        font-size: 0.7rem; 
      }
    }
    
    a:hover { 
      color: #f007a2; 
      padding-left: 5px; 
    }
  }

  .footer-bottom { 
    border-top: 3px solid #1a1a1a; 
    text-align: center; 
    color: #0a0a0a; 
    font-size: 1rem; 

    @media (max-width: 530px) { 
      font-size: 0.8rem; 
    }
  }

  .security-badges{
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-evenly;
  }
`;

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
  text-decoration: none;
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

  &:hover { 
    background: #e0e0e0; 
    color: #000; 
  }
`;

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
      animation:  1.5s infinite; 
    }
  }
`;