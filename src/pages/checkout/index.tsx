import { useState, useEffect } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useNavigate } from 'react-router-dom';
import { Header } from '../../components/header';
import { toast } from 'react-toastify';
import { initMercadoPago, Payment } from '@mercadopago/sdk-react';

import { 
  CheckoutContainer, FormSection, FormGroup, SummarySection, 
  CartItemsList, TotalBox, PaymentButton 
} from './styles';

const MP_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY || 'TEST-coloque-a-public-key-aqui';
if (MP_PUBLIC_KEY) {
  initMercadoPago(MP_PUBLIC_KEY, { locale: 'pt-BR' });
}

export function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nome: '', email: '', cpf: '', telefone: '',
    cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: ''
  });

  const [showPaymentBrick, setShowPaymentBrick] = useState(false);
  
  // NOVO: Estado para guardar o código Pix gerado
  const [pixData, setPixData] = useState<{ copiaECola: string; qrCode: string } | null>(null);

  useEffect(() => {
    if (cart.length === 0 && !pixData) {
      toast.info('Seu carrinho está vazio.');
      navigate('/catalogo');
    }
  }, [cart, navigate, pixData]);

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 5) val = val.replace(/^(\d{5})(\d)/, '$1-$2');
    setFormData(prev => ({ ...prev, cep: val }));

    const cleanCep = val.replace('-', '');
    if (cleanCep.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            rua: data.logradouro || '',
            bairro: data.bairro || '',
            cidade: data.localidade ? `${data.localidade} - ${data.uf}` : '',
          }));
          toast.success('Endereço preenchido automaticamente! 📍');
        } else {
          toast.error('CEP não encontrado.');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setShowPaymentBrick(true);
    toast.success("Por favor, selecione como deseja pagar!");
  };

  const formatPrice = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const handleCopyPix = () => {
    if (pixData) {
      navigator.clipboard.writeText(pixData.copiaECola);
      toast.success("Código PIX copiado com sucesso!");
    }
  };

  // Se o Pix foi gerado, mostra apenas a tela do Pix
  if (pixData) {
    return (
      <>
        <Header />
        <CheckoutContainer style={{ justifyContent: 'center', marginTop: '4rem' }}>
          <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', textAlign: 'center', maxWidth: '500px', width: '100%', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <h2 style={{ color: '#00b050', marginBottom: '1rem' }}>Pedido Gerado com Sucesso! 🎉</h2>
            <p style={{ marginBottom: '1rem', color: '#555' }}>Escaneie o QR Code abaixo ou copie o código para pagar no aplicativo do seu banco.</p>
            
            {pixData.qrCode && (
              <img src={`data:image/jpeg;base64,${pixData.qrCode}`} alt="QR Code PIX" style={{ width: '200px', height: '200px', margin: '0 auto 1rem', border: '1px solid #eee', padding: '10px', borderRadius: '8px' }} />
            )}
            
            <div style={{ margin: '1rem 0' }}>
              <input type="text" value={pixData.copiaECola} readOnly style={{ width: '100%', padding: '0.8rem', border: '1px solid #ccc', borderRadius: '4px', textAlign: 'center', background: '#f9f9f9', fontSize: '0.9rem' }} />
            </div>
            
            <button onClick={handleCopyPix} style={{ width: '100%', padding: '1rem', background: '#d5006d', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}>
              COPIAR CÓDIGO PIX
            </button>
            <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: '#888' }}>Assim que o pagamento for confirmado, enviaremos o seu pedido.</p>
          </div>
        </CheckoutContainer>
      </>
    );
  }

  return (
    <>
      <Header />
      <CheckoutContainer>
        <FormSection>
          <h2>📋 Dados de Identificação</h2>
          <form id="checkout-form" onSubmit={handleProceedToPayment} className="form-grid">
            <FormGroup className="full-width">
              <label>Nome Completo *</label>
              <input type="text" name="nome" required value={formData.nome} onChange={handleInputChange} placeholder="Ex: João da Silva" disabled={showPaymentBrick} />
            </FormGroup>
            
            <FormGroup>
              <label>E-mail *</label>
              <input type="email" name="email" required value={formData.email} onChange={handleInputChange} placeholder="joao@email.com" disabled={showPaymentBrick} />
            </FormGroup>
            
            <FormGroup>
              <label>CPF / CNPJ *</label>
              <input type="text" name="cpf" required value={formData.cpf} onChange={handleInputChange} placeholder="000.000.000-00" disabled={showPaymentBrick} />
            </FormGroup>

            <h2 className="full-width" style={{ marginTop: '1rem' }}>📍 Endereço de Entrega</h2>
            
            <FormGroup>
              <label>CEP *</label>
              <input type="text" name="cep" required value={formData.cep} onChange={handleCepChange} maxLength={9} placeholder="00000-000" disabled={showPaymentBrick} />
            </FormGroup>
            
            <FormGroup>
              <label>Bairro *</label>
              <input type="text" name="bairro" required value={formData.bairro} onChange={handleInputChange} placeholder="Ex: Centro" disabled={showPaymentBrick} />
            </FormGroup>

            <FormGroup className="full-width">
              <label>Rua / Avenida *</label>
              <input type="text" name="rua" required value={formData.rua} onChange={handleInputChange} placeholder="Ex: Av. Paulista" disabled={showPaymentBrick} />
            </FormGroup>

            <FormGroup>
              <label>Número *</label>
              <input type="text" name="numero" required value={formData.numero} onChange={handleInputChange} placeholder="Ex: 123" disabled={showPaymentBrick} />
            </FormGroup>
            
            <FormGroup>
              <label>Complemento</label>
              <input type="text" name="complemento" value={formData.complemento} onChange={handleInputChange} placeholder="Apto, Bloco (Opcional)" disabled={showPaymentBrick} />
            </FormGroup>

            <FormGroup className="full-width">
              <label>Cidade / Estado *</label>
              <input type="text" name="cidade" required value={formData.cidade} onChange={handleInputChange} placeholder="Ex: São Paulo - SP" disabled={showPaymentBrick} />
            </FormGroup>

          </form>
        </FormSection>

        <SummarySection>
          <h2>Resumo do Pedido</h2>
          
          <CartItemsList>
            {cart.map(item => (
              <div key={item.id} className="cart-item">
                <img src={item.imageUrl || 'https://via.placeholder.com/60'} alt={item.name} />
                <div className="item-info">
                  <strong>{item.name}</strong>
                  <span>Qtd: {item.quantity}</span>
                </div>
                <div className="item-price">{formatPrice(item.price * item.quantity)}</div>
              </div>
            ))}
          </CartItemsList>

          <TotalBox>
            <div className="row highlight">
              <span>Total a Pagar:</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
          </TotalBox>

          {!showPaymentBrick ? (
            <PaymentButton type="submit" form="checkout-form" disabled={cart.length === 0}>
              Ir para o Pagamento 🔒
            </PaymentButton>
          ) : (
            <div style={{ marginTop: '1rem' }}>
              <Payment
                initialization={{ 
                  amount: cartTotal, 
                  payer: { email: formData.email }
                }}
                customization={{
                  paymentMethods: {
                    ticket: "all",         
                    bankTransfer: "all",   
                    creditCard: "all",     
                    debitCard: "all",      
                  },
                }}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onSubmit={async (param: any) => {
                  return new Promise((resolve, reject) => {
                    fetch("/api/process_payment", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        paymentData: param?.formData,
                        cartItems: cart,
                        customerData: formData
                      }),
                    })
                    .then((res) => {
                      if (!res.ok) throw new Error("Erro na resposta do servidor");
                      return res.json();
                    })
                    .then((response) => {
                      if (response.status === "approved") {
                        toast.success("Pagamento aprovado com sucesso! 🎉");
                        clearCart(); 
                        navigate(`/sucesso?payment_id=${response.id}`);
                      } else if (response.status === "pending" && response.pixCopiaECola) {
                        // 🟢 SE FOR PIX: Mostra a tela de Copia e Cola
                        toast.info("Código PIX gerado com sucesso!");
                        clearCart();
                        setPixData({ 
                          copiaECola: response.pixCopiaECola, 
                          qrCode: response.pixQrCodeBase64 
                        });
                      } else if (response.status === "pending" || response.status === "in_process") {
                        // Se for Boleto
                        toast.info("Pagamento pendente (aguardando Boleto).");
                        clearCart();
                        navigate(`/pendente?payment_id=${response.id}`);
                      } else {
                        toast.error("Pagamento recusado. Verifique os dados.");
                      }
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      resolve(true as any); 
                    })
                    .catch((error) => {
                      console.error(error);
                      toast.error("Houve um erro de comunicação com o servidor.");
                      reject();
                    });
                  });
                }}
                onError={(error) => {
                  console.error("Erro no Brick:", error);
                }}
              />
            </div>
          )}
        </SummarySection>

      </CheckoutContainer>
    </>
  );
}