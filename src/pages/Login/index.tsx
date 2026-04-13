import { useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // Importar isso
import { auth, db } from '../../lib/firebase';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';

// ... (Mantenha seus estilos Container, LoginBox, etc aqui) ...
const Container = styled.div` 
  display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #f0f2f5; 
`;
const LoginBox = styled.form`
  background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); width: 100%; max-width: 400px; text-align: center;
`;
const Input = styled.input`
  width: 100%; padding: 12px; margin-bottom: 1rem; border: 1px solid #ddd; border-radius: 4px;
`;
const Button = styled.button`
  width: 100%; padding: 12px; background-color: #646cff; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer;
  &:hover { background-color: #535bf2; }
`;

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      // Verifica quem é esse usuário no Banco de Dados
      const userDoc = await getDoc(doc(db, "users", uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        
        if (userData.role === 'admin') {
          navigate('/admin'); // Admin vai pro Painel
        } else {
          navigate('/catalogo'); // Varejista ou Cliente vai pro Catálogo
        }
      } else {
        // Se não achar doc (ex: admin antigo manual), manda pro admin por segurança ou home
        navigate('/admin'); 
      }

    } catch (error) {
      console.error(error);
      alert("Erro ao fazer login. Verifique e-mail e senha.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container>
      <LoginBox onSubmit={handleLogin}>
        <h2>Acesso ao Sistema</h2>
        <Input 
          type="email" 
          placeholder="E-mail" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
        />
        <Input 
          type="password" 
          placeholder="Senha" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
        />

        <Button type="submit" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </Button>

        <div style={{marginTop: '1.5rem', fontSize: '0.85rem'}}>
          <Link to="/registro-admin" style={{color: '#666'}}>Solicitar acesso administrativo</Link>
        </div>

      </LoginBox>
    </Container>
  );
}