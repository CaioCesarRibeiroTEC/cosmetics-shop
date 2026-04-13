import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { HeaderContainer, Content, Logo, Nav, LogoutButton } from './styles';

export function Header() {
  const { user, userData } = useAuth();
  const { openCart, cart, isCartOpen } = useCart();
  const navigate = useNavigate();


  async function handleLogout() {
    await signOut(auth);
    navigate('/login');
  }


  return (
    <HeaderContainer isCartOpen={isCartOpen}>
      <Content>
        <Logo to="/" >
          Cosmetics<span>Shop</span>
        </Logo>

        <Nav>

          <button 
            onClick={openCart} 
            style={{
              background: '#000000c0', 
              border: 'none', 
              borderRadius: '50%',
              fontSize: '1.5rem', 
              cursor: 'pointer', 
              marginRight: '1rem',
              display: 'flex',
              alignItems: 'center',
              padding: '1px'
            }}
          >
            🛒 {cart.length > 0 && (
              <span style={{
                  fontSize: '0.75rem', 
                  background: 'red', 
                  color: 'white', 
                  borderRadius: '50%', 
                  padding: '2px 6px', 
                  marginLeft: '5px',
                  verticalAlign: 'top'
                }}
              >
                {cart.length}
              </span>
            )}
          </button>

          {user ? (
            <>
              {userData?.role === 'admin' && <Link to="/admin">Painel</Link>}
              <LogoutButton onClick={handleLogout}>Sair</LogoutButton>
            </>
          ) : (
            <Link style={{color: '#5f0257'}} to="/login">Login</Link>
          )}
        </Nav>
      </Content>
    </HeaderContainer>
  );
}