import { useState, type FormEvent, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore'; 
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // Ferramentas do Storage adicionadas
import { db, storage } from '../../lib/firebase'; // Importando o storage do nosso arquivo firebase.ts
import { toast } from 'react-toastify';

import { 
  DashboardContainer, ProductForm as FormContainer, FormGroup, SaveButton, 
  ProductList, Table, EditButton, ActionButton, TabsContainer, TabButton,
  VariantsSection, AddVariantButton, VariantList, SubFilterContainer, 
  SubFilterButton, SearchInputBar, ColorModalOverlay, ColorModalContent, 
  ColorModalLeft, ColorModalRight, JSONInputContainer,
  VariantModalOverlay, VariantModalContent, CloseModalBtn, VariantFullForm, VariantFormGrid
} from './styles';
import { Header } from '../../components/header';

export interface ProductVariant {
  id: string; name: string; description: string; price: number; cod?: string; imageUrl?: string;
  modalColor?: string; category?: string; brand?: string; 
}

export interface Product {
  id: string; name: string; price: number; imageUrl: string; modalImageUrl?: string; 
  description: string; category: string; brand: string; isKit?: boolean; cod?: string;
  variants?: ProductVariant[]; homeSection?: string; kit1Name?: string; kit1Description?: string;
  mediaType?: 'image' | 'video'; videoUrl?: string; brandPage?: string; isExternalLink?: boolean; targetCod?: string;
  modalColor?: string; isVariantWithoutKit?: boolean; isPreRegistered?: boolean;
}

const DEFAULT_JSON = `[]`;

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('manage'); 
  const [seedMode, setSeedMode] = useState<'json' | 'list'>('json');

  const [catalogBrandFilter, setCatalogBrandFilter] = useState('Todas');
  const [searchCatalog, setSearchCatalog] = useState('');
  const [homeFilter, setHomeFilter] = useState('Todas');
  const [searchHome, setSearchHome] = useState('');

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [cod, setCod] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Geral');
  const [brand, setBrand] = useState('Geral');
  const [modalColor, setModalColor] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);
  
  const [hasManyVariants, setHasManyVariants] = useState(false);
  const [isVariantWithoutKit, setIsVariantWithoutKit] = useState(false);
  const [simpleVar1, setSimpleVar1] = useState('');
  const [simpleVar2, setSimpleVar2] = useState('');
  const [kit1Name, setKit1Name] = useState('');
  const [kit1Description, setKit1Description] = useState('');
  
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null); 
  const [showVariantColorPicker, setShowVariantColorPicker] = useState(false); 
  
  // ESTADOS DO NOVO MODAL DE VARIANTE
  const [showVariantModal, setShowVariantModal] = useState(false);
  const [vName, setVName] = useState('');
  const [vCod, setVCod] = useState('');
  const [vPrice, setVPrice] = useState('');
  const [vDescription, setVDescription] = useState(''); 
  const [vImageUrl, setVImageUrl] = useState('');
  const [vModalColor, setVModalColor] = useState(''); 
  const [vCategory, setVCategory] = useState('Geral');
  const [vBrand, setVBrand] = useState('Geral');

  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [videoUrl, setVideoUrl] = useState('');
  const [brandPage, setBrandPage] = useState('');
  const [targetCod, setTargetCod] = useState('');
  const [homeSectionTarget, setHomeSectionTarget] = useState(''); 
  const [currentHomeSection, setCurrentHomeSection] = useState('');

  const [imageUrl, setImageUrl] = useState('');            
  const [modalImageUrl, setModalImageUrl] = useState(''); 

  const [jsonInput, setJsonInput] = useState(DEFAULT_JSON);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [homeProducts, setHomeProducts] = useState<Product[]>([]);
  const [preRegProducts, setPreRegProducts] = useState<Product[]>([]);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCollection, setEditingCollection] = useState<'products' | 'home_products' | 'pre_registered'>('products');

  // ESTADO PARA SELEÇÃO EM MASSA (MÚLTIPLOS ITENS)
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  async function fetchProducts() {
    const pSnap = await getDocs(collection(db, 'products'));
    setProducts(pSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    const hSnap = await getDocs(collection(db, 'home_products'));
    setHomeProducts(hSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    const prSnap = await getDocs(collection(db, 'pre_registered'));
    setPreRegProducts(prSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
  }

  useEffect(() => { fetchProducts(); }, []);

  // ==========================================
  // NOVA FUNÇÃO DE UPLOAD PARA O FIREBASE STORAGE
  // ==========================================
  async function handleMediaUpload(e: React.ChangeEvent<HTMLInputElement>, target: 'main' | 'modal' | 'video' | 'variant') {
    if (!e.target.files?.[0]) return;
    setUploading(true);
    
    const file = e.target.files[0];
    // Cria um nome único substituindo espaços e caracteres estranhos
    const uniqueName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const folder = target === 'video' ? 'videos' : 'produtos';
    
    // Aponta para a pasta correta no seu Firebase Storage
    const storageRef = ref(storage, `${folder}/${uniqueName}`);

    try {
      // 1. Faz o upload
      const snapshot = await uploadBytes(storageRef, file);
      // 2. Pega o link gigante público
      const downloadUrl = await getDownloadURL(snapshot.ref);
      
      // 3. Salva no estado correto do formulário
      if (target === 'main') setImageUrl(downloadUrl);
      if (target === 'modal') setModalImageUrl(downloadUrl);
      if (target === 'video') setVideoUrl(downloadUrl);
      if (target === 'variant') setVImageUrl(downloadUrl);
      
      toast.success("Mídia enviada com sucesso!");
    } catch (err) { 
      toast.error("Erro no upload da mídia para o Firebase."); 
      console.error(err);
    } finally { 
      setUploading(false); 
    }
  }

  async function handlePreRegister(e: FormEvent) {
    e.preventDefault();
    try {
      const arr = JSON.parse(jsonInput);
      if (!Array.isArray(arr)) throw new Error("JSON deve ser um array.");
      setLoading(true);
      const batch = writeBatch(db);
      arr.forEach(item => {
        const ref = doc(collection(db, "pre_registered"));
        batch.set(ref, { ...item, isPreRegistered: true, createdAt: new Date() });
      });
      await batch.commit();
      toast.success("Pré-registo realizado!");
      setJsonInput(DEFAULT_JSON);
      fetchProducts();
      setSeedMode('list');
    } catch(err) { toast.error("JSON inválido."); }
    finally { setLoading(false); }
  }

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      let finalVariants: ProductVariant[] = [];
      if (hasManyVariants) {
        finalVariants = variants;
      } else {
        if (simpleVar1.trim()) finalVariants.push({ id: Date.now().toString()+'1', name: simpleVar1.trim(), price: parseFloat(price)||0, cod: cod, description: '' });
        if (simpleVar2.trim()) finalVariants.push({ id: Date.now().toString()+'2', name: simpleVar2.trim(), price: parseFloat(price)||0, cod: cod, description: '' });
      }

      const isKitCalculated = finalVariants.length > 0 || kit1Name.trim() !== '';

      const data = {
        name, description, category, brand, isKit: isKitCalculated,
        price: (hasManyVariants && isVariantWithoutKit) ? 0 : (parseFloat(price) || 0), 
        cod: (hasManyVariants && isVariantWithoutKit) ? '' : cod,
        imageUrl, modalImageUrl: modalImageUrl || imageUrl, modalColor,
        isVariantWithoutKit: hasManyVariants ? isVariantWithoutKit : false,
        variants: finalVariants, kit1Name, kit1Description,
        updatedAt: new Date(), isExternalLink: false 
      };

      if (editingCollection === 'home_products' && editingId) {
        await updateDoc(doc(db, "home_products", editingId), { ...data, homeSection: currentHomeSection });
        toast.success("Atualizado na Home!");
      } else if (editingCollection === 'pre_registered' && editingId) {
        await addDoc(collection(db, 'products'), data);
        await deleteDoc(doc(db, 'pre_registered', editingId));
        toast.success("Produto registado definitivamente!");
      } else if (editingId) {
        await updateDoc(doc(db, 'products', editingId), data);
        if (homeSectionTarget) await addDoc(collection(db, 'home_products'), { ...data, homeSection: homeSectionTarget, originalId: editingId });
        toast.success("Atualizado!");
      } else {
        const docRef = await addDoc(collection(db, 'products'), { ...data, createdAt: new Date() });
        if (homeSectionTarget) await addDoc(collection(db, 'home_products'), { ...data, homeSection: homeSectionTarget, originalId: docRef.id });
        toast.success("Criado com sucesso!");
      }
      resetForm();
      fetchProducts();
    } catch (e) { toast.error("Erro ao guardar."); } finally { setLoading(false); }
  }

  async function handleSaveHomeOnly(e: FormEvent) {
    e.preventDefault();
    if (!homeSectionTarget) return toast.warning("Selecione uma secção");
    setLoading(true);
    try {
      const data = {
        name, description, price: parseFloat(price) || 0,
        brand: brandPage, targetCod, imageUrl: mediaType === 'image' ? imageUrl : '',
        videoUrl: mediaType === 'video' ? videoUrl : '', mediaType,
        homeSection: homeSectionTarget, isExternalLink: true, updatedAt: new Date()
      };

      if (editingId && editingCollection === 'home_products') {
        await updateDoc(doc(db, 'home_products', editingId), data);
        toast.success("Banner atualizado com sucesso!");
      } else {
        await addDoc(collection(db, 'home_products'), { ...data, createdAt: new Date() });
        toast.success("Guardado com sucesso na Home!");
      }
      resetForm();
      fetchProducts();
    } catch (e) { toast.error("Erro ao guardar banner"); } finally { setLoading(false); }
  }

  // --- LÓGICA DE EXCLUSÃO INDIVIDUAL E EM MASSA ---
  
  function handleSelectItem(id: string) {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  }

  function handleSelectAll(e: React.ChangeEvent<HTMLInputElement>, items: any[]) {
    if (e.target.checked) {
      setSelectedItems(items.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  }

  async function handleDelete(id: string, collectionName: string) {
    if (!window.confirm('Tem certeza que deseja apagar este item? Esta ação é irreversível.')) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, collectionName, id));
      toast.success("Item apagado com sucesso!");
      fetchProducts();
    } catch (error) {
      toast.error("Erro ao apagar o item.");
    } finally {
      setLoading(false);
    }
  }

  async function handleBulkDelete(collectionName: string) {
    if (selectedItems.length === 0) return;
    if (!window.confirm(`Tem a certeza que deseja apagar ${selectedItems.length} item(ns) selecionado(s)?`)) return;
    
    setLoading(true);
    try {
      const batch = writeBatch(db);
      selectedItems.forEach(id => {
        batch.delete(doc(db, collectionName, id));
      });
      await batch.commit();
      toast.success(`${selectedItems.length} item(ns) apagado(s) com sucesso!`);
      setSelectedItems([]); // Limpa a seleção
      fetchProducts();
    } catch (error) {
      toast.error("Erro ao apagar os itens. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(p: Product, col: 'products' | 'home_products' | 'pre_registered' = 'products') {
    setEditingId(p.id); setEditingCollection(col);
    setName(p.name); setPrice(p.price ? p.price.toString() : ''); setCod(p.cod || '');
    setDescription(p.description); setCategory(p.category || 'Geral'); setBrand(p.brand || 'Geral');
    setKit1Name(p.kit1Name || ''); setKit1Description(p.kit1Description || '');
    setImageUrl(p.imageUrl || ''); setModalImageUrl(p.modalImageUrl || '');
    setModalColor(p.modalColor || '');
    
    const vCount = p.variants?.length || 0;
    setIsVariantWithoutKit(p.isVariantWithoutKit || false);

    if (vCount > 2 || p.isVariantWithoutKit) {
      setHasManyVariants(true); setVariants(p.variants || []); setSimpleVar1(''); setSimpleVar2('');
    } else {
      setHasManyVariants(false); setVariants([]); setSimpleVar1(p.variants?.[0]?.name || ''); setSimpleVar2(p.variants?.[1]?.name || '');
    }

    if (col === 'home_products') {
      setCurrentHomeSection(p.homeSection || ''); setHomeSectionTarget(p.homeSection || '');
      setMediaType(p.mediaType || 'image'); setVideoUrl(p.videoUrl || '');
      setBrandPage(p.brand || ''); setTargetCod(p.targetCod || '');
      setActiveTab(p.isExternalLink ? 'add_home' : 'add');
    } else {
      setActiveTab('add');
    }
  }

  function resetForm() {
    setEditingId(null); setName(''); setPrice(''); setCod(''); setImageUrl(''); setModalImageUrl(''); 
    setModalColor(''); setIsVariantWithoutKit(false); setVariants([]); setHasManyVariants(false); 
    setSimpleVar1(''); setSimpleVar2(''); setHomeSectionTarget(''); setEditingCollection('products');
    setKit1Name(''); setKit1Description(''); setVideoUrl(''); setBrandPage(''); setMediaType('image'); setTargetCod('');
    resetVariantForm();
  }

  function resetVariantForm() {
    setEditingVariantId(null); setVName(''); setVPrice(''); setVCod(''); 
    setVDescription(''); setVImageUrl(''); setVModalColor('');
    setVCategory(category); 
    setVBrand(brand);       
  }

  function handleEditVariantClick(v: ProductVariant) {
    setEditingVariantId(v.id);
    setVName(v.name);
    setVCod(v.cod || '');
    setVPrice(v.price.toString());
    setVDescription(v.description || '');
    setVImageUrl(v.imageUrl || '');
    setVModalColor(v.modalColor || '');
    setVCategory(v.category || category);
    setVBrand(v.brand || brand);
    
    if(isVariantWithoutKit) {
      setShowVariantModal(true);
    }
  }

  function handleSaveVariant() {
    if(!vName) return toast.warning("Digite o nome da variante");
    
    if (editingVariantId) {
      setVariants(variants.map(v => v.id === editingVariantId ? {
        ...v, name: vName, description: vDescription, price: parseFloat(vPrice)||0, 
        cod: vCod, imageUrl: vImageUrl, modalColor: vModalColor, category: vCategory, brand: vBrand
      } : v));
      toast.success("Variante atualizada na tabela!");
    } else {
      setVariants([...variants, { 
        id: Date.now().toString(), name: vName, description: vDescription, 
        price: parseFloat(vPrice)||0, cod: vCod, imageUrl: vImageUrl, 
        modalColor: vModalColor, category: vCategory, brand: vBrand 
      }]);
      toast.success("Variante adicionada na tabela!");
    }
    setShowVariantModal(false);
    resetVariantForm();
  }

  const filteredProducts = products.filter(p => {
    const mBrand = catalogBrandFilter === 'Todas' || p.brand === catalogBrandFilter;
    const mSearch = p.name.toLowerCase().includes(searchCatalog.toLowerCase()) || (p.cod && p.cod.toLowerCase().includes(searchCatalog.toLowerCase()));
    return mBrand && mSearch;
  });

  const filteredHomeProducts = homeProducts.filter(p => {
    const mHome = homeFilter === 'Todas' || p.homeSection === homeFilter;
    const mSearch = p.name.toLowerCase().includes(searchHome.toLowerCase()) || (p.targetCod && p.targetCod.toLowerCase().includes(searchHome.toLowerCase()));
    return mHome && mSearch;
  });

  return (
    <DashboardContainer>
      <Header/><h1>Painel Administrativo</h1>
      <TabsContainer>
        <TabButton active={activeTab === 'add'} onClick={() => { setActiveTab('add'); resetForm(); setSelectedItems([]); }}>{editingId && editingCollection !== 'home_products' ? 'Editar Produto' : 'Novo Produto'}</TabButton>
        <TabButton active={activeTab === 'add_home'} onClick={() => { setActiveTab('add_home'); resetForm(); setSelectedItems([]); }}>{editingId && editingCollection === 'home_products' ? 'Editar Home' : 'Novo Home'}</TabButton>
        <TabButton active={activeTab === 'manage'} onClick={() => { setActiveTab('manage'); setSelectedItems([]); }}>Catálogo ({products.length})</TabButton>
        <TabButton active={activeTab === 'manage_home'} onClick={() => { setActiveTab('manage_home'); setSelectedItems([]); }}>Home ({homeProducts.length})</TabButton>
        <TabButton active={activeTab === 'seed'} onClick={() => { setActiveTab('seed'); setSelectedItems([]); }} style={{color: 'orange'}}>⚡ Seed (JSON)</TabButton>
      </TabsContainer>

      {/* --- ABA HOME --- */}
      {activeTab === 'add_home' && (
        <FormContainer onSubmit={handleSaveHomeOnly}>
          <h2>{editingId ? 'Editar Banner Exclusivo Home' : 'Criar Banner Exclusivo Home'}</h2>
          <FormGroup>
            <label>Tipo de Mídia</label>
            <select value={mediaType} onChange={e => setMediaType(e.target.value as 'image' | 'video')}><option value="image">Imagem</option><option value="video">Vídeo (Upload)</option></select>
          </FormGroup>
          {mediaType === 'image' ? (
            <FormGroup><label>📸 Selecionar Imagem</label><input type="file" accept="image/*" onChange={e => handleMediaUpload(e, 'main')} /></FormGroup>
          ) : (
            <FormGroup><label>🎥 Selecionar Vídeo</label><input type="file" accept="video/*" onChange={e => handleMediaUpload(e, 'video')} /></FormGroup>
          )}
          <div style={{ display: 'flex', gap: '10px' }}>
            <FormGroup style={{ flex: 1 }}>
              <label>Marca (Página de Destino)</label>
              <select value={brandPage} onChange={e => setBrandPage(e.target.value)} required><option value="">Selecione a Marca</option>{['Panta NEOskin', 'Charmelle', 'Natucharm', 'Via Charm', 'Facinatus'].map(b => (<option key={b} value={b}>{b}</option>))}</select>
            </FormGroup>
            <FormGroup style={{ flex: 1 }}><label>Código Produto Destino (Opcional)</label><input placeholder="Ex: PNT-01" value={targetCod} onChange={e => setTargetCod(e.target.value)} title="Insira o código de um produto para que o banner abra ele automaticamente."/></FormGroup>
          </div>
          <FormGroup><label>Nome do Produto/Banner</label><input value={name} onChange={e => setName(e.target.value)} required /></FormGroup>
          <FormGroup><label>Descrição Curta</label><textarea value={description} onChange={e => setDescription(e.target.value)} /></FormGroup>
          <FormGroup>
            <label>Secção na Home *</label>
            <select value={homeSectionTarget} onChange={e => setHomeSectionTarget(e.target.value)} required><option value="">Selecione uma secção</option><option value="highlight">🔥 Destaques</option><option value="bestseller">⭐ Mais Vendidos</option><option value="others">✨ Outros Destaques</option></select>
          </FormGroup>
          <SaveButton type="submit" disabled={loading || uploading}>{loading ? 'A guardar...' : editingId ? 'Guardar Alterações' : 'Criar na Home'}</SaveButton>
        </FormContainer>
      )}

      {/* --- ABA NOVO PRODUTO --- */}
      {activeTab === 'add' && (
        <FormContainer onSubmit={handleSaveProduct}>
          <h2 style={{marginBottom: '1rem'}}>{editingCollection === 'pre_registered' ? 'Completar Registo' : (editingId ? 'Editar Produto' : 'Criar Novo Produto')}</h2>
          
          <div style={{ display: 'flex', gap: '15px', background: '#f8f9fa', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '15px', flexDirection: 'column' }}>
            <label><input type="checkbox" checked={hasManyVariants} onChange={e => setHasManyVariants(e.target.checked)} /> Produto possui mais de 2 variantes?</label>
            {hasManyVariants && (
              <label style={{color: '#d9363e'}}><input type="checkbox" checked={isVariantWithoutKit} onChange={e => setIsVariantWithoutKit(e.target.checked)} /> Variante sem kit (Sabores/Cores avulsas independentes)</label>
            )}
          </div>

          <FormGroup><label>Nome do Produto (Agrupador Principal)</label><input value={name} onChange={e => setName(e.target.value)} required /></FormGroup>
          
          {!(hasManyVariants && isVariantWithoutKit) && (
             <FormGroup><label>Cód Principal (Cod)</label><input value={cod} onChange={e => setCod(e.target.value)} /></FormGroup>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <FormGroup style={{ flex: 1 }}><label>Marca do Agrupador</label><select value={brand} onChange={e => setBrand(e.target.value)}>{['Geral', 'Panta NEOskin', 'Charmelle', 'Facinatus', 'Natucharm', 'Via Charm'].map(b => <option key={b} value={b}>{b}</option>)}</select></FormGroup>
            <FormGroup style={{ flex: 1 }}><label>Categoria do Agrupador</label><select value={category} onChange={e => setCategory(e.target.value)}>{['Geral', 'Cabelo', 'Rosto', 'Corpo', 'Perfume', 'Kit'].map(c => <option key={c} value={c}>{c}</option>)}</select></FormGroup>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {!(hasManyVariants && isVariantWithoutKit) && (
               <FormGroup style={{ flex: 1 }}><label>Preço Base</label><input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} /></FormGroup>
            )}
            {!hasManyVariants && (
              <><FormGroup style={{ flex: 1 }}><label>Nome Variante 1 (Opcional)</label><input value={simpleVar1} onChange={e => setSimpleVar1(e.target.value)} /></FormGroup>
                <FormGroup style={{ flex: 1 }}><label>Nome Variante 2 (Opcional)</label><input value={simpleVar2} onChange={e => setSimpleVar2(e.target.value)} /></FormGroup></>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
            <FormGroup style={{ flex: 1 }}><label>📸 Vitrine (Agrupador)</label><input type="file" onChange={e => handleMediaUpload(e, 'main')} />{uploading && <span>A enviar...</span>}</FormGroup>
            <FormGroup style={{ flex: 1 }}><label>🖼️ Modal (Agrupador)</label><input type="file" onChange={e => handleMediaUpload(e, 'modal')} /></FormGroup>
            <FormGroup style={{ flex: 1 }}>
               <button type="button" onClick={() => setShowColorPicker(true)} style={{padding:'10px', background:'var(--primary)', color:'white', borderRadius:'6px', border:'none', cursor:'pointer', width:'100%', height:'48px'}}>🎨 Cor do Modal Geral</button>
            </FormGroup>
          </div>

          <FormGroup><label>Descrição Geral</label><textarea value={description} onChange={e => setDescription(e.target.value)} /></FormGroup>

          {/* LÓGICA 1: VARIANTES PARA KIT NORMAL */}
          {hasManyVariants && !isVariantWithoutKit && (
            <VariantsSection>
              <h4>{editingVariantId ? '✏️ A editar Variante do Kit' : 'Variantes do Kit Completo'}</h4>
              
              <FormGroup><label>Nome do Kit/Coleção Completa</label><input placeholder="Ex: Kit Completo" value={kit1Name} onChange={e => setKit1Name(e.target.value)} /></FormGroup>
              
              <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1.5fr' }}>
                <input placeholder="Nome" value={vName} onChange={e => setVName(e.target.value)} />
                <input placeholder="Cód" value={vCod} onChange={e => setVCod(e.target.value)} />
                <input placeholder="Preço" type="number" value={vPrice} onChange={e => setVPrice(e.target.value)} />
                <button type="button" onClick={() => setShowVariantColorPicker(true)} style={{ background: vModalColor || '#f8f9fa', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer' }}>🎨 Cor</button>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                   <input type="file" onChange={e => handleMediaUpload(e, 'variant')} />
                   {uploading && <small style={{ color: 'orange' }}>⏳ A carregar...</small>}
                </div>
              </div>
              <textarea placeholder="Descrição da Variante" value={vDescription} onChange={e => setVDescription(e.target.value)} style={{ width: '100%', marginTop: '10px', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <AddVariantButton type="button" disabled={uploading} style={{ flex: 1, backgroundColor: uploading ? '#ccc' : (editingVariantId ? '#096dd9' : 'var(--success)') }} onClick={handleSaveVariant}>
                  {uploading ? 'Aguarde o upload...' : (editingVariantId ? 'Guardar Alterações da Variante' : 'Adicionar na Tabela')}
                </AddVariantButton>
                {editingVariantId && <button type="button" onClick={resetVariantForm} style={{ padding: '10px 20px', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>}
              </div>
              
              <VariantList style={{marginTop: '20px'}}>
                {variants.map(v => (
                  <li key={v.id}>
                    {v.imageUrl && <img src={v.imageUrl} alt=""/>}
                    <div style={{flex:1}}>
                       <strong>{v.name}</strong> - R$ {v.price} {v.modalColor && <span style={{display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: v.modalColor}}></span>}
                    </div>
                    <div className="actions">
                      <button type="button" style={{ color: '#096dd9' }} onClick={() => handleEditVariantClick(v)}>✏️</button>
                      <button type="button" style={{ color: 'red' }} onClick={() => setVariants(variants.filter(i => i.id !== v.id))}>❌</button>
                    </div>
                  </li>
                ))}
              </VariantList>
            </VariantsSection>
          )}

          {/* LÓGICA 2: VARIANTES SEM KIT */}
          {hasManyVariants && isVariantWithoutKit && (
            <VariantsSection>
               <h4>Variantes Independentes Adicionadas ({variants.length})</h4>
               <AddVariantButton type="button" onClick={() => { resetVariantForm(); setShowVariantModal(true); }}>
                  + Adicionar Variante
               </AddVariantButton>

               <VariantList style={{marginTop: '20px'}}>
                {variants.map(v => (
                  <li key={v.id}>
                    {v.imageUrl && <img src={v.imageUrl} alt=""/>}
                    <div style={{flex:1}}>
                       <strong>{v.name}</strong> <small>({v.brand} - {v.category})</small><br/>
                       R$ {v.price} {v.modalColor && <span style={{display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: v.modalColor}}></span>}
                    </div>
                    <div className="actions">
                      <button type="button" style={{ color: '#096dd9' }} onClick={() => handleEditVariantClick(v)}>✏️</button>
                      <button type="button" style={{ color: 'red' }} onClick={() => setVariants(variants.filter(i => i.id !== v.id))}>❌</button>
                    </div>
                  </li>
                ))}
              </VariantList>
            </VariantsSection>
          )}

          {editingCollection !== 'pre_registered' && (
             <FormGroup style={{marginTop: '1.5rem'}}>
               <label>Clonar para Secção na Home?</label>
               <select value={homeSectionTarget} onChange={e => setHomeSectionTarget(e.target.value)}>
                 <option value="">Não clonar</option><option value="highlight">🔥 Destaques</option><option value="bestseller">⭐ Mais Vendidos</option><option value="others">✨ Outros</option>
               </select>
             </FormGroup>
          )}

          <SaveButton type="submit" disabled={loading || uploading}>{loading ? 'A guardar...' : 'Guardar Produto'}</SaveButton>
        </FormContainer>
      )}

      {/* MODAL DE CRIAÇÃO DE VARIANTE INDEPENDENTE */}
      {showVariantModal && (
         <VariantModalOverlay onClick={() => setShowVariantModal(false)}>
            <VariantModalContent onClick={e => e.stopPropagation()}>
               <CloseModalBtn type="button" onClick={() => setShowVariantModal(false)}>&times;</CloseModalBtn>
               <h3>{editingVariantId ? 'Editar Variante' : 'Criar Nova Variante'}</h3>

               <VariantFullForm>
                  <VariantFormGrid>
                     <FormGroup><label>Nome da Variante</label><input value={vName} onChange={e=>setVName(e.target.value)} /></FormGroup>
                     <FormGroup><label>Código (Cod)</label><input value={vCod} onChange={e=>setVCod(e.target.value)} /></FormGroup>
                  </VariantFormGrid>

                  <VariantFormGrid>
                     <FormGroup><label>Marca</label><select value={vBrand} onChange={e=>setVBrand(e.target.value)}>{['Geral', 'Panta NEOskin', 'Charmelle', 'Facinatus', 'Natucharm', 'Via Charm'].map(b=><option key={b}>{b}</option>)}</select></FormGroup>
                     <FormGroup><label>Categoria</label><select value={vCategory} onChange={e=>setVCategory(e.target.value)}>{['Geral', 'Cabelo', 'Rosto', 'Corpo', 'Perfume', 'Kit'].map(c=><option key={c}>{c}</option>)}</select></FormGroup>
                  </VariantFormGrid>

                  <VariantFormGrid>
                     <FormGroup><label>Preço</label><input type="number" step="0.01" value={vPrice} onChange={e=>setVPrice(e.target.value)} /></FormGroup>
                     <FormGroup>
                        <label>Cor do Modal da Variante</label>
                        <button 
                           type="button" 
                           onClick={() => setShowVariantColorPicker(true)} 
                           style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                              background: vModalColor || '#f8f9fa', color: '#333', 
                              border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer',
                              fontWeight: '500', fontSize: '1rem', height: '48px', width: '100%'
                           }}
                           title="Escolher cor do modal desta variante"
                        >
                           🎨 {vModalColor ? 'Cor Escolhida' : 'Escolher Cor'}
                        </button>
                     </FormGroup>
                  </VariantFormGrid>

                  <FormGroup>
                     <label>📸 Imagem da Variante</label>
                     <input type="file" onChange={e => handleMediaUpload(e, 'variant')} />
                     {uploading && <span style={{color:'orange', fontWeight:'bold', display:'block', marginTop:'5px'}}>⏳ A enviar imagem...</span>}
                     {vImageUrl && <img src={vImageUrl} style={{height: '80px', marginTop: '10px', borderRadius: '8px', objectFit:'cover'}}/>}
                  </FormGroup>

                  <FormGroup><label>Descrição Completa da Variante</label><textarea value={vDescription} onChange={e=>setVDescription(e.target.value)} style={{minHeight: '100px'}} /></FormGroup>

                  <SaveButton type="button" disabled={uploading} onClick={handleSaveVariant} style={{marginTop: '0'}}>
                     {uploading ? 'Aguarde o upload...' : (editingVariantId ? 'Salvar Alterações' : 'Add variante')}
                  </SaveButton>
               </VariantFullForm>
            </VariantModalContent>
         </VariantModalOverlay>
      )}

      {/* MODAIS DE COR */}
      {showColorPicker && (
         <ColorModalOverlay onClick={() => setShowColorPicker(false)}>
            <ColorModalContent onClick={e=>e.stopPropagation()}>
               <ColorModalLeft $bgColor={modalColor}>
                  {modalImageUrl ? <img src={modalImageUrl} alt="preview" /> : <div style={{color:'#666'}}>Faça upload da imagem do modal primeiro</div>}
               </ColorModalLeft>
               <ColorModalRight>
                  <h3>Escolher Cor de Fundo</h3>
                  <input type="color" value={modalColor || '#f8e2f6'} onChange={e => setModalColor(e.target.value)} />
                  <input type="text" placeholder="#HEX" value={modalColor} onChange={e => setModalColor(e.target.value)} />
                  <p style={{fontSize:'0.85rem', color:'#666'}}>A transparência é aplicada automaticamente.</p>
                  <button type="button" onClick={() => setShowColorPicker(false)}>Confirmar Cor</button>
               </ColorModalRight>
            </ColorModalContent>
         </ColorModalOverlay>
      )}

      {showVariantColorPicker && (
         <ColorModalOverlay onClick={() => setShowVariantColorPicker(false)}>
            <ColorModalContent onClick={e=>e.stopPropagation()}>
               <ColorModalLeft $bgColor={vModalColor || '#f8e2f6'}>
                  {vImageUrl ? <img src={vImageUrl} alt="preview da variante" /> : (modalImageUrl ? <img src={modalImageUrl} alt="preview geral" /> : <div style={{color:'#666'}}>Faça upload da imagem da variante primeiro</div>)}
               </ColorModalLeft>
               <ColorModalRight>
                  <h3>Cor do Modal da Variante</h3>
                  <input type="color" value={vModalColor || '#f8e2f6'} onChange={e => setVModalColor(e.target.value)} />
                  <input type="text" placeholder="#HEX" value={vModalColor} onChange={e => setVModalColor(e.target.value)} />
                  <p style={{fontSize:'0.85rem', color:'#666'}}>A transparência é aplicada automaticamente.</p>
                  <button type="button" onClick={() => setShowVariantColorPicker(false)}>Confirmar Cor</button>
               </ColorModalRight>
            </ColorModalContent>
         </ColorModalOverlay>
      )}

      {/* --- ABA CATÁLOGO COM EXCLUSÃO MÚLTIPLA --- */}
      {activeTab === 'manage' && (
        <ProductList>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <SubFilterContainer>
              {['Todas', 'Panta NEOskin', 'Charmelle', 'Natucharm', 'Via Charm'].map(b => (
                <SubFilterButton key={b} active={catalogBrandFilter === b} onClick={() => setCatalogBrandFilter(b)}>{b}</SubFilterButton>
              ))}
              <SearchInputBar placeholder="🔍 Procurar por nome ou código..." value={searchCatalog} onChange={e => setSearchCatalog(e.target.value)} />
              
              {/* BOTÃO DE EXCLUIR SELECIONADOS */}
              {selectedItems.length > 0 && (
                <ActionButton onClick={() => handleBulkDelete('products')} style={{ padding: '0.6rem 1rem', fontWeight: 'bold' }}>
                  🗑️ Apagar Selecionados ({selectedItems.length})
                </ActionButton>
              )}
            </SubFilterContainer>
          </div>
          <Table>
            <thead><tr>
              <th style={{ width: '40px', textAlign: 'center' }}>
                 <input type="checkbox" style={{ transform: 'scale(1.3)', cursor: 'pointer' }}
                        checked={filteredProducts.length > 0 && selectedItems.length === filteredProducts.length} 
                        onChange={e => handleSelectAll(e, filteredProducts)} />
              </th>
              <th>Foto</th><th>Nome / Cód</th><th>Ações</th>
            </tr></thead>
            <tbody>
              {filteredProducts.map(p => (
                <tr key={p.id}>
                  <td style={{ textAlign: 'center' }}>
                     <input type="checkbox" style={{ transform: 'scale(1.3)', cursor: 'pointer' }}
                            checked={selectedItems.includes(p.id)} 
                            onChange={() => handleSelectItem(p.id)} />
                  </td>
                  <td><img src={p.imageUrl} alt="" /></td>
                  <td>{p.name}<br /><small>{p.cod}</small></td>
                  <td>
                    <EditButton onClick={() => handleEdit(p)}>Editar</EditButton>
                    <ActionButton onClick={() => handleDelete(p.id, 'products')}>Excluir</ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ProductList>
      )}

      {/* --- ABA HOME COM EXCLUSÃO MÚLTIPLA --- */}
      {activeTab === 'manage_home' && (
        <ProductList>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
             <SubFilterContainer>
               <SubFilterButton active={homeFilter === 'Todas'} onClick={() => setHomeFilter('Todas')}>Todas</SubFilterButton>
               <SubFilterButton active={homeFilter === 'highlight'} onClick={() => setHomeFilter('highlight')}>🔥 Destaques</SubFilterButton>
               <SubFilterButton active={homeFilter === 'bestseller'} onClick={() => setHomeFilter('bestseller')}>⭐ Mais Vendidos</SubFilterButton>
               <SearchInputBar placeholder="🔍 Procurar por nome ou cod..." value={searchHome} onChange={e => setSearchHome(e.target.value)} />
               
               {/* BOTÃO DE EXCLUIR SELECIONADOS */}
               {selectedItems.length > 0 && (
                <ActionButton onClick={() => handleBulkDelete('home_products')} style={{ padding: '0.6rem 1rem', fontWeight: 'bold' }}>
                  🗑️ Apagar Selecionados ({selectedItems.length})
                </ActionButton>
               )}
             </SubFilterContainer>
          </div>
          <Table>
            <thead><tr>
              <th style={{ width: '40px', textAlign: 'center' }}>
                 <input type="checkbox" style={{ transform: 'scale(1.3)', cursor: 'pointer' }}
                        checked={filteredHomeProducts.length > 0 && selectedItems.length === filteredHomeProducts.length} 
                        onChange={e => handleSelectAll(e, filteredHomeProducts)} />
              </th>
              <th>Mídia</th><th>Nome</th><th>Tipo / Secção</th><th>Ações</th>
            </tr></thead>
            <tbody>
              {filteredHomeProducts.map(p => (
                <tr key={p.id}>
                  <td style={{ textAlign: 'center' }}>
                     <input type="checkbox" style={{ transform: 'scale(1.3)', cursor: 'pointer' }}
                            checked={selectedItems.includes(p.id)} 
                            onChange={() => handleSelectItem(p.id)} />
                  </td>
                  <td>{p.mediaType === 'video' ? '🎥' : <img src={p.imageUrl} alt="" />}</td>
                  <td>{p.name} {p.isExternalLink && <small style={{color:'green'}}>(Banner)</small>}</td>
                  <td>{p.homeSection === 'highlight' ? '🔥 Destaques' : '⭐ Mais Vendidos'}</td>
                  <td>
                    <EditButton onClick={() => handleEdit(p, 'home_products')}>Editar</EditButton>
                    <ActionButton onClick={() => handleDelete(p.id, 'home_products')}>Excluir</ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ProductList>
      )}

      {/* --- ABA SEED (PRÉ-CADASTRADOS) COM EXCLUSÃO MÚLTIPLA --- */}
      {activeTab === 'seed' && (
        <div style={{maxWidth: '1200px', margin: '0 auto', width: '100%'}}>
           <TabsContainer style={{ width: '100%', marginBottom: '1rem', background: 'transparent', boxShadow: 'none' }}>
              <TabButton active={seedMode === 'json'} onClick={() => { setSeedMode('json'); setSelectedItems([]); }}>📝 Cadastrar via JSON</TabButton>
              <TabButton active={seedMode === 'list'} onClick={() => { setSeedMode('list'); setSelectedItems([]); }}>📋 Pré-cadastrados ({preRegProducts.length})</TabButton>
           </TabsContainer>

           {seedMode === 'json' && (
              <FormContainer onSubmit={handlePreRegister}>
                 <h2>Cole o seu JSON aqui</h2>
                 <JSONInputContainer><textarea value={jsonInput} onChange={e => setJsonInput(e.target.value)} /></JSONInputContainer>
                 <SaveButton type="submit" disabled={loading}>{loading ? 'A processar...' : 'Fazer Pré-Registo'}</SaveButton>
              </FormContainer>
           )}

           {seedMode === 'list' && (
              <ProductList>
                 <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
                    {selectedItems.length > 0 && (
                      <ActionButton onClick={() => handleBulkDelete('pre_registered')} style={{ padding: '0.6rem 1rem', fontWeight: 'bold' }}>
                        🗑️ Apagar Selecionados ({selectedItems.length})
                      </ActionButton>
                    )}
                 </div>
                 <Table>
                    <thead><tr>
                       <th style={{ width: '40px', textAlign: 'center' }}>
                         <input type="checkbox" style={{ transform: 'scale(1.3)', cursor: 'pointer' }}
                                checked={preRegProducts.length > 0 && selectedItems.length === preRegProducts.length} 
                                onChange={e => handleSelectAll(e, preRegProducts)} />
                       </th>
                       <th>Nome</th><th>Marca / Cat</th><th>Preço</th><th>Ação</th>
                    </tr></thead>
                    <tbody>
                       {preRegProducts.map(p => (
                          <tr key={p.id}>
                             <td style={{ textAlign: 'center' }}>
                               <input type="checkbox" style={{ transform: 'scale(1.3)', cursor: 'pointer' }}
                                      checked={selectedItems.includes(p.id)} 
                                      onChange={() => handleSelectItem(p.id)} />
                             </td>
                             <td>{p.name}<br/><small>{p.cod}</small></td>
                             <td>{p.brand} / {p.category}</td>
                             <td>R$ {p.price}</td>
                             <td>
                               <EditButton onClick={() => handleEdit(p, 'pre_registered')}>Completar Registo</EditButton>
                               <ActionButton onClick={() => handleDelete(p.id, 'pre_registered')}>Excluir</ActionButton>
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </Table>
              </ProductList>
           )}
        </div>
      )}
    </DashboardContainer>
  );
}