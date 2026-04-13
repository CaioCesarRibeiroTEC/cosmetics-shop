import { MercadoPagoConfig, Payment } from 'mercadopago';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { collection, query, where, getDocs, updateDoc, initializeFirestore } from 'firebase/firestore';
import nodemailer from 'nodemailer';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = initializeFirestore(app, { experimentalForceLongPolling: true });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const { type, 'data.id': paymentId } = req.query;

    if (type === 'payment' && paymentId) {
      const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
      const payment = new Payment(client);
      const paymentInfo = await payment.get({ id: paymentId });

      const novoStatus = paymentInfo.status; 

      const ordersRef = collection(db, 'orders');
      const q = query(ordersRef, where("mercadoPagoId", "==", Number(paymentId)));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        querySnapshot.forEach(async (docSnapshot) => {
          await updateDoc(docSnapshot.ref, {
            status: novoStatus,
            updatedAt: new Date()
          });

          // ENVIAR E-MAILS QUANDO O PIX FOR PAGO
          if (novoStatus === 'approved') {
            try {
               const pedidoData = docSnapshot.data();
               const cliente = pedidoData.customer;
               
               const listaItensCliente = pedidoData.items.map(item => `${item.quantity}x ${item.name}`).join('\n');
               const listaItensWesley = pedidoData.items.map(item => `(Cód: ${item.id || 'N/A'}) ${item.quantity}x ${item.name}`).join('\n');

               const transporter = nodemailer.createTransport({
                 service: 'gmail',
                 auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
               });

               // 1. E-mail para o Wesley (COM código)
               await transporter.sendMail({
                 from: process.env.EMAIL_USER,
                 to: 'wesleyvieirachagas@hotmail.com',
                 subject: `🟢 PIX Pago! Enviar Pedido`,
                 text: `Olá Wesley!\n\nO pagamento de ${cliente.nome} via PIX/Boleto foi confirmado agora.\n\n📍 ENDEREÇO DE ENTREGA:\nRua ${cliente.rua}, ${cliente.numero} ${cliente.complemento || ''} - ${cliente.bairro}\n${cliente.cidade} - CEP: ${cliente.cep}\n\n🛍️ ITENS (COM CÓDIGO):\n${listaItensWesley}\n\n💰 Total: R$ ${pedidoData.totalAmount}\n\nBom trabalho!`
               });

               // 2. E-mail para o Cliente (SEM código)
               await transporter.sendMail({
                 from: process.env.EMAIL_USER,
                 to: cliente.email,
                 subject: `🛍️ Pagamento Confirmado! Cosméticos Shop`,
                 text: `Olá, ${cliente.nome}!\n\nRecebemos a confirmação do seu pagamento via PIX/Boleto! 🎉\n\n📍 ENDEREÇO DE ENTREGA CADASTRADO:\nRua ${cliente.rua}, ${cliente.numero} ${cliente.complemento || ''} - ${cliente.bairro}\n${cliente.cidade} - CEP: ${cliente.cep}\n\n🛍️ RESUMO DO PEDIDO:\n${listaItensCliente}\n\n💰 Total Pago: R$ ${pedidoData.totalAmount}\n\nEm breve enviaremos atualizações sobre o envio. Obrigado por comprar conosco!`
               });
            } catch (emailError) {
               console.error("Erro ao enviar e-mail no webhook:", emailError);
            }
          }
        });
      }
    }
    res.status(200).send('OK');
  } catch (error) {
    console.error("Erro no Webhook:", error);
    res.status(500).end();
  }
}