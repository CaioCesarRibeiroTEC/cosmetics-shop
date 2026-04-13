import { useState, type FormEvent } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

// --- Estilos Rápidos ---
const Container = styled.div`
  max-width: 500px; margin: 2rem auto; padding: 2rem;
  background: white; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  h2 { text-align: center; color: #333; margin-bottom: 1.5rem; }
`;
const Input = styled.input`
  width: 100%; padding: 12px; margin-bottom: 1rem; border: 1px solid #ddd; border-radius: 4px;
`;
const Button = styled.button`
  width: 100%; padding: 12px; background-color: #646cff; color: white; border: none; 
  border-radius: 4px; font-weight: bold; cursor: pointer;
  &:hover { background-color: #535bf2; }
`;

export function RegisterRetailer() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Cria o Login
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Salva os dados na coleção 'users'
      await setDoc(doc(db, "users", user.uid), {
        name,
        email,
        cpf,
        phone,
        role: 'retailer',  // Define como Varejista
        status: 'pending', // Define como Pendente de Aprovação
        createdAt: new Date()
      });

      alert("Cadastro realizado! Aguarde a aprovação do administrador.");
      navigate('/'); // Volta para a home

    } catch (error: unknown) { // <--- CORREÇÃO AQUI: Mudamos de 'any' para 'unknown'
      console.error(error);
      
      // "Castamos" o erro para um objeto que pode ter a propriedade 'code'
      const firebaseError = error as { code?: string };

      if(firebaseError.code === 'auth/email-already-in-use') {
        alert("E-mail já cadastrado.");
      } else {
        alert("Erro ao cadastrar. Verifique os dados.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container>
      <h2>Seja um Representante</h2>
      <form onSubmit={handleRegister}>
        <Input placeholder="Nome Completo" value={name} onChange={e => setName(e.target.value)} required />
        <Input placeholder="CPF" value={cpf} onChange={e => setCpf(e.target.value)} required />
        <Input placeholder="WhatsApp" value={phone} onChange={e => setPhone(e.target.value)} required />
        <Input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} required />
        <Input type="password" placeholder="Senha (mínimo 6 dígitos)" value={password} onChange={e => setPassword(e.target.value)} required />
        
        <Button type="submit" disabled={loading}>
          {loading ? 'Cadastrando...' : 'Solicitar Cadastro'}
        </Button>
      </form>
    </Container>
  );
}