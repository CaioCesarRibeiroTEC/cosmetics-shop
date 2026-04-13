import { useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { Header } from '../../components/header';
import styled from 'styled-components';

const FeedbackContainer = styled.main`
  padding: 150px 20px;
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
  min-height: 80vh;
  
  h1 { 
    font-size: 2.5rem; 
    margin-bottom: 1rem; 
  }
  
  p { 
    color: var(--text-secondary); 
    margin-bottom: 2rem; 
    line-height: 1.6; 
    font-size: 1.1rem;
  }
  
  .details-box {
    background: #f8f9fa;
    border: 1px solid #eee;
    padding: 15px;
    border-radius: 8px;
    margin-bottom: 2rem;
    font-family: monospace;
    color: #555;
  }

  button {
    padding: 15px 40px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 12px;
    font-weight: bold;
    cursor: pointer;
    font-size: 1.1rem;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(127, 7, 240, 0.2);

    &:hover {
      transform: translateY(-2px);
      filter: brightness(1.1);
    }
  }
`;

export function PaymentFeedback() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  
  const isSuccess = location.pathname === '/sucesso';
  const isFailure = location.pathname === '/falha';
  const isPending = location.pathname === '/pendente';

  // ID da transação que o Mercado Pago devolve no URL
  const paymentId = searchParams.get('payment_id');

  useEffect(() => {
    // Se a compra foi aprovada, esvaziamos o carrinho!
    if (isSuccess) {
      clearCart(); 
    }
  }, [isSuccess, clearCart]);

  return (
    <>
      <Header />
      <FeedbackContainer>
        {isSuccess && (
          <>
            <h1 style={{color: 'var(--success)'}}>✅ Pagamento Aprovado!</h1>
            <p>Muito obrigado pela sua compra! O seu pedido foi processado com sucesso e já estamos a preparar tudo para o envio.</p>
            {paymentId && (
              <div className="details-box">
                ID da Transação: {paymentId}
              </div>
            )}
          </>
        )}
        
        {isFailure && (
          <>
            <h1 style={{color: '#d9363e'}}>❌ Falha no Pagamento</h1>
            <p>Infelizmente não foi possível processar o seu pagamento. Por favor, verifique os dados do seu cartão ou tente utilizar outro método de pagamento.</p>
          </>
        )}
        
        {isPending && (
          <>
            <h1 style={{color: '#f5a623'}}>⏳ Pagamento Pendente</h1>
            <p>Estamos a aguardar a confirmação do seu pagamento. Se optou por pagar via Boleto ou Pix, o estado será atualizado assim que o sistema reconhecer o valor.</p>
            {paymentId && (
              <div className="details-box">
                ID da Transação: {paymentId}
              </div>
            )}
          </>
        )}
        
        <button onClick={() => navigate('/catalogo')}>Voltar ao Catálogo</button>
      </FeedbackContainer>
    </>
  );
}