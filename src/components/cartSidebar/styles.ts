import styled from 'styled-components';

export const Overlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0,0,0,0.5);
  z-index: 999;
  backdrop-filter: blur(2px);
`;

export const Sidebar = styled.aside`
  position: fixed;
  top: 0; right: 0; bottom: 0;
  width: 100%;
  max-width: 400px; /* No PC */
  background: white;
  z-index: 1000;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 20px rgba(0,0,0,0.1);
  transition: transform 0.3s ease-in-out;

  /* No celular */
  @media (max-width: 480px) {
    max-width: 85%;
    padding: 1.5rem;
  }
`;

export const Header = styled.div`
  display: flex; 
  justify-content: space-between; 
  align-items: center;
  margin-bottom: 2rem;
  
  h2 { font-size: 1.5rem; color: var(--text-primary); }
  
  button { 
    background: none; 
    border: none; 
    font-size: 2rem; cursor: pointer; 
    color: var(--text-secondary);
    &:hover { color: var(--danger); }
  }
`;

export const CartItems = styled.div`
  flex: 1; overflow-y: auto;
  
  /* Scrollbar bonita */
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: #eee; border-radius: 4px; }
`;

export const CartItemCard = styled.div`
  display: flex; 
  gap: 1rem; 
  margin-bottom: 1.5rem; 
  border-bottom: 1px solid var(--border); 
  padding-bottom: 1rem;
  
  img { width: 70px; height: 70px; object-fit: cover; 
    border-radius: 8px; border: 1px solid #eee; 
  }
  
  div { flex: 1; display: flex; 
    flex-direction: column; justify-content: center; 
  }
  
  strong { font-size: 0.95rem; color: var(--text-primary); margin-bottom: 0.2rem; }
  span { font-size: 0.9rem; color: var(--text-secondary); }
  
  button { 
    background: none; border: none; color: var(--danger); 
    font-size: 0.8rem; text-align: left; 
    padding: 0; margin-top: 5px; cursor: pointer; 
    font-weight: 500;
    &:hover { text-decoration: underline; }
  }
`;

export const Footer = styled.div`
  margin-top: auto; 
  padding-top: 1.5rem; 
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const SummaryLine = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.95rem;
  color: var(--text-secondary);

  &.discount {
    color: var(--success); /* Geralmente um verde para indicar economia */
    font-weight: 600;
  }
`;

export const Total = styled.div`
  display: flex; 
  justify-content: space-between; 
  font-size: 1.25rem; 
  font-weight: 800; 
  margin-top: 0.5rem;
  margin-bottom: 1.5rem; 
  color: var(--text-primary);
`;

export const CheckoutButton = styled.button`
  width: 100%; 
  padding: 1rem; 
  border: none; 
  border-radius: 8px; 
  font-weight: bold; 
  font-size: 1rem; cursor: pointer;
  background-color: var(--primary);
  color: white; 
  transition: 0.2s;
  
  &:hover { 
    filter: brightness(0.9);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
`;