import React, { useState, useEffect, useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, FlatList, Modal, RefreshControl
} from 'react-native';

const API_URL = 'http://SEU_IP:3000'; // Mude para o IP do seu PC

const Tab = createBottomTabNavigator();

// ==================== DASHBOARD ====================
function DashboardScreen() {
  const [stats, setStats] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const res = await fetch(`${API_URL}/api/dashboard`);
      const data = await res.json();
      setStats(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadData(); }, []);
  const onRefresh = useCallback(async () => { setRefreshing(true); await loadData(); setRefreshing(false); }, []);

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <Text style={styles.title}>Dashboard</Text>
      <View style={styles.grid}>
        <View style={styles.statCard}><Text style={styles.statLabel}>Produtos</Text><Text style={styles.statValue}>{stats.products||0}</Text></View>
        <View style={styles.statCard}><Text style={styles.statLabel}>Codigos Disp.</Text><Text style={styles.statValue}>{stats.codesAvailable||0}</Text><Text style={styles.statSub}>{stats.codesSold||0} vendidos</Text></View>
        <View style={styles.statCard}><Text style={styles.statLabel}>Pedidos</Text><Text style={styles.statValue}>{stats.orders||0}</Text></View>
        <View style={styles.statCard}><Text style={styles.statLabel}>Receita</Text><Text style={styles.statValue}>R${(stats.revenue||0).toFixed(2)}</Text></View>
      </View>
      <Text style={styles.sectionTitle}>Ultimos Pedidos</Text>
      {(stats.recentOrders||[]).map((o, i) => (
        <View key={i} style={styles.listItem}>
          <Text style={styles.listTitle}>{o.product_name||'N/A'}</Text>
          <Text style={styles.listInfo}>{o.order_number} | {o.customer_name||'N/A'} | R${o.total_price.toFixed(2)}</Text>
          <View style={styles.badge}><Text style={styles.badgeText}>{o.status}</Text></View>
        </View>
      ))}
      <StatusBar style="light" />
    </ScrollView>
  );
}

// ==================== PRODUTOS ====================
function ProductsScreen() {
  const [products, setProducts] = useState([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name:'', description:'', price:'', category:'iptv', delivery_type:'automatic' });

  const loadProducts = async () => {
    const res = await fetch(`${API_URL}/api/products`);
    setProducts(await res.json());
  };

  useEffect(() => { loadProducts(); }, []);

  const openNew = () => { setEditId(null); setForm({ name:'', description:'', price:'', category:'iptv', delivery_type:'automatic' }); setModal(true); };
  const openEdit = (p) => { setEditId(p.id); setForm({ name:p.name, description:p.description||'', price:String(p.price), category:p.category, delivery_type:p.delivery_type }); setModal(true); };

  const save = async () => {
    if (!form.name || !form.price) { Alert.alert('Erro', 'Preencha nome e preco'); return; }
    const body = { ...form, price: parseFloat(form.price), active: 1 };
    if (editId) await fetch(`${API_URL}/api/products/${editId}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
    else await fetch(`${API_URL}/api/products`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
    setModal(false); loadProducts();
  };

  const del = async (id) => {
    Alert.alert('Excluir', 'Tem certeza?', [{ text:'Cancelar' },{ text:'Excluir', onPress: async () => { await fetch(`${API_URL}/api/products/${id}`, {method:'DELETE'}); loadProducts(); }}]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Produtos</Text><TouchableOpacity style={styles.btnPrimary} onPress={openNew}><Text style={styles.btnText}>+ Novo</Text></TouchableOpacity></View>
      <FlatList data={products} keyExtractor={item=>String(item.id)} renderItem={({item}) => (
        <View style={styles.listItem}>
          <Text style={styles.listTitle}>{item.name}</Text>
          <Text style={styles.listInfo}>R${item.price.toFixed(2)} | {item.category} | Estoque: {item.stock} | Vendidos: {item.sold}</Text>
          <View style={styles.row}>
            <TouchableOpacity style={styles.btnWarning} onPress={()=>openEdit(item)}><Text style={styles.btnText}>Editar</Text></TouchableOpacity>
            <TouchableOpacity style={styles.btnDanger} onPress={()=>del(item.id)}><Text style={styles.btnText}>Excluir</Text></TouchableOpacity>
          </View>
        </View>
      )} />
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editId ? 'Editar' : 'Novo'} Produto</Text>
            <TextInput style={styles.input} placeholder="Nome" placeholderTextColor="#666" value={form.name} onChangeText={v=>setForm({...form,name:v})} />
            <TextInput style={styles.input} placeholder="Descricao" placeholderTextColor="#666" value={form.description} onChangeText={v=>setForm({...form,description:v})} />
            <TextInput style={styles.input} placeholder="Preco (R$)" placeholderTextColor="#666" keyboardType="decimal-pad" value={form.price} onChangeText={v=>setForm({...form,price:v})} />
            <Text style={styles.label}>Categoria</Text>
            <View style={styles.row}>
              {['iptv','curso','ebook','servico'].map(c => <TouchableOpacity key={c} style={[styles.chip, form.category===c && styles.chipActive]} onPress={()=>setForm({...form,category:c})}><Text style={styles.chipText}>{c}</Text></TouchableOpacity>)}
            </View>
            <Text style={styles.label}>Entrega</Text>
            <View style={styles.row}>
              <TouchableOpacity style={[styles.chip, form.delivery_type==='automatic' && styles.chipActive]} onPress={()=>setForm({...form,delivery_type:'automatic'})}><Text style={styles.chipText}>Automatica</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.chip, form.delivery_type==='manual' && styles.chipActive]} onPress={()=>setForm({...form,delivery_type:'manual'})}><Text style={styles.chipText}>Manual</Text></TouchableOpacity>
            </View>
            <View style={styles.row}><TouchableOpacity style={styles.btnSecondary} onPress={()=>setModal(false)}><Text style={styles.btnText}>Cancelar</Text></TouchableOpacity><TouchableOpacity style={styles.btnPrimary} onPress={save}><Text style={styles.btnText}>Salvar</Text></TouchableOpacity></View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ==================== CODIGOS ====================
function CodesScreen() {
  const [products, setProducts] = useState([]);
  const [codes, setCodes] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [modal, setModal] = useState(false);
  const [codeText, setCodeText] = useState('');
  const [codeProductId, setCodeProductId] = useState(null);

  const loadProducts = async () => { const r = await fetch(`${API_URL}/api/products`); setProducts(await r.json()); };
  const loadCodes = async () => {
    let url = `${API_URL}/api/codes`;
    if (selectedProduct !== 'all') url += `?product_id=${selectedProduct}`;
    const r = await fetch(url); setCodes(await r.json());
  };

  useEffect(() => { loadProducts(); }, []);
  useEffect(() => { loadCodes(); }, [selectedProduct]);

  const importCodes = async () => {
    if (!codeText.trim() || !codeProductId) { Alert.alert('Erro', 'Selecione produto e cole os codigos'); return; }
    const r = await fetch(`${API_URL}/api/codes/batch`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({product_id:codeProductId, text:codeText}) });
    const d = await r.json();
    Alert.alert('Sucesso', d.message);
    setCodeText(''); setModal(false); loadCodes();
  };

  const deleteCode = async (id) => {
    Alert.alert('Remover', 'Remover este codigo?', [{text:'Cancelar'},{text:'Remover', onPress:async()=>{await fetch(`${API_URL}/api/codes/${id}`,{method:'DELETE'});loadCodes();}}]);
  };

  const stats = { total: codes.length, available: codes.filter(c=>c.status==='available').length, sold: codes.filter(c=>c.status==='sold').length };

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Codigos</Text><TouchableOpacity style={styles.btnPrimary} onPress={()=>{setCodeProductId(products[0]?.id);setModal(true);}}><Text style={styles.btnText}>+ Adicionar</Text></TouchableOpacity></View>
      <ScrollView horizontal style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, selectedProduct==='all'&&styles.tabActive]} onPress={()=>setSelectedProduct('all')}><Text style={styles.tabText}>Todos</Text></TouchableOpacity>
        {products.map(p=><TouchableOpacity key={p.id} style={[styles.tab, selectedProduct===p.id&&styles.tabActive]} onPress={()=>setSelectedProduct(p.id)}><Text style={styles.tabText}>{p.name}</Text></TouchableOpacity>)}
      </ScrollView>
      <View style={styles.statsRow}>
        <View style={styles.miniStat}><Text style={styles.miniStatNum}>{stats.total}</Text><Text style={styles.miniStatLbl}>Total</Text></View>
        <View style={styles.miniStat}><Text style={[styles.miniStatNum,{color:'#4CAF50'}]}>{stats.available}</Text><Text style={styles.miniStatLbl}>Disp.</Text></View>
        <View style={styles.miniStat}><Text style={[styles.miniStatNum,{color:'#e94560'}]}>{stats.sold}</Text><Text style={styles.miniStatLbl}>Vendido</Text></View>
      </View>
      <FlatList data={codes} keyExtractor={item=>String(item.id)} renderItem={({item}) => (
        <View style={styles.codeItem}>
          <View><Text style={[styles.codeStatus, item.status==='available'?{color:'#4CAF50'}:{color:'#e94560'}]}>{item.status==='available'?'DISP':'VENDIDO'}</Text><Text style={styles.codeText}>{item.code}</Text></View>
          {item.status==='available' && <TouchableOpacity onPress={()=>deleteCode(item.id)}><Ionicons name="trash" size={20} color="#f44336" /></TouchableOpacity>}
        </View>
      )} />
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Adicionar Codigos</Text>
            <Text style={styles.label}>Produto</Text>
            <ScrollView horizontal style={styles.tabs}>
              {products.map(p=><TouchableOpacity key={p.id} style={[styles.tab, codeProductId===p.id&&styles.tabActive]} onPress={()=>setCodeProductId(p.id)}><Text style={styles.tabText}>{p.name}</Text></TouchableOpacity>)}
            </ScrollView>
            <TextInput style={[styles.input,{height:150,textAlignVertical:'top'}]} multiline placeholder="Cole os codigos aqui (1 por linha)" placeholderTextColor="#666" value={codeText} onChangeText={setCodeText} />
            <View style={styles.row}><TouchableOpacity style={styles.btnSecondary} onPress={()=>setModal(false)}><Text style={styles.btnText}>Cancelar</Text></TouchableOpacity><TouchableOpacity style={styles.btnPrimary} onPress={importCodes}><Text style={styles.btnText}>Importar</Text></TouchableOpacity></View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ==================== PEDIDOS ====================
function OrdersScreen() {
  const [orders, setOrders] = useState([]);

  const loadOrders = async () => { const r = await fetch(`${API_URL}/api/orders`); setOrders(await r.json()); };
  useEffect(() => { loadOrders(); }, []);

  const updateStatus = async (id, status) => {
    await fetch(`${API_URL}/api/orders/${id}/status`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({status}) });
    loadOrders();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pedidos</Text>
      <FlatList data={orders} keyExtractor={item=>String(item.id)} renderItem={({item}) => (
        <View style={styles.listItem}>
          <Text style={styles.listTitle}>{item.product_name||'N/A'} - {item.order_number}</Text>
          <Text style={styles.listInfo}>{item.customer_name||'N/A'} | {item.customer_phone||'N/A'} | R${item.total_price.toFixed(2)}</Text>
          <Text style={styles.listInfo}>Pagamento: {item.payment_method||'N/A'} | Status: {item.status}</Text>
          {item.delivery_code && <Text style={styles.listInfo}>Codigo: {item.delivery_code}</Text>}
          <View style={styles.row}>
            {(item.status==='waiting_payment'||item.status==='payment_sent') && <TouchableOpacity style={styles.btnSuccess} onPress={()=>updateStatus(item.id,'payment_confirmed')}><Text style={styles.btnText}>Confirmar Pgto</Text></TouchableOpacity>}
            {item.status==='payment_confirmed' && <TouchableOpacity style={styles.btnPrimary} onPress={()=>updateStatus(item.id,'completed')}><Text style={styles.btnText}>Entregue</Text></TouchableOpacity>}
            {item.status!=='cancelled'&&item.status!=='completed' && <TouchableOpacity style={styles.btnDanger} onPress={()=>updateStatus(item.id,'cancelled')}><Text style={styles.btnText}>Cancelar</Text></TouchableOpacity>}
          </View>
        </View>
      )} />
    </View>
  );
}

// ==================== CONFIG ====================
function SettingsScreen() {
  const [settings, setSettings] = useState([]);
  const [form, setForm] = useState({});

  const loadSettings = async () => {
    const r = await fetch(`${API_URL}/api/settings`);
    const data = await r.json();
    setSettings(data);
    const f = {}; data.forEach(s => f[s.setting_key] = s.setting_value);
    setForm(f);
  };

  useEffect(() => { loadSettings(); }, []);

  const save = async () => {
    await fetch(`${API_URL}/api/settings`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(form) });
    Alert.alert('Sucesso', 'Configuracoes salvas!');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Configuracoes</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Mensagem de Boas-vindas</Text>
        <TextInput style={[styles.input,{height:80,textAlignVertical:'top'}]} multiline value={form.welcome_message||''} onChangeText={v=>setForm({...form,welcome_message:v})} />
        <Text style={styles.label}>Chave PIX</Text>
        <TextInput style={styles.input} value={form.pix_key||''} onChangeText={v=>setForm({...form,pix_key:v})} />
        <Text style={styles.label}>URL QR Code PIX</Text>
        <TextInput style={styles.input} value={form.pix_qr||''} onChangeText={v=>setForm({...form,pix_qr:v})} />
        <Text style={styles.label}>Telefone Admin (notif.)</Text>
        <TextInput style={styles.input} placeholder="5511999999999" placeholderTextColor="#666" value={form.admin_phone||''} onChangeText={v=>setForm({...form,admin_phone:v})} />
      </View>
      <TouchableOpacity style={styles.btnPrimary} onPress={save}><Text style={[styles.btnText,{textAlign:'center'}]}>Salvar Configuracoes</Text></TouchableOpacity>
      <View style={[styles.card,{marginTop:20}]}>
        <Text style={styles.label}>Servidor</Text>
        <Text style={styles.listInfo}>URL: {API_URL}</Text>
        <Text style={styles.listInfo}>O WhatsApp deve estar conectado no backend (terminal do PC).</Text>
      </View>
    </ScrollView>
  );
}

// ==================== APP ====================
export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={({route})=>({headerShown:false, tabBarStyle:{backgroundColor:'#1a1a3e',borderTopColor:'#e94560'}, tabBarActiveTintColor:'#e94560', tabBarInactiveTintColor:'#888', tabBarIcon:({color,size})=>{
        const icons={Dashboard:'📊',Produtos:'📦',Codigos:'🔑',Pedidos:'🛒',Config:'⚙️'};
        return <Ionicons name={icons[route.name]==='📊'?'stats-chart':icons[route.name]==='📦'?'cube':icons[route.name]==='🔑'?'key':icons[route.name]==='🛒'?'cart':'settings'} size={size} color={color}/>;
      }})}>
        <Tab.Screen name="Dashboard"><DashboardScreen/></Tab.Screen>
        <Tab.Screen name="Produtos"><ProductsScreen/></Tab.Screen>
        <Tab.Screen name="Codigos"><CodesScreen/></Tab.Screen>
        <Tab.Screen name="Pedidos"><OrdersScreen/></Tab.Screen>
        <Tab.Screen name="Config"><SettingsScreen/></Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#0f0f23', padding:15 },
  title: { fontSize:22, fontWeight:'bold', color:'#e94560', marginBottom:15 },
  header: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:15 },
  grid: { flexDirection:'row', flexWrap:'wrap', gap:10, marginBottom:20 },
  statCard: { backgroundColor:'#1a1a3e', padding:15, borderRadius:12, width:'48%', marginBottom:10 },
  statLabel: { color:'#888', fontSize:12 },
  statValue: { color:'#e94560', fontSize:24, fontWeight:'bold', marginTop:5 },
  statSub: { color:'#4CAF50', fontSize:11, marginTop:3 },
  sectionTitle: { color:'#e94560', fontSize:16, fontWeight:'bold', marginBottom:10 },
  listItem: { backgroundColor:'#1a1a3e', padding:14, borderRadius:10, marginBottom:10, borderLeftWidth:4, borderLeftColor:'#e94560' },
  listTitle: { fontWeight:'bold', color:'#fff', marginBottom:4 },
  listInfo: { color:'#aaa', fontSize:12 },
  badge: { backgroundColor:'#e94560', paddingHorizontal:8, paddingVertical:3, borderRadius:10, alignSelf:'flex-start', marginTop:6 },
  badgeText: { color:'#fff', fontSize:11, fontWeight:'bold' },
  row: { flexDirection:'row', gap:8, marginTop:8, flexWrap:'wrap' },
  btnPrimary: { backgroundColor:'#e94560', paddingHorizontal:16, paddingVertical:10, borderRadius:8 },
  btnSecondary: { backgroundColor:'#333', paddingHorizontal:16, paddingVertical:10, borderRadius:8 },
  btnSuccess: { backgroundColor:'#4CAF50', paddingHorizontal:12, paddingVertical:8, borderRadius:8 },
  btnWarning: { backgroundColor:'#ff9800', paddingHorizontal:12, paddingVertical:8, borderRadius:8 },
  btnDanger: { backgroundColor:'#f44336', paddingHorizontal:12, paddingVertical:8, borderRadius:8 },
  btnText: { color:'#fff', fontWeight:'bold', fontSize:13 },
  input: { backgroundColor:'#0f0f23', borderWidth:1, borderColor:'#333', borderRadius:8, padding:12, color:'#fff', fontSize:15, marginBottom:10 },
  label: { color:'#aaa', fontSize:13, marginBottom:6 },
  tabs: { flexDirection:'row', marginBottom:12 },
  tab: { backgroundColor:'#0f0f23', paddingHorizontal:14, paddingVertical:8, borderRadius:8, marginRight:8 },
  tabActive: { backgroundColor:'#e94560' },
  tabText: { color:'#fff', fontSize:12 },
  statsRow: { flexDirection:'row', gap:8, marginBottom:12 },
  miniStat: { flex:1, backgroundColor:'#0f0f23', padding:10, borderRadius:8, alignItems:'center' },
  miniStatNum: { fontSize:18, fontWeight:'bold', color:'#e94560' },
  miniStatLbl: { fontSize:10, color:'#888' },
  codeItem: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', backgroundColor:'#0f0f23', padding:10, borderRadius:8, marginBottom:6 },
  codeStatus: { fontSize:10, fontWeight:'bold' },
  codeText: { fontFamily:'monospace', fontSize:14, color:'#fff' },
  chip: { backgroundColor:'#0f0f23', paddingHorizontal:12, paddingVertical:6, borderRadius:20, marginRight:8 },
  chipActive: { backgroundColor:'#e94560' },
  chipText: { color:'#fff', fontSize:12 },
  card: { backgroundColor:'#1a1a3e', padding:18, borderRadius:12, marginBottom:15 },
  modalOverlay: { flex:1, backgroundColor:'rgba(0,0,0,0.85)', justifyContent:'center', padding:20 },
  modalContent: { backgroundColor:'#1a1a3e', borderRadius:12, padding:20 },
  modalTitle: { color:'#e94560', fontSize:18, fontWeight:'bold', marginBottom:15 },
});
