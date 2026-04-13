import { useState, type FormEvent, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { 
  collection, addDoc, getDocs, deleteDoc, doc, updateDoc, 
  query, where, setDoc, writeBatch 
} from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db, firebaseConfig } from '../../lib/firebase'; 

import { charmelleProducts } from '../../utils/seedData';

import { 
  DashboardContainer, Header, LogoutButton, ProductForm, 
  FormGroup, SaveButton, ProductList, Table, ActionButton, EditButton, CancelButton,
  TabsContainer, TabButton, Badge,
  VariantsSection, AddVariantButton, VariantList,
  SubFilterContainer, SubFilterButton,
  ScrollableBox 
} from './styles';

interface ProductVariant {
  id: string;
  name: string;
  description: string;
  price: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;      
  modalImageUrl?: string; 
  description?: string;
  category?: string;
  brand?: string;
  isKit?: boolean; 
  variants?: ProductVariant[];
  homeSection?: string; 
  // Campos de Kit Avançado
  kit1Name?: string;
  kit1Description?: string;
  hasSecondKit?: boolean;
  secondKitName?: string;
  secondKitPrice?: number;
  secondKitDescription?: string;
}

interface SystemUser {
  id: string;
  name: string;
  email: string;
  cpf?: string;
  role: 'admin' | 'retailer' | 'customer';
  status?: string;
  phone?: string;
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('manage'); 
  const CLOUD_NAME = "dq5ahy6qm"; 
  const UPLOAD_PRESET = "cosmetics-upload"; 

  // --- FILTROS ---
  const [catalogBrandFilter, setCatalogBrandFilter] = useState('Todas');
  const [homeSectionFilter, setHomeSectionFilter] = useState('Todas');

  // --- Estados do Produto ---
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Geral');
  const [brand, setBrand] = useState('Geral');
  const [isKit, setIsKit] = useState(false); 
  
  // --- LÓGICA DE KIT DUPLO ---
  const [isDualKit, setIsDualKit] = useState(false); // Novo Toggle
  const [kit1Name, setKit1Name] = useState('');
  const [kit1Description, setKit1Description] = useState('');
  
  const [secondKitName, setSecondKitName] = useState('');
  const [secondKitPrice, setSecondKitPrice] = useState('');
  const [secondKitDescription, setSecondKitDescription] = useState('');

  const [homeSectionTarget, setHomeSectionTarget] = useState(''); 
  const [currentHomeSection, setCurrentHomeSection] = useState('');

  const [imageUrl, setImageUrl] = useState('');            
  const [modalImageUrl, setModalImageUrl] = useState(''); 
  const [uploadingCatalog, setUploadingCatalog] = useState(false);
  const [uploadingModal, setUploadingModal] = useState(false);

  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [vName, setVName] = useState('');
  const [vDescription, setVDescription] = useState(''); 
  const [vPrice, setVPrice] = useState('');

  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false); 
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCollection, setEditingCollection] = useState<'products' | 'home_products'>('products');

  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [homeProducts, setHomeProducts] = useState<Product[]>([]);
  const [pendingRetailers, setPendingRetailers] = useState<SystemUser[]>([]);
  const [allUsers, setAllUsers] = useState<SystemUser[]>([]);

  // --- BUSCAS ---
  async function fetchProducts() {
    try {
      const snapshot = await getDocs(collection(db, 'products'));
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    } catch (e) { console.error(e); }
  }
  async function fetchHomeProducts() {
    try {
      const snapshot = await getDocs(collection(db, 'home_products'));
      setHomeProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    } catch (e) { console.error(e); }
  }
  async function fetchPendingUsers() {
    try {
      const q = query(collection(db, "users"), where("status", "==", "pending"));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as SystemUser[];
      setPendingRetailers(list.filter(u => u.role === 'retailer'));
    } catch (e) { console.error(e); }
  }
  async function fetchAllUsers() {
    try {
      const snapshot = await getDocs(collection(db, "users"));
      setAllUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as SystemUser[]);
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchProducts();
    fetchHomeProducts();
    fetchPendingUsers();
    fetchAllUsers();
  }, []);

  async function handleImportSeed() {
    if (!confirm(`Importar produtos?`)) return;
    setImporting(true);
    try {
      const batch = writeBatch(db);
      charmelleProducts.forEach(product => {
        const newDocRef = doc(collection(db, "products"));
        batch.set(newDocRef, { ...product, createdAt: new Date(), updatedAt: new Date() });
      });
      await batch.commit();
      alert(`Sucesso!`); fetchProducts(); 
    } catch (e) { alert("Erro importação."); } finally { setImporting(false); }
  }

  function handleAddVariant(e: React.MouseEvent) {
    e.preventDefault();
    if (!vName || !vPrice) return alert("Preencha variante.");
    const newV: ProductVariant = { id: Date.now().toString(), name: vName, description: vDescription, price: parseFloat(vPrice.replace(',', '.')) };
    setVariants([...variants, newV]); setVName(''); setVDescription(''); setVPrice('');
  }
  function handleRemoveVariant(id: string) { setVariants(variants.filter(v => v.id !== id)); }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>, target: 'catalog' | 'modal') {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    if (target === 'catalog') setUploadingCatalog(true); else setUploadingModal(true);
    const formData = new FormData(); formData.append('file', file); formData.append('upload_preset', UPLOAD_PRESET); 
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: formData });
      const data = await res.json();
      if (data.secure_url) target === 'catalog' ? setImageUrl(data.secure_url) : setModalImageUrl(data.secure_url);
    } catch (err) { alert("Erro upload."); } 
    finally { target === 'catalog' ? setUploadingCatalog(false) : setUploadingModal(false); }
  }

  async function handleCloneToHome(productData: any) {
    if (!homeSectionTarget) return;
    try {
      const homeData = { ...productData, homeSection: homeSectionTarget, originalCatalogId: editingId || 'new', createdAt: new Date(), updatedAt: new Date() };
      delete homeData.id;
      await addDoc(collection(db, 'home_products'), homeData);
      alert(`Clonado para Home!`); fetchHomeProducts(); 
    } catch (e) { alert("Erro ao clonar."); }
  }

  // --- SAVE ---
  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    if (!name || !price) return alert("Preencha nome e preço.");
    if (!imageUrl) return alert("Imagem obrigatória.");
    setLoading(true);
    try {
      const pf = parseFloat(price.replace(',', '.'));
      const pf2 = secondKitPrice ? parseFloat(secondKitPrice.replace(',', '.')) : 0;

      // Se NÃO for Dual Kit, limpamos os campos específicos para não salvar lixo
      const finalKit1Name = isDualKit ? kit1Name : '';
      const finalKit1Desc = isDualKit ? kit1Description : '';
      const finalHasSecondKit = isKit ? isDualKit : false;

      const data = { 
        name, 
        price: isNaN(pf) ? 0 : pf, 
        imageUrl, 
        modalImageUrl: modalImageUrl || imageUrl, 
        description, category, brand, 
        isKit, 
        variants: isKit ? variants : [],
        
        // Dados Lógicos de Kit
        kit1Name: finalKit1Name,
        kit1Description: finalKit1Desc,
        hasSecondKit: finalHasSecondKit,
        
        // Dados do Kit 2 (Só salva se for Dual Kit)
        secondKitName: finalHasSecondKit ? secondKitName : '',
        secondKitPrice: finalHasSecondKit ? (isNaN(pf2) ? 0 : pf2) : 0,
        secondKitDescription: finalHasSecondKit ? secondKitDescription : '',
        
        updatedAt: new Date() 
      };

      if (editingCollection === 'home_products') {
        const homeData = { ...data, homeSection: currentHomeSection || 'other' };
        if (editingId) { await updateDoc(doc(db, "home_products", editingId), homeData); alert('Home atualizada!'); } 
        else { await addDoc(collection(db, "home_products"), { ...homeData, createdAt: new Date() }); alert('Home criada!'); }
        fetchHomeProducts();
      } else {
        if (editingId) { await updateDoc(doc(db, "products", editingId), data); alert('Catálogo atualizado!'); } 
        else { await addDoc(collection(db, "products"), { ...data, createdAt: new Date() }); alert('Catálogo criado!'); }
        if (homeSectionTarget) await handleCloneToHome(data);
        fetchProducts();
      }
      resetForm();
    } catch (e) { console.error(e); alert("Erro ao salvar."); } finally { setLoading(false); }
  }

  async function handleDeleteGeneric(id: string, col: 'products' | 'home_products') {
    if (!confirm("Excluir?")) return;
    try { await deleteDoc(doc(db, col, id)); col === 'products' ? fetchProducts() : fetchHomeProducts(); } catch (e) { alert("Erro"); }
  }

  function handleEditGeneric(p: Product, col: 'products' | 'home_products') {
    setEditingCollection(col); 
    setName(p.name); 
    setPrice(p.price.toString()); 
    setDescription(p.description || '');
    setCategory(p.category || 'Geral'); 
    setBrand(p.brand || 'Geral'); 
    setIsKit(p.isKit || false);
    
    // Configura o Toggle de Dual Kit baseado se existe segundo kit
    const has2nd = p.hasSecondKit || false;
    setIsDualKit(has2nd);

    setKit1Name(p.kit1Name || '');
    setKit1Description(p.kit1Description || '');

    setSecondKitName(p.secondKitName || '');
    setSecondKitPrice(p.secondKitPrice ? p.secondKitPrice.toString() : '');
    setSecondKitDescription(p.secondKitDescription || '');

    setImageUrl(p.imageUrl); 
    setModalImageUrl(p.modalImageUrl || ''); 
    setVariants(p.variants || []); 
    setEditingId(p.id);
    
    if (col === 'home_products' && p.homeSection) setCurrentHomeSection(p.homeSection); 
    else setCurrentHomeSection('');
    
    setActiveTab('add'); 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null); setName(''); setPrice(''); setImageUrl(''); setModalImageUrl(''); setDescription('');
    setIsKit(false); setVariants([]); setHomeSectionTarget(''); setCurrentHomeSection(''); setEditingCollection('products');
    setIsDualKit(false);
    setKit1Name(''); setKit1Description('');
    setSecondKitName(''); setSecondKitPrice(''); setSecondKitDescription('');
  }

  async function handleReviewUser(id: string, status: unknown) {
     if(!confirm(`Confirmar?`)) return;
     try { await updateDoc(doc(db, "users", id), { status }); fetchPendingUsers(); } catch(e){ alert("Erro"); }
  }
  async function handleUpdateRole(id: string, newRole: unknown) {
     if(!confirm(`Mudar cargo?`)) return;
     try { await updateDoc(doc(db, "users", id), { role: newRole }); fetchAllUsers(); } catch(e){ alert("Erro"); }
  }
  async function handleCreateNewAdmin(e: FormEvent) {
    e.preventDefault(); setLoading(true);
    const secondaryApp = initializeApp(firebaseConfig, "Secondary"); const secondaryAuth = getAuth(secondaryApp);
    try {
      const cred = await createUserWithEmailAndPassword(secondaryAuth, newAdminEmail, newAdminPass);
      await setDoc(doc(db, "users", cred.user.uid), { name: newAdminName, email: newAdminEmail, role:'admin', status:'approved', createdAt: new Date() });
      await signOut(secondaryAuth); await deleteApp(secondaryApp);
      alert("Admin criado!"); setNewAdminName(''); setNewAdminEmail(''); setNewAdminPass(''); fetchAllUsers();
    } catch(e) { alert("Erro."); } finally { setLoading(false); }
  }


  const filteredProducts = products.filter(p => catalogBrandFilter === 'Todas' || p.brand === catalogBrandFilter);
  const filteredHomeProducts = homeProducts.filter(p => homeSectionFilter === 'Todas' || p.homeSection === homeSectionFilter);

  return (
    <DashboardContainer>
      <Header><h1>Painel Administrativo</h1></Header>
      <TabsContainer>
        <TabButton active={activeTab === 'add'} onClick={() => { setActiveTab('add'); resetForm(); }}>{editingId ? 'Editando...' : 'Adicionar Produto'}</TabButton>
        <TabButton active={activeTab === 'manage'} onClick={() => { setActiveTab('manage'); resetForm(); }}>Catálogo ({products.length})</TabButton>
        <TabButton active={activeTab === 'manage_home'} onClick={() => { setActiveTab('manage_home'); resetForm(); }}>Gerenciar Home ({homeProducts.length})</TabButton>
        <TabButton active={activeTab === 'approvals'} onClick={() => setActiveTab('approvals')}>Aprovações {pendingRetailers.length > 0 && <Badge>{pendingRetailers.length}</Badge>}</TabButton>
        <TabButton active={activeTab === 'access'} onClick={() => setActiveTab('access')}>Acessos</TabButton>
        <TabButton active={false} onClick={handleImportSeed} style={{color: '#faad14', marginLeft: 'auto'}}>{importing ? '...' : '⚡ Seed'}</TabButton>
      </TabsContainer>

      {activeTab === 'add' && (
        <ProductForm onSubmit={handleSaveProduct}>
          <h2>{editingId ? (editingCollection === 'home_products' ? 'Editando Home' : 'Editando Catálogo') : 'Novo Produto'}</h2>
          
          <div style={{marginBottom: '1rem', background: '#f0f7ff', padding: '1rem', borderRadius: '8px', border: '1px solid #1890ff', display:'flex', flexDirection:'column', gap:'10px'}}>
            <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
               <input type="checkbox" checked={isKit} onChange={e => { setIsKit(e.target.checked); if(!e.target.checked) setIsDualKit(false); }} style={{width:'20px', height:'20px'}}/>
               <label style={{marginBottom:0, fontWeight:'bold', color:'#0050b3'}}>Este produto é um KIT?</label>
            </div>
            
            {/* TOGGLE PARA KIT DUPLO (SÓ APARECE SE FOR KIT) */}
            {isKit && (
               <div style={{display:'flex', alignItems:'center', gap:'10px', marginLeft:'30px', marginTop:'5px'}}>
                  <input type="checkbox" checked={isDualKit} onChange={e => setIsDualKit(e.target.checked)} style={{width:'18px', height:'18px'}}/>
                  <label style={{marginBottom:0, fontWeight:'bold', color: 'orange'}}>É um KIT DUPLO (variações)?</label>
               </div>
            )}
          </div>

          {editingCollection === 'home_products' && (
             <div style={{marginBottom: '1rem', padding:'10px', border:'1px solid orange', borderRadius: '5px', background:'#fff7e6'}}>
               <label style={{fontWeight:'bold', color:'orange'}}>Seção na Home:</label>
               <select value={currentHomeSection} onChange={e => setCurrentHomeSection(e.target.value)} style={{width:'100%', padding:'8px'}}>
                 <option value="highlight">🔥 Destaques da Loja</option>
                 <option value="bestseller">⭐ Mais Vendidos</option>
                 <option value="other">✨ Outros Destaques</option>
               </select>
             </div>
          )}

          <FormGroup><label>Nome do Produto</label><input value={name} onChange={e => setName(e.target.value)} required /></FormGroup>
          <div style={{display:'flex', gap:'1rem'}}>
             <FormGroup style={{flex:1}}><label>Marca</label><select value={brand} onChange={e=>setBrand(e.target.value)}><option>Geral</option><option>Panta NEOskin</option><option>Charmelle</option><option>Facinatus</option><option>Natucharm</option><option>Via Charm</option></select></FormGroup>
             <FormGroup style={{flex:1}}><label>Categoria</label><select value={category} onChange={e=>setCategory(e.target.value)}><option>Geral</option><option>Cabelo</option><option>Rosto</option><option>Corpo</option><option>Perfume</option><option>Kit</option></select></FormGroup>
          </div>
          
          <div style={{display:'flex', gap:'1rem', marginBottom: '1rem'}}>
            <FormGroup style={{flex:1}}><label>📸 Vitrine</label><input type="file" onChange={e => handleImageUpload(e, 'catalog')} disabled={uploadingCatalog} />{imageUrl && <img src={imageUrl} width="80" style={{marginTop:10}}/>}</FormGroup>
            <FormGroup style={{flex:1}}><label>🖼️ Modal</label><input type="file" onChange={e => handleImageUpload(e, 'modal')} disabled={uploadingModal} />{modalImageUrl && <img src={modalImageUrl} width="80" style={{marginTop:10}}/>}</FormGroup>
          </div>
          <FormGroup><label>Descrição</label><textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} /></FormGroup>

          {/* SÓ MOSTRA A CONFIGURAÇÃO AVANÇADA SE FOR KIT DUPLO */}
          {isKit && isDualKit ? (
            <VariantsSection>
              <h3 style={{color: '#d46b08', borderBottom:'1px solid #ddd', paddingBottom:'10px'}}>Configuração de Kit Duplo</h3>
              
              {/* CONFIG KIT 1 */}
              <div style={{background: '#fff', border:'1px solid #1890ff', padding:'15px', marginBottom:'15px', borderRadius:'8px'}}>
                <h4 style={{marginTop:0, color:'#0050b3'}}>1️⃣ Kit Principal (Padrão)</h4>
                <div style={{display:'flex', gap:'10px', marginBottom:'10px'}}>
                  <FormGroup style={{flex:2, marginBottom:0}}>
                    <label>Nome da Variação (Ex: Kit Viúva Negra)</label>
                    <input placeholder="Padrão: Kit Completo" value={kit1Name} onChange={e => setKit1Name(e.target.value)} />
                  </FormGroup>
                  <FormGroup style={{flex:1, marginBottom:0}}>
                    <label>Preço</label>
                    <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required />
                  </FormGroup>
                </div>
                <FormGroup style={{marginBottom:0}}>
                  <label>Itens inclusos (Ex: SH 500ML + MÁSC 250ML...)</label>
                  <input placeholder="Padrão: Coleção inteira." value={kit1Description} onChange={e => setKit1Description(e.target.value)} />
                </FormGroup>
              </div>

              {/* CONFIG KIT 2 */}
              <div style={{background: '#fffbe6', border:'1px solid orange', padding:'15px', marginBottom:'20px', borderRadius:'8px'}}>
                <h4 style={{marginTop:0, color:'orange'}}>2️⃣ Segundo Kit (Variação)</h4>
                <div style={{display:'flex', gap:'10px', marginBottom:'10px'}}>
                  <FormGroup style={{flex:2, marginBottom:0}}>
                    <label>Nome da Variação (Ex: Kit Efeito Teia)</label>
                    <input value={secondKitName} onChange={e => setSecondKitName(e.target.value)} />
                  </FormGroup>
                  <FormGroup style={{flex:1, marginBottom:0}}>
                    <label>Preço</label>
                    <input type="number" step="0.01" value={secondKitPrice} onChange={e => setSecondKitPrice(e.target.value)} />
                  </FormGroup>
                </div>
                <FormGroup style={{marginBottom:0}}>
                  <label>Itens inclusos (Ex: SH 300ML + LEAVE-IN...)</label>
                  <input value={secondKitDescription} onChange={e => setSecondKitDescription(e.target.value)} />
                </FormGroup>
              </div>

              <h4>Itens Avulsos (Comuns aos dois kits)</h4>
              <div className="add-box"><input placeholder="Nome" value={vName} onChange={e => setVName(e.target.value)} style={{flex:2}} /><input placeholder="Preço" value={vPrice} onChange={e => setVPrice(e.target.value)} style={{flex:1}} /><AddVariantButton type="button" onClick={handleAddVariant}>+</AddVariantButton></div>{variants.length > 0 && <VariantList>{variants.map((v, i) => (<li key={i}><strong>{v.name}</strong><button type="button" onClick={() => handleRemoveVariant(v.id)}>X</button></li>))}</VariantList>}
            </VariantsSection>
          ) : isKit ? (
            // KIT SIMPLES (Layout Antigo)
            <VariantsSection>
               <FormGroup>
                 <label>Preço do Kit</label>
                 <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required />
               </FormGroup>
               <h4>Itens do Kit</h4>
               <div className="add-box"><input placeholder="Nome" value={vName} onChange={e => setVName(e.target.value)} style={{flex:2}} /><input placeholder="Preço" value={vPrice} onChange={e => setVPrice(e.target.value)} style={{flex:1}} /><AddVariantButton type="button" onClick={handleAddVariant}>+</AddVariantButton></div>{variants.length > 0 && <VariantList>{variants.map((v, i) => (<li key={i}><strong>{v.name}</strong><button type="button" onClick={() => handleRemoveVariant(v.id)}>X</button></li>))}</VariantList>}
            </VariantsSection>
          ) : (
            // PRODUTO ÚNICO
            <div style={{padding:'1rem', background:'#f9f9f9', textAlign:'center', color:'#666', marginBottom:'1.5rem'}}>
               <FormGroup>
                 <label>Preço</label>
                 <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required />
               </FormGroup>
               Produto único (não possui itens internos).
            </div>
          )}

          {editingCollection === 'products' && (
            <div style={{ padding: '1rem', border: '1px solid #b7eb8f', borderRadius: '8px', marginBottom: '1rem', background: '#f6ffed' }}>
              <h3 style={{fontSize: '1rem', marginBottom: '5px', color: '#389e0d'}}>🏠 Clonar para Home</h3>
              <select value={homeSectionTarget} onChange={(e) => setHomeSectionTarget(e.target.value)} style={{ padding: '8px', width: '100%' }}>
                <option value="">-- Não clonar --</option><option value="highlight">🔥 Destaques</option><option value="bestseller">⭐ + Vendidos</option><option value="other">✨ Outros</option>
              </select>
            </div>
          )}
          <div style={{display:'flex'}}><SaveButton type="submit" disabled={loading}>{loading ? 'Salvando...' : 'Salvar'}</SaveButton>{editingId && <CancelButton type="button" onClick={resetForm}>Cancelar</CancelButton>}</div>
        </ProductForm>
      )}

      {activeTab === 'manage' && (
        <ProductList>
          <SubFilterContainer>{['Todas', 'Panta NEOskin', 'Charmelle', 'Facinatus', 'Natucharm', 'Via Charm'].map(b => (<SubFilterButton key={b} active={catalogBrandFilter === b} onClick={() => setCatalogBrandFilter(b)}>{b}</SubFilterButton>))}</SubFilterContainer>
          <h3>Catálogo ({filteredProducts.length})</h3>
          <Table><thead><tr><th>Foto</th><th>Nome</th><th>Tipo</th><th>Preço</th><th>Ações</th></tr></thead><tbody>{filteredProducts.map(p => (<tr key={p.id}><td><img src={p.imageUrl} onError={(e)=>e.currentTarget.style.display='none'}/></td><td>{p.name}<br/><small>{p.brand}</small></td><td>{p.isKit ? (p.hasSecondKit ? 'KIT DUPLO' : 'KIT') : 'UN'}</td><td>R$ {p.price.toFixed(2)}</td><td><EditButton onClick={() => handleEditGeneric(p, 'products')}>Editar</EditButton><ActionButton onClick={() => handleDeleteGeneric(p.id, 'products')}>Excluir</ActionButton></td></tr>))}</tbody></Table>
        </ProductList>
      )}

      {activeTab === 'manage_home' && (
        <ProductList>
           <SubFilterContainer>{['Todas', 'highlight', 'bestseller', 'other'].map(s => (<SubFilterButton key={s} active={homeSectionFilter === s} onClick={() => setHomeSectionFilter(s)}>{s === 'highlight' ? 'Destaques' : s === 'bestseller' ? '+ Vendidos' : s === 'other' ? 'Outros' : 'Todas'}</SubFilterButton>))}</SubFilterContainer>
          <h3>Home ({filteredHomeProducts.length})</h3>
          <Table><thead><tr><th>Foto</th><th>Nome</th><th>Seção</th><th>Preço</th><th>Ações</th></tr></thead><tbody>{filteredHomeProducts.map(p => (<tr key={p.id}><td><img src={p.imageUrl} onError={(e)=>e.currentTarget.style.display='none'}/></td><td>{p.name}</td><td>{p.homeSection}</td><td>R$ {p.price.toFixed(2)}</td><td><EditButton onClick={() => handleEditGeneric(p, 'home_products')}>Editar</EditButton><ActionButton onClick={() => handleDeleteGeneric(p.id, 'home_products')}>Excluir</ActionButton></td></tr>))}</tbody></Table>
        </ProductList>
      )}

      {activeTab === 'approvals' && (
        <ProductList>
           <ScrollableBox>
             <h3>Pendentes ({pendingRetailers.length})</h3>
             {pendingRetailers.map(r => (
               <div key={r.id} style={{display:'flex', justifyContent:'space-between', marginBottom:10}}>
                 <span>{r.name}</span>
                 <div><EditButton onClick={() => handleReviewUser(r.id, 'approved')}>Aceitar</EditButton></div>
               </div>
             ))}
           </ScrollableBox>
        </ProductList>
      )}

      {activeTab === 'access' && (
         <ProductList>
             <ScrollableBox>
               <h3>Usuários do Sistema</h3>
               {allUsers.map(user => (
                 <div key={user.id} style={{marginBottom:10}}>
                   <strong>{user.name}</strong> - {user.role} 
                 </div>
               ))}
             </ScrollableBox>
         </ProductList>
      )}

      {activeTab === 'new-admin' && (
        <ProductForm onSubmit={handleCreateNewAdmin}>
           <FormGroup><label>Nome</label><input value={newAdminName} onChange={e=>setNewAdminName(e.target.value)}/></FormGroup>
           <FormGroup><label>Email</label><input value={newAdminEmail} onChange={e=>setNewAdminEmail(e.target.value)}/></FormGroup>
           <FormGroup><label>Senha</label><input value={newAdminPass} onChange={e=>setNewAdminPass(e.target.value)} type="password"/></FormGroup>
           <SaveButton type="submit">Criar</SaveButton>
        </ProductForm>
      )}
    </DashboardContainer>
  );
}