import { useState, type FormEvent } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 500px; margin: 4rem auto; padding: 2rem;
  background: white; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  border-top: 5px solid #ff4d4f; /* Vermelho para indicar Área Admin */
  h2 { text-align: center; color: #333; margin-bottom: 0.5rem; }
  p { text-align: center; color: #666; margin-bottom: 1.5rem; font-size: 0.9rem; }
`;

const Input = styled.input`
  width: 100%; padding: 12px; margin-bottom: 1rem; border: 1px solid #ddd; border-radius: 4px;
`;

const Button = styled.button`
  width: 100%; padding: 12px; background-color: #ff4d4f; color: white; border: none; 
  border-radius: 4px; font-weight: bold; cursor: pointer; transition: 0.2s;
  &:hover { background-color: #d9363e; }
`;

export function RegisterAdmin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Cria o Login
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Salva no banco como ADMIN com status PENDENTE
      await setDoc(doc(db, "users", user.uid), {
        name,
        email,
        role: 'admin',      // <--- Cargo Admin
        status: 'pending',  // <--- Travado até aprovação
        createdAt: new Date()
      });

      alert("Solicitação enviada! Avise o Administrador principal para liberar seu acesso.");
      navigate('/login'); 

    } catch (error: unknown) {
      const firebaseError = error as { code?: string };
      if(firebaseError.code === 'auth/email-already-in-use') alert("E-mail já cadastrado.");
      else alert("Erro ao solicitar cadastro.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container>
      <h2>Solicitar Acesso Administrativo</h2>
      <p>Área restrita para gestão da loja.</p>
      
      <form onSubmit={handleRegister}>
        <Input placeholder="Nome do Responsável" value={name} onChange={e => setName(e.target.value)} required />
        <Input type="email" placeholder="E-mail Corporativo" value={email} onChange={e => setEmail(e.target.value)} required />
        <Input type="password" placeholder="Senha Forte" value={password} onChange={e => setPassword(e.target.value)} required />
        
        <Button type="submit" disabled={loading}>
          {loading ? 'Enviando Solicitação...' : 'Solicitar Acesso'}
        </Button>
      </form>
      
      <div style={{textAlign: 'center', marginTop: '1rem'}}>
        <Link to="/login" style={{color: '#666', fontSize: '0.9rem'}}>Voltar para Login</Link>
      </div>
    </Container>
  );
}