import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { Overlay, Sidebar, Header, CartItems, CartItemCard, Footer, Total, SummaryLine, CheckoutButton } from './styles';

export function CartSidebar() {
  const { cart, total, removeFromCart, isCartOpen, closeCart } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  // ==============================================================
  // REGRA DE NEGÓCIO: Desconto Progressivo por Volume de Compra
  // ==============================================================
  let discountPercent = 0;
  
  if (total >= 1000) {
    discountPercent = 0.30; // 30% de desconto para compras acima de R$ 1.000,00
  } 
  // Exemplo para o futuro:
  // else if (total >= 2000) { 
  //   discountPercent = 0.40; // 40% para acima de 2.000
  // }

  // Cálculo dos valores finais
  const discountValue = total * discountPercent;
  const finalTotal = total - discountValue;

  function handleCheckout() {

    navigate('/checkout');
    closeCart();
  }

  return (
    <>
      <Overlay onClick={closeCart} />
      <Sidebar>
        <Header>
          <h2>Seu Carrinho</h2>
          <button onClick={closeCart}>&times;</button>
        </Header>

        <CartItems>
          {cart.length === 0 ? <p>Seu carrinho está vazio.</p> : (
            cart.map(item => (
              <CartItemCard key={item.id}>
                <img src={item.imageUrl} alt={item.name} />
                <div>
                  <strong>{item.name}</strong>
                  {item.cod && <small style={{ display: 'block', color: '#666' }}>Cód: {item.cod}</small>}
                  <span>{item.quantity}x R$ {item.price.toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.id)}>Remover</button>
                </div>
              </CartItemCard>
            ))
          )}
        </CartItems>

        <Footer>
          {/* Se houver desconto, mostra o subtotal e o valor economizado */}
          {discountPercent > 0 && (
            <>
              <SummaryLine>
                <span>Subtotal</span>
                <span>R$ {total.toFixed(2)}</span>
              </SummaryLine>
              <SummaryLine className="discount">
                <span>Desconto ({(discountPercent * 100).toFixed(0)}%)</span>
                <span>- R$ {discountValue.toFixed(2)}</span>
              </SummaryLine>
            </>
          )}

          <Total>
            <span>Total</span>
            <span>R$ {finalTotal.toFixed(2)}</span>
          </Total>

          {cart.length > 0 && (
            <CheckoutButton onClick={handleCheckout}>
              Ir para Pagamento 💳
            </CheckoutButton>
          )}
        </Footer>
      </Sidebar>
    </>
  );
}