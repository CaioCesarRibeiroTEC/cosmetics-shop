import styled from 'styled-components';

// ==========================================
// CONTAINERS PRINCIPAIS
// ==========================================

export const DashboardContainer = styled.div`
  min-height: 100vh;
  background-color: #f4f6f8; 
  padding: 6rem 1rem 2rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center; /* Garante a simetria central de todos os elementos */
  overflow-x: hidden; 

  h1 {
    font-size: 1.8rem;
    color: var(--primary);
    margin-bottom: 1.5rem;
    width: 100%;
    max-width: 1200px;
    text-align: left;
    
    @media (max-width: 768px) {
      text-align: center;
      font-size: 1.5rem;
    }
  }
`;

// ==========================================
// NAVEGAÇÃO (ABAS) E FILTROS
// ==========================================

export const TabsContainer = styled.div`
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: white;
  margin-bottom: 2rem;
  flex-wrap: wrap; 
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  border-radius: 16px;
  width: 100%;
  max-width: 1200px;
  min-width: 1200px; /* Força a não encolher em telas grandes */
  
  @media (max-width: 1250px) {
    max-width: 900px;
    min-width: 900px /* No celular/tablet ele se adapta normalmente */
  }

  @media (max-width: 900px) {
    max-width: 500px;
    min-width: 500px /* No celular/tablet ele se adapta normalmente */
  }

  @media (max-width: 550px) {
    max-width: 200px;
    min-width: 200px /* No celular/tablet ele se adapta normalmente */
  }
`;

export const TabButton = styled.button<{ active: boolean }>`
  background: ${props => props.active ? 'var(--primary)' : 'transparent'};
  color: ${props => props.active ? 'white' : '#555'};
  border: 1px solid ${props => props.active ? 'var(--primary)' : '#e0e0e0'};
  padding: 0.8rem 1.2rem;
  border-radius: 8px; 
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;

  &:hover {
    background: ${props => props.active ? 'var(--primary)' : '#f8f9fa'};
    transform: translateY(-2px);
  }

  @media (max-width: 768px) {
    flex: 1 1 calc(50% - 1rem); /* No celular, as abas dividem o espaço */
    justify-content: center;
    font-size: 0.9rem;
    padding: 0.6rem;
  }
`;

export const SubFilterContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
  width: 100%;
`;

export const SubFilterButton = styled.button<{ active: boolean }>`
  background: ${props => props.active ? '#e6f7ff' : 'white'};
  color: ${props => props.active ? '#096dd9' : '#666'};
  border: 1px solid ${props => props.active ? '#1890ff' : '#d9d9d9'};
  padding: 0.4rem 1.2rem;
  border-radius: 20px; 
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover { 
    border-color: #1890ff; 
    color: #1890ff; 
  }
`;

export const SearchInputBar = styled.input`
  padding: 0.6rem 1.2rem;
  border-radius: 20px;
  border: 1px solid #ccc;
  width: 100%;
  max-width: 350px;
  outline: none;
  font-size: 0.95rem;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 2px rgba(100, 108, 255, 0.2);
  }

  @media (max-width: 768px) {
    max-width: 100%;
  }
`;

// ==========================================
// FORMULÁRIOS
// ==========================================


export const ProductForm = styled.form`
  width: 100%;
  max-width: 1200px;
  min-width: 1200px; /* Força o formulário a ter o mesmo tamanho do Catálogo */
  padding: 2rem;
  border-radius: 16px;
  background: white;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);
  
  h2 { 
    color: #333; 
    text-align: center; 
    padding-bottom: 1rem; 
  }

  /* Truque responsivo: Força as divs com display flex inline a empilharem no celular */
  div[style*="display: flex"] {
    @media (max-width: 768px) {
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 0 !important;
    }
  }

  @media (max-width: 1250px) {
    min-width: 100%; /* Desliga a força bruta em telas menores */
  }
  
  @media (max-width: 768px) {
    padding: 1.5rem;
  }
`;



export const FormGroup = styled.div`
  margin-bottom: 1.2rem;
  width: 100%;
  
  label { 
    display: block; 
    margin-bottom: 0.5rem; 
    font-weight: 600; 
    color: #444; 
    font-size: 0.95rem;
  }
  
  input, select, textarea {
    width: 100%; 
    padding: 0.8rem; 
    border: 1px solid #ddd;
    border-radius: 8px; 
    font-size: 1rem; 
    transition: border-color 0.2s;
    background-color: #fdfdfd;
    
    &:focus { 
      border-color: var(--primary); 
      outline: none; 
      box-shadow: 0 0 0 3px rgba(100, 108, 255, 0.1); 
    }
  }

  textarea {
    min-height: 100px;
    resize: vertical;
  }
`;

export const SaveButton = styled.button`
  width: 100%; 
  padding: 1rem; 
  background-color: var(--success); 
  color: white;
  border: none; 
  border-radius: 8px; 
  font-size: 1.1rem; 
  font-weight: bold;
  cursor: pointer; 
  transition: all 0.2s; 
  margin-top: 1rem;
  
  &:disabled { 
    opacity: 0.7; 
    cursor: not-allowed; 
  }
  
  &:hover:not(:disabled) { 
    filter: brightness(0.9); 
    transform: translateY(-2px);
  }
`;

// ==========================================
// CATÁLOGO E LISTAS (TABELAS)
// ==========================================

export const ProductList = styled.div`
  width: 100%;
  max-width: 1200px; /* Simetria com as abas e formulário */
  display: flex; 
  flex-direction: column;
`;

export const Table = styled.table`
  width: 100%; 
  background: white; 
  border-radius: 16px; 
  border-collapse: collapse;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05); 
  display: flex; 
  flex-direction: column; 
  max-height: 65vh; /* Se adapta a qualquer tela sem cortar */
  overflow: hidden; 

  thead { 
    display: table; 
    width: 100%; 
    table-layout: fixed; 
  }
  
  tbody {
    display: block; 
    overflow-y: auto; 
    width: 100%; 
    flex: 1;
    background-color: white; 
    
    &::-webkit-scrollbar { width: 8px; }
    &::-webkit-scrollbar-track { background: #f9f9f9; }
    &::-webkit-scrollbar-thumb { background: #ccc; border-radius: 4px; }
  }
  
  tr { 
    display: table; 
    width: 100%; 
    table-layout: fixed; 
  }
  
  th, td { 
    padding: 1rem; 
    text-align: left; 
    border-bottom: 1px solid #eee; 
    white-space: nowrap; 
    overflow: hidden; 
    text-overflow: ellipsis; 
  }
  
  th { 
    font-weight: 600; 
    color: #555; 
    text-transform: uppercase; 
    font-size: 0.85rem; 
    background-color: #f9f9f9; 
  }
  
  tr:hover { 
    background-color: #fcfcfc; 
  }
  
  img { 
    width: 60px; 
    height: 60px; 
    border-radius: 8px; 
    object-fit: cover; 
    background: #f0f0f0; 
  }

  /* Responsividade da tabela para mobile */
  @media (max-width: 768px) {
    max-height: 60vh;
    th, td {
      padding: 0.8rem 0.5rem;
      font-size: 0.9rem;
    }
  }
`;

export const ActionButton = styled.button`
  padding: 0.5rem 1rem; 
  background: #fff1f0; 
  color: #cf1322; 
  border: 1px solid #ffa39e;
  border-radius: 6px; 
  cursor: pointer; 
  font-size: 0.85rem; 
  font-weight: 600;
  margin-left: 8px;
  transition: all 0.2s;
  
  &:hover { 
    background: #ffccc7; 
  }
`;

export const EditButton = styled.button`
  padding: 0.5rem 1rem; 
  background: #e6f7ff; 
  color: #096dd9; 
  border: 1px solid #91d5ff;
  border-radius: 6px; 
  cursor: pointer; 
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s;
  
  &:hover { 
    background: #bae7ff; 
  }
`;

// ==========================================
// VARIANTES
// ==========================================

export const VariantsSection = styled.div`
  margin-top: 1.5rem; 
  padding: 1.5rem; 
  background: #f8f9fa; 
  border-radius: 12px; 
  border: 1px solid #e9ecef;
  
  h4 { 
    margin-bottom: 15px; 
    color: #444; 
  }

  @media (max-width: 768px) {
    padding: 1rem;
  }
`;

export const AddVariantButton = styled.button`
  background: var(--primary); 
  color: white; 
  border: none; 
  padding: 12px 24px; 
  border-radius: 8px; 
  font-weight: bold; 
  cursor: pointer;
  transition: all 0.2s; 
  font-size: 1rem;
  
  &:hover { 
    filter: brightness(0.9); 
    transform: translateY(-2px); 
    box-shadow: 0 4px 10px rgba(0,0,0,0.15);
  }
`;

export const VariantList = styled.ul`
  list-style: none; 
  padding: 0;
  
  li {
    background: white; 
    padding: 1rem; 
    margin-bottom: 10px; 
    border-radius: 10px; 
    border: 1px solid #eee;
    display: flex; 
    justify-content: space-between; 
    align-items: center; 
    gap: 15px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.02);
    
    img { 
      width: 60px; 
      height: 60px; 
      border-radius: 8px; 
      object-fit: cover; 
    }
    
    .actions {
      display: flex; 
      gap: 15px;
      
      button { 
        background: transparent; 
        border: none; 
        cursor: pointer; 
        font-size: 1.2rem; 
        transition: transform 0.2s; 
        
        &:hover { 
          transform: scale(1.2); 
        } 
      }
    }

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: flex-start;
      
      .actions {
        width: 100%;
        justify-content: flex-end;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid #eee;
      }
    }
  }
`;

// ==========================================
// MODAIS DE COR E VARIANTES
// ==========================================

export const ColorModalOverlay = styled.div`
  position: fixed; 
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.7); 
  z-index: 4000; 
  display: flex; 
  align-items: center; 
  justify-content: center;
  padding: 1rem;
`;

export const ColorModalContent = styled.div`
  background: white; 
  width: 100%; 
  max-width: 800px; /* Responsivo */
  border-radius: 16px;
  display: flex; 
  overflow: hidden; 
  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
  
  @media(max-width: 768px) { 
    flex-direction: column; 
  }
`;

export const ColorModalLeft = styled.div<{ $bgColor: string }>`
  flex: 1.2; 
  background-color: ${props => props.$bgColor || '#f8e2f6'}65; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  padding: 2rem;
  
  img { 
    max-width: 100%; 
    max-height: 300px; 
    object-fit: contain; 
  }

  @media(max-width: 768px) {
    padding: 1rem;
    img { max-height: 200px; }
  }
`;

export const ColorModalRight = styled.div`
  flex: 1; 
  padding: 2rem; 
  display: flex; 
  flex-direction: column; 
  gap: 1rem; 
  justify-content: center;
  
  h3 { 
    margin: 0; 
    color: #333; 
  }
  
  input[type="color"] { 
    width: 100%; 
    height: 50px; 
    border: none; 
    cursor: pointer; 
    border-radius: 8px; 
  }
  
  input[type="text"] { 
    padding: 12px; 
    font-size: 1.1rem; 
    text-align: center; 
    border: 1px solid #ccc; 
    border-radius: 8px;
  }
  
  button { 
    padding: 12px; 
    background: var(--primary); 
    color: white; 
    font-weight: bold; 
    border: none; 
    border-radius: 8px; 
    cursor: pointer; 
    margin-top: 10px;
    transition: filter 0.2s;

    &:hover {
      filter: brightness(0.9);
    }
  }
`;

export const VariantModalOverlay = styled.div`
  position: fixed; 
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.8); 
  z-index: 3000;
  display: flex; 
  align-items: center; 
  justify-content: center;
  padding: 1rem; 
  backdrop-filter: blur(4px);
`;

export const VariantModalContent = styled.div`
  background: white; 
  width: 100%; 
  max-width: 900px; /* Responsivo */
  border-radius: 16px;
  display: flex; 
  flex-direction: column; 
  box-shadow: 0 15px 50px rgba(0,0,0,0.3);
  max-height: 90vh; 
  overflow-y: auto; 
  padding: 2.5rem; 
  position: relative;

  h3 { 
    margin-top: 0; 
    margin-bottom: 1.5rem; 
    color: var(--text-primary); 
    text-align: center; 
    font-size: 1.6rem; 
  }
  
  &::-webkit-scrollbar { width: 8px; }
  &::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 4px; }
  &::-webkit-scrollbar-thumb { background: #ccc; border-radius: 4px; }

  @media (max-width: 768px) {
    padding: 1.5rem;
  }
`;

export const CloseModalBtn = styled.button`
  position: absolute; 
  top: 15px; 
  right: 15px;
  background: #f0f0f0; 
  border: none; 
  width: 36px; 
  height: 36px;
  border-radius: 50%; 
  font-size: 1.5rem; 
  cursor: pointer;
  display: flex; 
  align-items: center; 
  justify-content: center; 
  color: #666;
  transition: all 0.2s;
  
  &:hover { 
    background: #ffccc7; 
    color: red; 
  }
`;

export const VariantFullForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

export const VariantFormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

// ==========================================
// SEED (JSON)
// ==========================================

export const JSONInputContainer = styled.div`
  width: 100%;
  
  textarea {
    width: 100%; 
    height: 300px; 
    font-family: monospace; 
    font-size: 14px;
    padding: 1rem; 
    border-radius: 8px; 
    border: 1px solid #ccc;
    background: #fdfdfd; 
    margin-bottom: 1rem;
    resize: vertical;
  }
`;