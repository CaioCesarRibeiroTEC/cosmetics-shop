import { MercadoPagoConfig, Payment } from 'mercadopago';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { collection, addDoc, serverTimestamp, initializeFirestore } from 'firebase/firestore';
import nodemailer from 'nodemailer';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = initializeFirestore(app, { experimentalForceLongPolling: true });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });

  try {
    const { paymentData, cartItems, customerData } = req.body;

    const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
    const payment = new Payment(client);
    
    const mpResponse = await payment.create({
      body: {
        ...paymentData,
        notification_url: `https://${req.headers.host}/api/webhook` 
      }
    });

    const docRef = await addDoc(collection(db, 'orders'), {
      mercadoPagoId: mpResponse.id,
      status: mpResponse.status,
      customer: customerData,
      items: cartItems,
      totalAmount: mpResponse.transaction_amount,
      paymentMethod: mpResponse.payment_method_id,
      createdAt: serverTimestamp(),
    });

    // ENVIAR E-MAILS SE FOR APROVADO NA HORA (Cartão de Crédito)
    if (mpResponse.status === 'approved') {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });

        // Monta as listas de itens separadas
        const listaItensCliente = cartItems.map(item => `${item.quantity}x ${item.name}`).join('\n');
        const listaItensWesley = cartItems.map(item => `(Cód: ${item.id || 'N/A'}) ${item.quantity}x ${item.name}`).join('\n');
        
        // 1. E-mail para o Wesley (COM código)
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: 'wesleyvieirachagas@hotmail.com',
          subject: `🟢 Nova Venda Aprovada! (Cartão)`,
          text: `Olá Wesley!\n\nA compra de ${customerData.nome} foi aprovada.\n\n📍 ENDEREÇO DE ENTREGA:\nRua ${customerData.rua}, ${customerData.numero} ${customerData.complemento || ''} - ${customerData.bairro}\n${customerData.cidade} - CEP: ${customerData.cep}\n\n🛍️ ITENS (COM CÓDIGO):\n${listaItensWesley}\n\n💰 Total: R$ ${mpResponse.transaction_amount}\n\nBom trabalho!`
        });

        // 2. E-mail para o Cliente (SEM código)
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: customerData.email,
          subject: `🛍️ Pagamento Confirmado! Cosméticos Shop`,
          text: `Olá, ${customerData.nome}!\n\nSeu pagamento via Cartão de Crédito foi aprovado com sucesso! 🎉\n\n📍 ENDEREÇO DE ENTREGA CADASTRADO:\nRua ${customerData.rua}, ${customerData.numero} ${customerData.complemento || ''} - ${customerData.bairro}\n${customerData.cidade} - CEP: ${customerData.cep}\n\n🛍️ RESUMO DO PEDIDO:\n${listaItensCliente}\n\n💰 Total Pago: R$ ${mpResponse.transaction_amount}\n\nEm breve enviaremos atualizações sobre o envio. Obrigado por comprar conosco!`
        });
      } catch (emailError) {
        console.error("Erro ao enviar e-mail:", emailError);
      }
    }

    res.status(200).json({
      status: mpResponse.status,
      status_detail: mpResponse.status_detail,
      id: mpResponse.id,
      orderId: docRef.id,
      pixCopiaECola: mpResponse.point_of_interaction?.transaction_data?.qr_code,
      pixQrCodeBase64: mpResponse.point_of_interaction?.transaction_data?.qr_code_base64
    });
    
  } catch (error) {
    console.error("Erro ao processar pagamento:", error);
    res.status(500).json({ error: 'Erro interno ao processar pagamento' });
  }
}