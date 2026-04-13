import styled from 'styled-components';

export const CheckoutContainer = styled.main`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 6rem 1rem 2rem;
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 2rem;
  overflow-y: auto;


  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    padding-top: 5rem;
    overflow-y: auto;
  }
`;

export const FormSection = styled.section`
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);

  h2 {
    font-size: 1.5rem;
    color: var(--text-primary);
    margin-bottom: 1.5rem;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;

    @media (max-width: 600px) {
      grid-template-columns: 1fr;
    }
  }

  .full-width {
    grid-column: 1 / -1;
  }
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  input {
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 1rem;
    background: #fdfdfd;
    transition: all 0.2s;

    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 2px rgba(127, 7, 240, 0.1);
      background: white;
    }
  }
`;

export const SummarySection = styled.aside`
  background: #f8e2f6; /* Fundo que combina com a identidade da loja */
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  height: fit-content;
  position: sticky;
  top: 100px;

  h2 {
    font-size: 1.5rem;
    color: var(--text-primary);
    margin-bottom: 1.5rem;
  }
`;

export const CartItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
  max-height: 40vh;
  overflow-y: auto;
  padding-right: 5px;

  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: #ccc; border-radius: 4px; }

  .cart-item {
    display: flex;
    align-items: center;
    gap: 10px;
    background: white;
    padding: 10px;
    border-radius: 8px;

    img {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 6px;
    }

    .item-info {
      flex: 1;
      strong { display: block; font-size: 0.95rem; color: #333; }
      span { font-size: 0.85rem; color: #666; }
    }

    .item-price {
      font-weight: bold;
      color: var(--primary);
    }
  }
`;

export const TotalBox = styled.div`
  border-top: 2px dashed #ddd;
  padding-top: 1rem;
  margin-bottom: 1.5rem;

  .row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.5rem;
    font-size: 1.1rem;
    color: var(--text-secondary);

    &.highlight {
      font-size: 1.5rem;
      font-weight: bold;
      color: var(--primary);
      margin-top: 0.5rem;
    }
  }
`;

export const PaymentButton = styled.button`
  width: 100%;
  padding: 1rem;
  background-color: var(--success);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: bold;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(37, 211, 102, 0.2);

  &:hover {
    background-color: var(--success-hover);
    transform: translateY(-2px);
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

export const MPPlaceholder = styled.div`
  margin-top: 1.5rem;
  background: white;
  border: 1px solid #009ee3;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
  color: #009ee3;
  font-weight: bold;
  animation: pulse 2s infinite;

  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(0, 158, 227, 0.4); }
    70% { box-shadow: 0 0 0 10px rgba(0, 158, 227, 0); }
    100% { box-shadow: 0 0 0 0 rgba(0, 158, 227, 0); }
  }
`;