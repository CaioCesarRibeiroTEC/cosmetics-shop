import styled from 'styled-components';
import { Link } from 'react-router-dom';

interface  IsCartOpenProps{
  isCartOpen?: boolean
}

export const HeaderContainer = styled.header<IsCartOpenProps>`
  position: fixed;
  top: 15px;
  width: 80%;
  z-index: 1000;
  left: 50%;
  transform: translateX(-50%);
  padding: 3px;
  display: ${props => props.isCartOpen ? 'none' : 'flex'};
  align-items: center;
  justify-content: center;
  
  @media (max-width: 900px) {
    width: 115%;

  }
`;

export const Content = styled.div`
  width: 80%;
  height: 80%; 
  padding: 2px;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  background: #4d4c4c8f;
  border-radius: 20px;
  
  @media (max-width: 600px) { 
    flex-direction: column;
  }

`;

export const Logo = styled(Link)`
  font-size: 1.5rem;
  color: #5f0257;
  font-weight: bold;
  text-decoration: none;

  span {
    color: var(--primary);
  }
`;

export const Nav = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5rem;

  a {
    color: var(--text-secondary);
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s;

    &:hover {
      color: var(--primary);
    }
  }

  @media (max-width: 900px) {
    gap: 1rem;
  }

  @media (max-width: 600px) {
    gap: 1.5rem;
    padding-bottom: 2px;
  }

  
`;

export const LogoutButton = styled.button`
  background: transparent;
  border: 1px solid var(--error, red);
  color: var(--error, red);
  padding: 0.4rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: 0.2s;

  &:hover {
    background: var(--error, red);
    color: white;
  }
`;