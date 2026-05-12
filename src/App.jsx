import { useState, useEffect, useRef, useCallback } from "react";

// ─── INITIAL DATA ────────────────────────────────────────────────────────────
const CATEGORIES = ["Electrónica","Herramientas","Deportes","Vehículos","Hogar","Moda","Música","Fotografía","Jardín","Libros","Otros"];
const POINT_PACKAGES = [
  { id: 1, points: 100, price: 0.99, label: "Starter", color: "#6366f1" },
  { id: 2, points: 500, price: 3.99, label: "Popular", color: "#8b5cf6", featured: true },
  { id: 3, points: 1000, price: 6.99, label: "Pro", color: "#a855f7" },
  { id: 4, points: 5000, price: 29.99, label: "Elite", color: "#ec4899" },
];

const SEED_USERS = [
  { id: "u1", username: "admin", email: "admin@rentify.com", password: "admin123", points: 9999, avatar: null, isAdmin: true, bio: "Administrador de RENTIFY" },
  { id: "u2", username: "carlos_m", email: "carlos@demo.com", password: "demo123", points: 850, avatar: null, isAdmin: false, bio: "Me encanta compartir mis herramientas" },
  { id: "u3", username: "sofia_r", email: "sofia@demo.com", password: "demo123", points: 420, avatar: null, isAdmin: false, bio: "Fotógrafa aficionada" },
];

const SEED_PRODUCTS = [
  { id: "p1", ownerId: "u2", title: "Taladro Bosch Professional", description: "Taladro percutor Bosch de alta potencia, ideal para obra. Incluye set de brocas.", category: "Herramientas", pricePerDay: 25, images: [], available: true, createdAt: Date.now() - 86400000 * 5 },
  { id: "p2", ownerId: "u3", title: "Canon EOS R6 + Objetivos", description: "Cámara mirrorless de alta gama con objetivo 24-70mm f/2.8 y 85mm f/1.4.", category: "Fotografía", pricePerDay: 80, images: [], available: true, createdAt: Date.now() - 86400000 * 3 },
  { id: "p3", ownerId: "u2", title: "Bicicleta de Montaña Trek", description: "MTB Trek full-suspension. Talla M. Perfecta para rutas de montaña.", category: "Deportes", pricePerDay: 35, images: [], available: true, createdAt: Date.now() - 86400000 * 2 },
  { id: "p4", ownerId: "u3", title: "DJI Mini 4 Pro Drone", description: "Drone con cámara 4K, evitación de obstáculos. Incluye 3 baterías.", category: "Electrónica", pricePerDay: 60, images: [], available: true, createdAt: Date.now() - 86400000 },
  { id: "p5", ownerId: "u2", title: "Proyector 4K Epson", description: "Proyector laser 4K para cine en casa. 3000 lúmenes, HDMI y Bluetooth.", category: "Electrónica", pricePerDay: 45, images: [], available: false, createdAt: Date.now() - 86400000 * 7 },
  { id: "p6", ownerId: "u3", title: "Guitarra Gibson Les Paul", description: "Gibson Les Paul Standard del 2019. Sonido excepcional, buen estado.", category: "Música", pricePerDay: 30, images: [], available: true, createdAt: Date.now() - 43200000 },
];

const SEED_RENTALS = [
  { id: "r1", productId: "p1", renterId: "u3", ownerId: "u2", days: 3, totalPoints: 75, status: "completed", createdAt: Date.now() - 86400000 * 4 },
  { id: "r2", productId: "p4", renterId: "u2", ownerId: "u3", days: 2, totalPoints: 120, status: "active", createdAt: Date.now() - 86400000 },
];

const SEED_MESSAGES = [
  { id: "m1", conversationId: "conv_u2_u3_p1", senderId: "u3", receiverId: "u2", productId: "p1", text: "Hola! ¿El taladro incluye brocas para hormigón?", createdAt: Date.now() - 86400000 * 4 },
  { id: "m2", conversationId: "conv_u2_u3_p1", senderId: "u2", receiverId: "u3", productId: "p1", text: "¡Sí! Incluye set completo para madera, metal y hormigón.", createdAt: Date.now() - 86400000 * 4 + 3600000 },
  { id: "m3", conversationId: "conv_u2_u3_p1", senderId: "u3", receiverId: "u2", productId: "p1", text: "Perfecto, lo reservo para el fin de semana entonces.", createdAt: Date.now() - 86400000 * 4 + 7200000 },
];

const TRANSACTIONS_SEED = [
  { id: "t1", userId: "u2", type: "purchase", points: 500, amount: 3.99, createdAt: Date.now() - 86400000 * 6 },
  { id: "t2", userId: "u3", type: "purchase", points: 100, amount: 0.99, createdAt: Date.now() - 86400000 * 5 },
  { id: "t3", userId: "u3", type: "earned", points: 75, rentalId: "r1", createdAt: Date.now() - 86400000 * 3 },
  { id: "t4", userId: "u2", type: "spent", points: 75, rentalId: "r1", createdAt: Date.now() - 86400000 * 3 },
];

// ─── EMOJI CATEGORY MAP ───────────────────────────────────────────────────────
const CAT_EMOJI = { Electrónica:"📱", Herramientas:"🔧", Deportes:"⚽", Vehículos:"🚗", Hogar:"🏠", Moda:"👗", Música:"🎸", Fotografía:"📷", Jardín:"🌱", Libros:"📚" };

// ─── UTILS ────────────────────────────────────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2,10); }
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "ahora";
  if (s < 3600) return Math.floor(s/60) + "m";
  if (s < 86400) return Math.floor(s/3600) + "h";
  return Math.floor(s/86400) + "d";
}
function formatDate(ts) { return new Date(ts).toLocaleDateString("es-ES", {day:"2-digit",month:"short",year:"numeric"}); }

// ─── AVATAR COMPONENT ─────────────────────────────────────────────────────────
function Avatar({ user, size = 36 }) {
  const colors = ["#6366f1","#8b5cf6","#ec4899","#06b6d4","#10b981","#f59e0b"];
  const color = colors[(user?.username?.charCodeAt(0) || 0) % colors.length];
  const initials = (user?.username || "?").slice(0,2).toUpperCase();
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: user?.avatar ? "transparent" : color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 700, color: "#fff", flexShrink: 0, overflow: "hidden", fontFamily: "'Space Grotesk', sans-serif" }}>
      {user?.avatar ? <img src={user.avatar} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} /> : initials}
    </div>
  );
}

// ─── PRODUCT CARD PLACEHOLDER ─────────────────────────────────────────────────
function ProductImage({ product, height = 180 }) {
  const patterns = {
    Electrónica: ["#1e1b4b","#312e81","📱"],
    Herramientas: ["#1c1917","#292524","🔧"],
    Deportes: ["#052e16","#14532d","⚽"],
    Vehículos: ["#0c0a09","#1c1917","🚗"],
    Hogar: ["#0f172a","#1e293b","🏠"],
    Moda: ["#4a044e","#701a75","👗"],
    Música: ["#1e1b4b","#2e1065","🎸"],
    Fotografía: ["#111827","#1f2937","📷"],
    Jardín: ["#052e16","#14532d","🌱"],
    Libros: ["#1e1b4b","#1e3a5f","📚"],
  };
  const [bg1, bg2, emoji] = patterns[product.category] || ["#1e1b4b","#312e81","📦"];
  return (
    <div style={{ height, background: `linear-gradient(135deg, ${bg1}, ${bg2})`, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, borderRadius:"12px 12px 0 0", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", inset:0, backgroundImage:`radial-gradient(circle at 30% 50%, ${bg2}88 0%, transparent 60%)` }} />
      <div style={{ fontSize: height * 0.3, zIndex:1 }}>{emoji}</div>
      <div style={{ fontSize:11, color:"rgba(255,255,255,0.5)", zIndex:1, fontFamily:"monospace", letterSpacing:"0.1em" }}>{product.category.toUpperCase()}</div>
      {!product.available && (
        <div style={{ position:"absolute", top:10, right:10, background:"rgba(239,68,68,0.9)", color:"#fff", fontSize:11, fontWeight:700, padding:"3px 8px", borderRadius:20 }}>NO DISPONIBLE</div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function Rentify() {
  // ─ State
  const [users, setUsers] = useState(SEED_USERS);
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [rentals, setRentals] = useState(SEED_RENTALS);
  const [messages, setMessages] = useState(SEED_MESSAGES);
  const [transactions, setTransactions] = useState(TRANSACTIONS_SEED);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState("home");
  const [modal, setModal] = useState(null); // auth | product | rent | store | chat | adminUser | newProduct
  const [toast, setToast] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedChat, setSelectedChat] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCat, setFilterCat] = useState("Todas");
  const [sortBy, setSortBy] = useState("newest");
  const [authTab, setAuthTab] = useState("login");

  // Login form
  const [loginForm, setLoginForm] = useState({ email:"", password:"" });
  const [registerForm, setRegisterForm] = useState({ username:"", email:"", password:"", confirmPassword:"" });
  const [formError, setFormError] = useState("");
  const [rentDays, setRentDays] = useState(1);
  const [newProductForm, setNewProductForm] = useState({ title:"", description:"", category:"Electrónica", pricePerDay:10, available:true });
  const [chatInput, setChatInput] = useState("");
  const [purchaseStep, setPurchaseStep] = useState(null); // null | pkg | confirm | success
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [cardForm, setCardForm] = useState({ number:"", name:"", expiry:"", cvv:"" });
  const chatRef = useRef(null);

  const showToast = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const login = () => {
    setFormError("");
    const user = users.find(u => u.email === loginForm.email && u.password === loginForm.password);
    if (!user) { setFormError("Email o contraseña incorrectos"); return; }
    setCurrentUser(user);
    setModal(null);
    showToast(`¡Bienvenido de vuelta, ${user.username}!`);
  };

  const register = () => {
    setFormError("");
    if (!registerForm.username || !registerForm.email || !registerForm.password) { setFormError("Rellena todos los campos"); return; }
    if (registerForm.password !== registerForm.confirmPassword) { setFormError("Las contraseñas no coinciden"); return; }
    if (users.find(u => u.email === registerForm.email)) { setFormError("Este email ya está registrado"); return; }
    const newUser = { id: "u"+uid(), username: registerForm.username, email: registerForm.email, password: registerForm.password, points: 50, avatar: null, isAdmin: false, bio: "" };
    setUsers(p => [...p, newUser]);
    setCurrentUser(newUser);
    setModal(null);
    showToast(`¡Cuenta creada! Tienes 50 puntos de bienvenida 🎉`);
  };

  const logout = () => { setCurrentUser(null); setPage("home"); showToast("Sesión cerrada"); };

  const confirmRent = () => {
    if (!currentUser || !selectedProduct) return;
    const total = selectedProduct.pricePerDay * rentDays;
    if (currentUser.points < total) { showToast("Puntos insuficientes. Ve a la Tienda.", "error"); setModal("store"); return; }
    const rental = { id:"r"+uid(), productId:selectedProduct.id, renterId:currentUser.id, ownerId:selectedProduct.ownerId, days:rentDays, totalPoints:total, status:"active", createdAt:Date.now() };
    setRentals(p => [...p, rental]);
    setTransactions(p => [...p, { id:"t"+uid(), userId:currentUser.id, type:"spent", points:total, rentalId:rental.id, createdAt:Date.now() }, { id:"t"+uid(), userId:selectedProduct.ownerId, type:"earned", points:total, rentalId:rental.id, createdAt:Date.now() }]);
    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) return { ...u, points: u.points - total };
      if (u.id === selectedProduct.ownerId) return { ...u, points: u.points + total };
      return u;
    }));
    setCurrentUser(p => ({ ...p, points: p.points - total }));
    setModal(null);
    showToast(`¡Alquiler confirmado! ${total} pts descontados`);
  };

  const publishProduct = () => {
    if (!newProductForm.title || !newProductForm.description) { showToast("Rellena título y descripción","error"); return; }
    const p = { id:"p"+uid(), ownerId:currentUser.id, ...newProductForm, pricePerDay:Number(newProductForm.pricePerDay), images:[], available:true, createdAt:Date.now() };
    setProducts(prev => [p, ...prev]);
    setModal(null);
    setNewProductForm({ title:"", description:"", category:"Electrónica", pricePerDay:10, available:true });
    showToast("¡Producto publicado con éxito!");
  };

  const buyPoints = () => {
    if (!selectedPkg) return;
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, points: u.points + selectedPkg.points } : u));
    setCurrentUser(p => ({ ...p, points: p.points + selectedPkg.points }));
    setTransactions(prev => [...prev, { id:"t"+uid(), userId:currentUser.id, type:"purchase", points:selectedPkg.points, amount:selectedPkg.price, createdAt:Date.now() }]);
    setPurchaseStep("success");
  };

  const sendMessage = () => {
    if (!chatInput.trim() || !selectedChat) return;
    const { product, otherUser } = selectedChat;
    const convId = [`conv`, currentUser.id < otherUser.id ? currentUser.id : otherUser.id, currentUser.id < otherUser.id ? otherUser.id : currentUser.id, product.id].join("_");
    const msg = { id:"m"+uid(), conversationId:convId, senderId:currentUser.id, receiverId:otherUser.id, productId:product.id, text:chatInput.trim(), createdAt:Date.now() };
    setMessages(p => [...p, msg]);
    setChatInput("");
    setTimeout(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, 100);
  };

  const openChat = (product, otherUser) => {
    setSelectedChat({ product, otherUser });
    setPage("chat");
  };

  // Derived
  const user = (id) => users.find(u => u.id === id);
  const getConvId = (p, ouid) => { const a = currentUser?.id < ouid ? currentUser?.id : ouid; const b = currentUser?.id < ouid ? ouid : currentUser?.id; return `conv_${a}_${b}_${p}`; };
  const myConversations = currentUser ? (() => {
    const convMap = {};
    messages.forEach(m => {
      if (m.senderId === currentUser.id || m.receiverId === currentUser.id) {
        if (!convMap[m.conversationId] || m.createdAt > convMap[m.conversationId].lastMsg.createdAt) {
          const otherUserId = m.senderId === currentUser.id ? m.receiverId : m.senderId;
          convMap[m.conversationId] = { convId: m.conversationId, lastMsg: m, product: products.find(pp => pp.id === m.productId), otherUser: user(otherUserId) };
        }
      }
    });
    return Object.values(convMap).sort((a,b) => b.lastMsg.createdAt - a.lastMsg.createdAt);
  })() : [];

  const filteredProducts = products.filter(p => {
    const q = searchQuery.toLowerCase();
    const matchQ = !q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    const matchC = filterCat === "Todas" || p.category === filterCat;
    return matchQ && matchC;
  }).sort((a,b) => sortBy === "newest" ? b.createdAt - a.createdAt : sortBy === "price_asc" ? a.pricePerDay - b.pricePerDay : b.pricePerDay - a.pricePerDay);

  const myProducts = currentUser ? products.filter(p => p.ownerId === currentUser.id) : [];
  const myRentalsAsTenant = currentUser ? rentals.filter(r => r.renterId === currentUser.id) : [];
  const myRentalsAsOwner = currentUser ? rentals.filter(r => r.ownerId === currentUser.id) : [];

  // Scroll chat
  useEffect(() => { if (chatRef.current && page === "chat") chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [page, messages]);

  // ─── RENDER ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:"100vh", fontFamily:"'DM Sans', 'Segoe UI', sans-serif", background:"#0a0a0f", color:"#e2e8f0", position:"relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #1a1a2e; }
        ::-webkit-scrollbar-thumb { background: #6366f1; border-radius: 2px; }
        button { cursor: pointer; border: none; font-family: inherit; transition: all 0.15s; }
        input, textarea, select { font-family: inherit; outline: none; }
        .nav-btn:hover { background: rgba(99,102,241,0.12) !important; color: #a5b4fc !important; }
        .nav-btn.active { background: rgba(99,102,241,0.2) !important; color: #818cf8 !important; }
        .card-hover:hover { transform: translateY(-3px); box-shadow: 0 20px 40px rgba(99,102,241,0.2) !important; }
        .btn-primary { background: linear-gradient(135deg,#6366f1,#8b5cf6); color:#fff; padding:10px 22px; border-radius:10px; font-weight:600; font-size:14px; }
        .btn-primary:hover { transform:translateY(-1px); box-shadow:0 8px 20px rgba(99,102,241,0.4); }
        .btn-secondary { background: rgba(255,255,255,0.06); color:#94a3b8; padding:10px 20px; border-radius:10px; font-weight:500; font-size:14px; border: 1px solid rgba(255,255,255,0.08); }
        .btn-secondary:hover { background: rgba(255,255,255,0.1); color:#e2e8f0; }
        .input-field { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius:10px; padding:10px 14px; color:#e2e8f0; font-size:14px; width:100%; transition:border-color 0.2s; }
        .input-field:focus { border-color:#6366f1; background: rgba(99,102,241,0.08); }
        .tab-btn { padding:8px 16px; border-radius:8px; font-size:13px; font-weight:500; transition:all 0.2s; }
        .tab-btn.active { background: rgba(99,102,241,0.2); color:#818cf8; }
        .tab-btn:not(.active) { color:#64748b; }
        .tab-btn:not(.active):hover { color:#94a3b8; }
        .anim-in { animation: fadeUp 0.3s ease forwards; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .store-card:hover { border-color: var(--pkg-color) !important; box-shadow: 0 0 30px rgba(99,102,241,0.25) !important; transform:translateY(-4px); }
        .msg-self { align-self:flex-end; background:linear-gradient(135deg,#6366f1,#8b5cf6); color:#fff; }
        .msg-other { align-self:flex-start; background:rgba(255,255,255,0.07); color:#e2e8f0; }
        .stat-card { background: rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07); border-radius:14px; padding:20px; }
        select option { background:#1a1a2e; color:#e2e8f0; }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position:"sticky", top:0, zIndex:100, background:"rgba(10,10,15,0.9)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,0.07)", padding:"0 24px", height:60, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:32 }}>
          {/* Logo */}
          <button onClick={() => setPage("home")} style={{ display:"flex", alignItems:"center", gap:10, background:"none", border:"none", cursor:"pointer" }}>
            <div style={{ width:34, height:34, borderRadius:9, background:"linear-gradient(135deg,#6366f1,#a855f7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🔄</div>
            <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:20, background:"linear-gradient(135deg,#818cf8,#c084fc)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>RENTIFY</span>
          </button>
          {/* Nav Links */}
          <div style={{ display:"flex", gap:4 }}>
            {[["home","🏠","Inicio"],["explore","🔍","Explorar"],["store","💎","Tienda"],currentUser&&["chat","💬","Chat"],currentUser?.isAdmin&&["admin","⚙️","Admin"]].filter(Boolean).map(([p,ic,lb]) => (
              <button key={p} className={`nav-btn${page===p?" active":""}`} onClick={() => setPage(p)} style={{ display:"flex", alignItems:"center", gap:6, padding:"6px 12px", borderRadius:8, background:"none", border:"none", color:"#64748b", fontSize:13, fontWeight:500 }}>
                <span>{ic}</span><span>{lb}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          {currentUser ? (
            <>
              <div style={{ display:"flex", alignItems:"center", gap:8, background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:20, padding:"4px 14px 4px 10px" }}>
                <span style={{ fontSize:16 }}>💎</span>
                <span style={{ fontSize:13, fontWeight:700, color:"#a5b4fc" }}>{currentUser.points.toLocaleString("es-ES")} pts</span>
              </div>
              <button onClick={() => setPage("profile")} style={{ display:"flex", alignItems:"center", gap:8, background:"none", border:"none", cursor:"pointer" }}>
                <Avatar user={currentUser} size={32} />
                <span style={{ fontSize:13, fontWeight:500, color:"#94a3b8" }}>{currentUser.username}</span>
              </button>
              <button className="btn-secondary" onClick={logout} style={{ padding:"6px 14px", fontSize:12 }}>Salir</button>
            </>
          ) : (
            <button className="btn-primary" onClick={() => { setAuthTab("login"); setModal("auth"); }} style={{ padding:"7px 18px", fontSize:13 }}>Iniciar sesión</button>
          )}
        </div>
      </nav>

      {/* ── TOAST ── */}
      {toast && (
        <div style={{ position:"fixed", bottom:24, right:24, zIndex:999, background: toast.type==="error" ? "rgba(239,68,68,0.95)" : "rgba(34,197,94,0.95)", color:"#fff", padding:"12px 20px", borderRadius:12, fontSize:14, fontWeight:500, backdropFilter:"blur(10px)", animation:"fadeUp 0.3s ease", boxShadow:"0 10px 30px rgba(0,0,0,0.4)", maxWidth:320 }}>
          {toast.type==="error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      {/* ── PAGES ── */}
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"24px 20px" }}>

        {/* HOME */}
        {page === "home" && <HomePage setPage={setPage} setModal={setModal} currentUser={currentUser} products={products} users={users} setSelectedProduct={setSelectedProduct} />}

        {/* EXPLORE */}
        {page === "explore" && (
          <div className="anim-in">
            <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:28, fontWeight:700, marginBottom:6 }}>Explorar productos</h1>
            <p style={{ color:"#64748b", marginBottom:24, fontSize:14 }}>{filteredProducts.length} productos disponibles</p>
            {/* Search bar */}
            <div style={{ display:"flex", gap:12, marginBottom:20, flexWrap:"wrap" }}>
              <input className="input-field" style={{ flex:1, minWidth:200 }} placeholder="🔍  Buscar productos..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
              <select className="input-field" style={{ width:160 }} value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
                <option>Todas</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <select className="input-field" style={{ width:160 }} value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                <option value="newest">Más recientes</option>
                <option value="price_asc">Precio ↑</option>
                <option value="price_desc">Precio ↓</option>
              </select>
              {currentUser && <button className="btn-primary" onClick={() => setModal("newProduct")}>+ Publicar</button>}
            </div>
            {/* Categories pills */}
            <div style={{ display:"flex", gap:8, marginBottom:24, flexWrap:"wrap" }}>
              {["Todas",...CATEGORIES].map(c => (
                <button key={c} onClick={() => setFilterCat(c)} style={{ padding:"6px 14px", borderRadius:20, fontSize:12, fontWeight:500, background: filterCat===c ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.04)", color: filterCat===c ? "#a5b4fc" : "#64748b", border: `1px solid ${filterCat===c ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.07)"}`, transition:"all 0.2s" }}>
                  {CAT_EMOJI[c] || "🌐"} {c}
                </button>
              ))}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:20 }}>
              {filteredProducts.map(p => <ProductCard key={p.id} product={p} owner={user(p.ownerId)} currentUser={currentUser} onRent={() => { setSelectedProduct(p); setRentDays(1); setModal("rent"); }} onChat={() => openChat(p, user(p.ownerId))} onAuth={() => setModal("auth")} />)}
            </div>
            {filteredProducts.length === 0 && <div style={{ textAlign:"center", padding:"60px 0", color:"#4b5563" }}>
              <div style={{ fontSize:48, marginBottom:12 }}>🔍</div>
              <p style={{ fontSize:16 }}>No se encontraron productos</p>
            </div>}
          </div>
        )}

        {/* STORE */}
        {page === "store" && (
          <div className="anim-in">
            <div style={{ textAlign:"center", marginBottom:40 }}>
              <div style={{ fontSize:48, marginBottom:12 }}>💎</div>
              <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:36, fontWeight:700, background:"linear-gradient(135deg,#818cf8,#c084fc)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Tienda de Puntos</h1>
              <p style={{ color:"#64748b", marginTop:8 }}>Compra puntos para alquilar productos en RENTIFY</p>
              {currentUser && <div style={{ marginTop:12, display:"inline-flex", gap:8, alignItems:"center", background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:20, padding:"6px 16px" }}>
                <span>💎</span><span style={{ fontWeight:700, color:"#a5b4fc" }}>Tu saldo: {currentUser.points.toLocaleString("es-ES")} puntos</span>
              </div>}
            </div>
            {purchaseStep === "success" ? (
              <div style={{ textAlign:"center", padding:"40px 20px" }}>
                <div style={{ fontSize:64, marginBottom:16 }}>🎉</div>
                <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:24, fontWeight:700, marginBottom:8 }}>¡Compra completada!</h2>
                <p style={{ color:"#94a3b8", marginBottom:24 }}>+{selectedPkg?.points} puntos añadidos a tu cuenta</p>
                <button className="btn-primary" onClick={() => { setPurchaseStep(null); setSelectedPkg(null); }}>Ver más paquetes</button>
              </div>
            ) : purchaseStep === "confirm" ? (
              <div style={{ maxWidth:440, margin:"0 auto" }}>
                <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, marginBottom:20, textAlign:"center" }}>Datos de pago simulado</h2>
                <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:24, marginBottom:20 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16, padding:"12px 0", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
                    <span style={{ color:"#94a3b8" }}>Paquete</span>
                    <span style={{ fontWeight:600 }}>{selectedPkg?.label} — {selectedPkg?.points} pts</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
                    <span style={{ color:"#94a3b8" }}>Total</span>
                    <span style={{ fontWeight:700, fontSize:18, color:"#a5b4fc" }}>{selectedPkg?.price}€</span>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                    <input className="input-field" placeholder="Número de tarjeta" maxLength={19} value={cardForm.number} onChange={e=>setCardForm(p=>({...p,number:e.target.value.replace(/\D/g,"").replace(/(.{4})/g,"$1 ").trim()}))} />
                    <input className="input-field" placeholder="Titular" value={cardForm.name} onChange={e=>setCardForm(p=>({...p,name:e.target.value}))} />
                    <div style={{ display:"flex", gap:10 }}>
                      <input className="input-field" placeholder="MM/AA" maxLength={5} value={cardForm.expiry} onChange={e=>setCardForm(p=>({...p,expiry:e.target.value}))} />
                      <input className="input-field" placeholder="CVV" maxLength={3} value={cardForm.cvv} onChange={e=>setCardForm(p=>({...p,cvv:e.target.value}))} />
                    </div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:10 }}>
                  <button className="btn-secondary" style={{ flex:1 }} onClick={() => setPurchaseStep(null)}>Cancelar</button>
                  <button className="btn-primary" style={{ flex:2 }} onClick={buyPoints}>Pagar {selectedPkg?.price}€</button>
                </div>
              </div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:20 }}>
                {POINT_PACKAGES.map(pkg => (
                  <div key={pkg.id} className="store-card" onClick={() => { if (!currentUser) { setModal("auth"); return; } setSelectedPkg(pkg); setPurchaseStep("confirm"); }} style={{ "--pkg-color":pkg.color, background:"rgba(255,255,255,0.04)", border:`1px solid rgba(255,255,255,0.08)`, borderRadius:18, padding:28, cursor:"pointer", transition:"all 0.25s", position:"relative", overflow:"hidden" }}>
                    {pkg.featured && <div style={{ position:"absolute", top:14, right:14, background:pkg.color, color:"#fff", fontSize:10, fontWeight:700, padding:"3px 10px", borderRadius:20, letterSpacing:"0.05em" }}>MÁS POPULAR</div>}
                    <div style={{ fontSize:36, marginBottom:12 }}>💎</div>
                    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:32, fontWeight:700, color:pkg.color, marginBottom:4 }}>{pkg.points.toLocaleString()}</div>
                    <div style={{ color:"#94a3b8", fontSize:13, marginBottom:16 }}>puntos RENTIFY</div>
                    <div style={{ fontSize:24, fontWeight:700, marginBottom:20 }}>{pkg.price}€</div>
                    <div style={{ background:pkg.color, color:"#fff", borderRadius:10, padding:"10px 0", textAlign:"center", fontWeight:600, fontSize:14 }}>Comprar</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE */}
        {page === "profile" && currentUser && (
          <div className="anim-in">
            <div style={{ display:"grid", gridTemplateColumns:"320px 1fr", gap:24, alignItems:"start" }}>
              {/* Sidebar */}
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:20, padding:28, textAlign:"center" }}>
                  <Avatar user={currentUser} size={80} />
                  <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:22, marginTop:14, marginBottom:4 }}>{currentUser.username}</h2>
                  <p style={{ color:"#64748b", fontSize:13, marginBottom:16 }}>{currentUser.email}</p>
                  {currentUser.bio && <p style={{ color:"#94a3b8", fontSize:13, lineHeight:1.5, marginBottom:16 }}>{currentUser.bio}</p>}
                  <div style={{ display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" }}>
                    <div style={{ background:"rgba(99,102,241,0.15)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:20, padding:"8px 16px", textAlign:"center" }}>
                      <div style={{ fontSize:18, fontWeight:700, color:"#a5b4fc" }}>{currentUser.points.toLocaleString()}</div>
                      <div style={{ fontSize:11, color:"#64748b" }}>puntos</div>
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:20, padding:"8px 16px", textAlign:"center" }}>
                      <div style={{ fontSize:18, fontWeight:700 }}>{myProducts.length}</div>
                      <div style={{ fontSize:11, color:"#64748b" }}>productos</div>
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:20, padding:"8px 16px", textAlign:"center" }}>
                      <div style={{ fontSize:18, fontWeight:700 }}>{myRentalsAsTenant.length}</div>
                      <div style={{ fontSize:11, color:"#64748b" }}>alquileres</div>
                    </div>
                  </div>
                  <div style={{ marginTop:16, display:"flex", gap:8, flexDirection:"column" }}>
                    <button className="btn-primary" style={{ width:"100%" }} onClick={() => setModal("newProduct")}>+ Publicar producto</button>
                    <button className="btn-secondary" style={{ width:"100%" }} onClick={() => setPage("store")}>💎 Comprar puntos</button>
                  </div>
                </div>
              </div>
              {/* Main content */}
              <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
                {/* My products */}
                <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:20, padding:24 }}>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:16, marginBottom:16 }}>Mis productos publicados</h3>
                  {myProducts.length === 0 ? <p style={{ color:"#4b5563", fontSize:13 }}>No tienes productos publicados aún</p> : (
                    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                      {myProducts.map(p => (
                        <div key={p.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 14px", background:"rgba(255,255,255,0.03)", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)" }}>
                          <div style={{ fontSize:24 }}>{CAT_EMOJI[p.category] || "📦"}</div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontWeight:600, fontSize:14 }}>{p.title}</div>
                            <div style={{ color:"#64748b", fontSize:12 }}>{p.category} · {p.pricePerDay} pts/día</div>
                          </div>
                          <div style={{ fontSize:12, fontWeight:500, color: p.available ? "#22c55e" : "#ef4444" }}>{p.available ? "Disponible" : "No disponible"}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* Rental history */}
                <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:20, padding:24 }}>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:16, marginBottom:16 }}>Historial de alquileres</h3>
                  <p style={{ color:"#94a3b8", fontSize:12, marginBottom:12 }}>Como inquilino</p>
                  {myRentalsAsTenant.length === 0 ? <p style={{ color:"#4b5563", fontSize:13, marginBottom:16 }}>Sin alquileres como inquilino</p> : (
                    <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
                      {myRentalsAsTenant.map(r => {
                        const prod = products.find(p => p.id === r.productId);
                        return (
                          <div key={r.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", background:"rgba(255,255,255,0.03)", borderRadius:10, border:"1px solid rgba(255,255,255,0.06)" }}>
                            <span style={{ fontSize:20 }}>{CAT_EMOJI[prod?.category] || "📦"}</span>
                            <div style={{ flex:1 }}>
                              <div style={{ fontSize:13, fontWeight:500 }}>{prod?.title || "Producto eliminado"}</div>
                              <div style={{ fontSize:12, color:"#64748b" }}>{r.days} día(s) · {formatDate(r.createdAt)}</div>
                            </div>
                            <div style={{ textAlign:"right" }}>
                              <div style={{ fontSize:13, fontWeight:700, color:"#f87171" }}>-{r.totalPoints} pts</div>
                              <div style={{ fontSize:11, color: r.status==="active" ? "#22c55e" : "#64748b" }}>{r.status==="active"?"Activo":"Completado"}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <p style={{ color:"#94a3b8", fontSize:12, marginBottom:12 }}>Como propietario</p>
                  {myRentalsAsOwner.length === 0 ? <p style={{ color:"#4b5563", fontSize:13 }}>Sin alquileres como propietario</p> : (
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {myRentalsAsOwner.map(r => {
                        const prod = products.find(p => p.id === r.productId);
                        const renter = user(r.renterId);
                        return (
                          <div key={r.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", background:"rgba(255,255,255,0.03)", borderRadius:10, border:"1px solid rgba(255,255,255,0.06)" }}>
                            <Avatar user={renter} size={28} />
                            <div style={{ flex:1 }}>
                              <div style={{ fontSize:13, fontWeight:500 }}>{prod?.title}</div>
                              <div style={{ fontSize:12, color:"#64748b" }}>por {renter?.username} · {r.days} día(s)</div>
                            </div>
                            <div style={{ fontSize:13, fontWeight:700, color:"#22c55e" }}>+{r.totalPoints} pts</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {/* Transaction history */}
                <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:20, padding:24 }}>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:16, marginBottom:16 }}>Movimientos de puntos</h3>
                  {transactions.filter(t=>t.userId===currentUser.id).length === 0 ? <p style={{ color:"#4b5563", fontSize:13 }}>Sin movimientos</p> : (
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {transactions.filter(t=>t.userId===currentUser.id).sort((a,b)=>b.createdAt-a.createdAt).map(t => (
                        <div key={t.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", background:"rgba(255,255,255,0.03)", borderRadius:10, border:"1px solid rgba(255,255,255,0.06)" }}>
                          <div style={{ fontSize:20 }}>{t.type==="purchase"?"💳":t.type==="earned"?"📥":"📤"}</div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:13, fontWeight:500 }}>{t.type==="purchase"?"Compra de puntos":t.type==="earned"?"Puntos recibidos":"Puntos gastados"}</div>
                            <div style={{ fontSize:12, color:"#64748b" }}>{formatDate(t.createdAt)}</div>
                          </div>
                          <div style={{ fontSize:13, fontWeight:700, color: t.type==="spent"?"#f87171":"#22c55e" }}>{t.type==="spent"?"-":"+"}{ t.points} pts{t.amount?` (${t.amount}€)`:""}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHAT */}
        {page === "chat" && currentUser && (
          <div className="anim-in" style={{ display:"grid", gridTemplateColumns:"300px 1fr", gap:20, height:"calc(100vh - 130px)" }}>
            {/* Conversations list */}
            <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, overflow:"hidden", display:"flex", flexDirection:"column" }}>
              <div style={{ padding:"16px 16px 12px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
                <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:15 }}>Mensajes</h3>
              </div>
              <div style={{ flex:1, overflowY:"auto" }}>
                {myConversations.length === 0 ? (
                  <div style={{ padding:24, textAlign:"center", color:"#4b5563", fontSize:13 }}>
                    <div style={{ fontSize:36, marginBottom:8 }}>💬</div>
                    <p>Sin conversaciones aún</p>
                    <p style={{ marginTop:6, fontSize:12 }}>Inicia el chat desde un producto</p>
                  </div>
                ) : myConversations.map(conv => (
                  <div key={conv.convId} onClick={() => setSelectedChat({ product:conv.product, otherUser:conv.otherUser })} style={{ padding:"12px 16px", cursor:"pointer", background: selectedChat?.product?.id===conv.product?.id ? "rgba(99,102,241,0.12)" : "transparent", borderBottom:"1px solid rgba(255,255,255,0.05)", transition:"background 0.2s" }}>
                    <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                      <Avatar user={conv.otherUser} size={36} />
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:2 }}>
                          <span style={{ fontWeight:600, fontSize:13 }}>{conv.otherUser?.username}</span>
                          <span style={{ fontSize:11, color:"#4b5563" }}>{timeAgo(conv.lastMsg.createdAt)}</span>
                        </div>
                        <div style={{ fontSize:12, color:"#64748b", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{conv.lastMsg.text}</div>
                        <div style={{ fontSize:11, color:"#4b5563", marginTop:2 }}>{conv.product?.title}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Chat window */}
            {selectedChat ? (
              <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, display:"flex", flexDirection:"column", overflow:"hidden" }}>
                {/* Header */}
                <div style={{ padding:"14px 20px", borderBottom:"1px solid rgba(255,255,255,0.07)", display:"flex", alignItems:"center", gap:12 }}>
                  <Avatar user={selectedChat.otherUser} size={36} />
                  <div>
                    <div style={{ fontWeight:600, fontSize:14 }}>{selectedChat.otherUser?.username}</div>
                    <div style={{ fontSize:12, color:"#64748b" }}>Re: {selectedChat.product?.title}</div>
                  </div>
                  <div style={{ marginLeft:"auto", fontSize:20 }}>{CAT_EMOJI[selectedChat.product?.category] || "📦"}</div>
                </div>
                {/* Messages */}
                <div ref={chatRef} style={{ flex:1, overflowY:"auto", padding:"20px", display:"flex", flexDirection:"column", gap:12 }}>
                  {(() => {
                    const convId = getConvId(selectedChat.product?.id, selectedChat.otherUser?.id);
                    const convMsgs = messages.filter(m => m.conversationId === convId).sort((a,b) => a.createdAt - b.createdAt);
                    return convMsgs.length === 0 ? (
                      <div style={{ textAlign:"center", color:"#4b5563", fontSize:13, paddingTop:40 }}>
                        <div style={{ fontSize:36, marginBottom:8 }}>👋</div>
                        <p>Inicia la conversación con {selectedChat.otherUser?.username}</p>
                      </div>
                    ) : convMsgs.map(m => (
                      <div key={m.id} style={{ maxWidth:"72%", padding:"10px 14px", borderRadius:14, fontSize:14, lineHeight:1.5, wordBreak:"break-word" }} className={m.senderId === currentUser.id ? "msg-self" : "msg-other"}>
                        <p>{m.text}</p>
                        <p style={{ fontSize:11, opacity:0.65, marginTop:4, textAlign: m.senderId===currentUser.id?"right":"left" }}>{timeAgo(m.createdAt)}</p>
                      </div>
                    ));
                  })()}
                </div>
                {/* Input */}
                <div style={{ padding:"14px 16px", borderTop:"1px solid rgba(255,255,255,0.07)", display:"flex", gap:10 }}>
                  <input className="input-field" style={{ flex:1 }} placeholder="Escribe un mensaje..." value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendMessage()} />
                  <button className="btn-primary" onClick={sendMessage} style={{ padding:"10px 18px" }}>Enviar</button>
                </div>
              </div>
            ) : (
              <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, display:"flex", alignItems:"center", justifyContent:"center", color:"#4b5563", flexDirection:"column", gap:12 }}>
                <div style={{ fontSize:48 }}>💬</div>
                <p style={{ fontSize:14 }}>Selecciona una conversación</p>
              </div>
            )}
          </div>
        )}

        {/* ADMIN */}
        {page === "admin" && currentUser?.isAdmin && (
          <div className="anim-in">
            <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:28, fontWeight:700, marginBottom:24 }}>⚙️ Panel de Administración</h1>
            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
              {[["👥","Usuarios",users.length,""],["📦","Productos",products.length,""],["🔄","Alquileres",rentals.length,""],["💎","Transacciones",transactions.length,""]].map(([ic,lb,val]) => (
                <div key={lb} className="stat-card">
                  <div style={{ fontSize:24, marginBottom:8 }}>{ic}</div>
                  <div style={{ fontSize:28, fontWeight:700, fontFamily:"'Space Grotesk',sans-serif" }}>{val}</div>
                  <div style={{ color:"#64748b", fontSize:13, marginTop:2 }}>{lb}</div>
                </div>
              ))}
            </div>
            {/* Users table */}
            <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, padding:24, marginBottom:24 }}>
              <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, marginBottom:16 }}>Gestión de usuarios</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {users.map(u => (
                  <div key={u.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", background:"rgba(255,255,255,0.03)", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)" }}>
                    <Avatar user={u} size={36} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, fontSize:14 }}>{u.username} {u.isAdmin && <span style={{ background:"rgba(99,102,241,0.2)", color:"#a5b4fc", fontSize:10, padding:"2px 8px", borderRadius:10, marginLeft:6 }}>Admin</span>}</div>
                      <div style={{ color:"#64748b", fontSize:12 }}>{u.email}</div>
                    </div>
                    <div style={{ fontWeight:700, color:"#a5b4fc" }}>💎 {u.points.toLocaleString()} pts</div>
                    <div style={{ fontSize:12, color:"#64748b" }}>{products.filter(p=>p.ownerId===u.id).length} productos</div>
                    <button onClick={() => { setUsers(prev => prev.map(x => x.id===u.id ? {...x, points: x.points + 100} : x)); if (currentUser.id===u.id) setCurrentUser(p=>({...p,points:p.points+100})); showToast(`+100 pts a ${u.username}`); }} style={{ padding:"6px 12px", borderRadius:8, background:"rgba(34,197,94,0.15)", color:"#22c55e", fontSize:12, fontWeight:500 }}>+100 pts</button>
                    {u.id !== currentUser.id && <button onClick={() => { setUsers(prev => prev.filter(x=>x.id!==u.id)); showToast(`Usuario ${u.username} eliminado`,"error"); }} style={{ padding:"6px 12px", borderRadius:8, background:"rgba(239,68,68,0.15)", color:"#ef4444", fontSize:12, fontWeight:500 }}>Eliminar</button>}
                  </div>
                ))}
              </div>
            </div>
            {/* Products table */}
            <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, padding:24, marginBottom:24 }}>
              <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, marginBottom:16 }}>Gestión de productos</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {products.map(p => (
                  <div key={p.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", background:"rgba(255,255,255,0.03)", borderRadius:12, border:"1px solid rgba(255,255,255,0.06)" }}>
                    <span style={{ fontSize:22 }}>{CAT_EMOJI[p.category]||"📦"}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, fontSize:14 }}>{p.title}</div>
                      <div style={{ color:"#64748b", fontSize:12 }}>por {user(p.ownerId)?.username} · {p.category} · {p.pricePerDay} pts/día</div>
                    </div>
                    <div style={{ fontSize:12, color: p.available?"#22c55e":"#ef4444" }}>{p.available?"Disponible":"No disponible"}</div>
                    <button onClick={() => { setProducts(prev => prev.filter(x=>x.id!==p.id)); showToast("Producto eliminado","error"); }} style={{ padding:"6px 12px", borderRadius:8, background:"rgba(239,68,68,0.15)", color:"#ef4444", fontSize:12 }}>Eliminar</button>
                  </div>
                ))}
              </div>
            </div>
            {/* Transactions */}
            <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, padding:24 }}>
              <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, marginBottom:16 }}>Historial de transacciones</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {transactions.sort((a,b)=>b.createdAt-a.createdAt).map(t => {
                  const u = user(t.userId);
                  return (
                    <div key={t.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", background:"rgba(255,255,255,0.03)", borderRadius:10, border:"1px solid rgba(255,255,255,0.06)" }}>
                      <span style={{ fontSize:18 }}>{t.type==="purchase"?"💳":t.type==="earned"?"📥":"📤"}</span>
                      <div style={{ flex:1 }}>
                        <span style={{ fontSize:13, fontWeight:500 }}>{u?.username}</span>
                        <span style={{ fontSize:12, color:"#64748b", marginLeft:8 }}>{t.type==="purchase"?"Compra":t.type==="earned"?"Recibido":"Gastado"}</span>
                      </div>
                      <div style={{ fontSize:12, color:"#64748b" }}>{formatDate(t.createdAt)}</div>
                      <div style={{ fontSize:13, fontWeight:700, color: t.type==="spent"?"#f87171":"#22c55e" }}>{t.type==="spent"?"-":"+"}{t.points} pts</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS ── */}
      {modal && (
        <div onClick={e=>e.target===e.currentTarget&&setModal(null)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", backdropFilter:"blur(8px)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:"#111118", border:"1px solid rgba(255,255,255,0.1)", borderRadius:20, padding:32, width:"100%", maxWidth: modal==="auth"?440:modal==="rent"?400:560, maxHeight:"90vh", overflowY:"auto", animation:"fadeUp 0.25s ease" }}>

            {/* AUTH MODAL */}
            {modal === "auth" && (
              <>
                <div style={{ textAlign:"center", marginBottom:24 }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>🔄</div>
                  <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700 }}>RENTIFY</h2>
                  <p style={{ color:"#64748b", fontSize:13, marginTop:4 }}>La plataforma de alquiler por puntos</p>
                </div>
                <div style={{ display:"flex", gap:4, background:"rgba(255,255,255,0.05)", borderRadius:12, padding:4, marginBottom:24 }}>
                  <button className={`tab-btn${authTab==="login"?" active":""}`} style={{ flex:1 }} onClick={()=>{setAuthTab("login");setFormError("");}}>Iniciar sesión</button>
                  <button className={`tab-btn${authTab==="register"?" active":""}`} style={{ flex:1 }} onClick={()=>{setAuthTab("register");setFormError("");}}>Registrarse</button>
                </div>
                {formError && <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", borderRadius:10, padding:"10px 14px", color:"#f87171", fontSize:13, marginBottom:16 }}>{formError}</div>}
                {authTab === "login" ? (
                  <>
                    <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:20 }}>
                      <input className="input-field" placeholder="Email" type="email" value={loginForm.email} onChange={e=>setLoginForm(p=>({...p,email:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&login()} />
                      <input className="input-field" placeholder="Contraseña" type="password" value={loginForm.password} onChange={e=>setLoginForm(p=>({...p,password:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&login()} />
                    </div>
                    <button className="btn-primary" style={{ width:"100%", padding:"12px" }} onClick={login}>Entrar</button>
                    <p style={{ textAlign:"center", fontSize:12, color:"#4b5563", marginTop:16 }}>Demo: carlos@demo.com / demo123</p>
                  </>
                ) : (
                  <>
                    <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:20 }}>
                      <input className="input-field" placeholder="Nombre de usuario" value={registerForm.username} onChange={e=>setRegisterForm(p=>({...p,username:e.target.value}))} />
                      <input className="input-field" placeholder="Email" type="email" value={registerForm.email} onChange={e=>setRegisterForm(p=>({...p,email:e.target.value}))} />
                      <input className="input-field" placeholder="Contraseña" type="password" value={registerForm.password} onChange={e=>setRegisterForm(p=>({...p,password:e.target.value}))} />
                      <input className="input-field" placeholder="Confirmar contraseña" type="password" value={registerForm.confirmPassword} onChange={e=>setRegisterForm(p=>({...p,confirmPassword:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&register()} />
                    </div>
                    <button className="btn-primary" style={{ width:"100%", padding:"12px" }} onClick={register}>Crear cuenta</button>
                    <p style={{ textAlign:"center", fontSize:12, color:"#4b5563", marginTop:12 }}>Recibirás 50 puntos de bienvenida 🎁</p>
                  </>
                )}
                <button onClick={()=>setModal(null)} style={{ width:"100%", marginTop:12, background:"none", border:"none", color:"#4b5563", fontSize:13, cursor:"pointer" }}>Cancelar</button>
              </>
            )}

            {/* RENT MODAL */}
            {modal === "rent" && selectedProduct && (
              <>
                <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, marginBottom:6 }}>Alquilar producto</h2>
                <p style={{ color:"#64748b", fontSize:13, marginBottom:20 }}>{selectedProduct.title}</p>
                <div style={{ background:"rgba(255,255,255,0.04)", borderRadius:14, padding:20, marginBottom:20 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
                    <span style={{ color:"#94a3b8" }}>Precio por día</span>
                    <span style={{ fontWeight:700 }}>💎 {selectedProduct.pricePerDay} pts</span>
                  </div>
                  <div style={{ marginBottom:16 }}>
                    <label style={{ fontSize:13, color:"#94a3b8", display:"block", marginBottom:8 }}>Número de días: <strong style={{ color:"#e2e8f0" }}>{rentDays}</strong></label>
                    <input type="range" min={1} max={30} value={rentDays} onChange={e=>setRentDays(Number(e.target.value))} style={{ width:"100%", accentColor:"#6366f1" }} />
                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"#4b5563", marginTop:4 }}><span>1 día</span><span>30 días</span></div>
                  </div>
                  <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:16, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontWeight:600 }}>Total</span>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:24, fontWeight:700, color:"#a5b4fc" }}>💎 {selectedProduct.pricePerDay * rentDays} pts</div>
                      <div style={{ fontSize:12, color: currentUser?.points >= selectedProduct.pricePerDay * rentDays ? "#22c55e" : "#ef4444" }}>
                        Tu saldo: {currentUser?.points} pts {currentUser?.points < selectedProduct.pricePerDay * rentDays ? "⚠️ Insuficientes" : "✅"}
                      </div>
                    </div>
                  </div>
                </div>
                {currentUser?.points < selectedProduct.pricePerDay * rentDays && (
                  <div style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:10, padding:"10px 14px", fontSize:13, color:"#f87171", marginBottom:16 }}>
                    No tienes suficientes puntos. <button onClick={()=>{setModal(null);setPage("store");}} style={{ color:"#a5b4fc", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Comprar puntos →</button>
                  </div>
                )}
                <div style={{ display:"flex", gap:10 }}>
                  <button className="btn-secondary" style={{ flex:1 }} onClick={()=>setModal(null)}>Cancelar</button>
                  <button className="btn-primary" style={{ flex:2 }} onClick={confirmRent} disabled={!currentUser || currentUser.points < selectedProduct.pricePerDay * rentDays}>Confirmar alquiler</button>
                </div>
              </>
            )}

            {/* NEW PRODUCT MODAL */}
            {modal === "newProduct" && (
              <>
                <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, marginBottom:20 }}>Publicar nuevo producto</h2>
                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                  <div>
                    <label style={{ fontSize:12, color:"#94a3b8", marginBottom:6, display:"block" }}>Título *</label>
                    <input className="input-field" placeholder="Ej: Taladro Bosch 18V" value={newProductForm.title} onChange={e=>setNewProductForm(p=>({...p,title:e.target.value}))} />
                  </div>
                  <div>
                    <label style={{ fontSize:12, color:"#94a3b8", marginBottom:6, display:"block" }}>Descripción *</label>
                    <textarea className="input-field" placeholder="Describe el producto, su estado y condiciones de uso..." value={newProductForm.description} onChange={e=>setNewProductForm(p=>({...p,description:e.target.value}))} style={{ minHeight:90, resize:"vertical" }} />
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                    <div>
                      <label style={{ fontSize:12, color:"#94a3b8", marginBottom:6, display:"block" }}>Categoría</label>
                      <select className="input-field" value={newProductForm.category} onChange={e=>setNewProductForm(p=>({...p,category:e.target.value}))}>
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize:12, color:"#94a3b8", marginBottom:6, display:"block" }}>Precio por día (pts)</label>
                      <input className="input-field" type="number" min={1} value={newProductForm.pricePerDay} onChange={e=>setNewProductForm(p=>({...p,pricePerDay:e.target.value}))} />
                    </div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, background:"rgba(255,255,255,0.04)", borderRadius:10, padding:"12px 14px" }}>
                    <input type="checkbox" id="avail" checked={newProductForm.available} onChange={e=>setNewProductForm(p=>({...p,available:e.target.checked}))} style={{ accentColor:"#6366f1", width:16, height:16 }} />
                    <label htmlFor="avail" style={{ fontSize:13, cursor:"pointer" }}>Disponible para alquilar inmediatamente</label>
                  </div>
                </div>
                <div style={{ display:"flex", gap:10, marginTop:24 }}>
                  <button className="btn-secondary" style={{ flex:1 }} onClick={()=>setModal(null)}>Cancelar</button>
                  <button className="btn-primary" style={{ flex:2 }} onClick={publishProduct}>Publicar producto</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── HOME PAGE COMPONENT ──────────────────────────────────────────────────────
function HomePage({ setPage, setModal, currentUser, products, users, setSelectedProduct }) {
  const featured = products.filter(p=>p.available).slice(0,3);
  const stats = [
    { val: products.length, label: "Productos", icon: "📦" },
    { val: users.length, label: "Usuarios", icon: "👥" },
    { val: CATEGORIES.length, label: "Categorías", icon: "🗂️" },
    { val: "100%", label: "Gratis de comisiones", icon: "✨" },
  ];
  return (
    <div className="anim-in">
      {/* Hero */}
      <div style={{ textAlign:"center", padding:"60px 20px 56px", position:"relative" }}>
        <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, transparent 65%)", pointerEvents:"none" }} />
        <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.25)", borderRadius:20, padding:"6px 16px", marginBottom:24, fontSize:13, color:"#a5b4fc" }}>
          <span>✨</span> La plataforma de alquiler del futuro
        </div>
        <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:56, fontWeight:800, lineHeight:1.1, marginBottom:20 }}>
          Alquila cualquier cosa<br />
          <span style={{ background:"linear-gradient(135deg,#818cf8,#c084fc,#f472b6)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>con puntos, no con dinero</span>
        </h1>
        <p style={{ color:"#64748b", fontSize:18, maxWidth:520, margin:"0 auto 32px", lineHeight:1.6 }}>
          Publica tus productos, alquílalos a otros usuarios y gana puntos. Sin intermediarios, sin complicaciones.
        </p>
        <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
          <button className="btn-primary" style={{ padding:"14px 28px", fontSize:15 }} onClick={() => { if (currentUser) setPage("explore"); else setModal("auth"); }}>
            Explorar productos →
          </button>
          {!currentUser && <button className="btn-secondary" style={{ padding:"14px 28px", fontSize:15 }} onClick={() => setModal("auth")}>Crear cuenta gratis</button>}
          {currentUser && <button className="btn-secondary" style={{ padding:"14px 28px", fontSize:15 }} onClick={() => setModal("newProduct")}>+ Publicar producto</button>}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:48 }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ textAlign:"center" }}>
            <div style={{ fontSize:28, marginBottom:8 }}>{s.icon}</div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:26, fontWeight:700 }}>{s.val}</div>
            <div style={{ color:"#64748b", fontSize:13, marginTop:2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Featured Products */}
      <div style={{ marginBottom:48 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700 }}>Productos destacados</h2>
          <button onClick={()=>setPage("explore")} style={{ color:"#6366f1", background:"none", border:"none", cursor:"pointer", fontSize:13, fontWeight:500 }}>Ver todos →</button>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
          {featured.map(p => <ProductCard key={p.id} product={p} owner={users.find(u=>u.id===p.ownerId)} currentUser={currentUser} onRent={()=>{setSelectedProduct(p);}} onChat={()=>{}} onAuth={()=>setModal("auth")} minimal />)}
        </div>
      </div>

      {/* Categories */}
      <div style={{ marginBottom:48 }}>
        <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700, marginBottom:20 }}>Explorar por categoría</h2>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:12 }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={()=>setPage("explore")} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:14, padding:"20px 12px", cursor:"pointer", textAlign:"center", transition:"all 0.2s" }} className="card-hover">
              <div style={{ fontSize:28, marginBottom:8 }}>{CAT_EMOJI[c]}</div>
              <div style={{ fontSize:12, fontWeight:500, color:"#94a3b8" }}>{c}</div>
            </button>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ background:"rgba(99,102,241,0.05)", border:"1px solid rgba(99,102,241,0.15)", borderRadius:24, padding:40, marginBottom:24 }}>
        <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700, textAlign:"center", marginBottom:32 }}>¿Cómo funciona RENTIFY?</h2>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:24 }}>
          {[["1","Regístrate","Crea tu cuenta gratis y recibe 50 puntos de bienvenida","👤"],["2","Compra puntos","Adquiere paquetes de puntos en nuestra tienda desde 0,99€","💎"],["3","Alquila o publica","Encuentra lo que necesitas o publica tus propios productos","🔄"],["4","Gana puntos","Cuando alguien alquila tu producto, recibes puntos automáticamente","🏆"]].map(([n,t,d,ic]) => (
            <div key={n} style={{ textAlign:"center" }}>
              <div style={{ width:48, height:48, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:700, color:"#fff", fontFamily:"'Space Grotesk',sans-serif", margin:"0 auto 12px" }}>{n}</div>
              <div style={{ fontSize:28, marginBottom:8 }}>{ic}</div>
              <h3 style={{ fontSize:14, fontWeight:700, marginBottom:6 }}>{t}</h3>
              <p style={{ fontSize:12, color:"#64748b", lineHeight:1.5 }}>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCT CARD COMPONENT ───────────────────────────────────────────────────
function ProductCard({ product, owner, currentUser, onRent, onChat, onAuth, minimal }) {
  return (
    <div className="card-hover" style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:18, overflow:"hidden", transition:"all 0.25s", display:"flex", flexDirection:"column" }}>
      <ProductImage product={product} height={minimal ? 150 : 180} />
      <div style={{ padding:"16px", flex:1, display:"flex", flexDirection:"column" }}>
        <div style={{ display:"flex", gap:8, alignItems:"flex-start", marginBottom:8 }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:15, flex:1, lineHeight:1.3 }}>{product.title}</h3>
        </div>
        {!minimal && <p style={{ color:"#64748b", fontSize:12, lineHeight:1.5, marginBottom:12, flex:1, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>{product.description}</p>}
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12, marginTop: minimal ? "auto" : 0 }}>
          {owner && <><Avatar user={owner} size={20} /><span style={{ fontSize:12, color:"#64748b" }}>{owner.username}</span></>}
          <span style={{ marginLeft:"auto", background:"rgba(99,102,241,0.15)", color:"#a5b4fc", fontSize:12, fontWeight:700, padding:"3px 10px", borderRadius:20 }}>💎 {product.pricePerDay}/día</span>
        </div>
        {!minimal && (
          <div style={{ display:"flex", gap:8 }}>
            <button className="btn-primary" style={{ flex:2, padding:"8px", fontSize:13 }} onClick={() => { if (!currentUser) { onAuth(); return; } if (!product.available) return; onRent(); }}>
              {product.available ? "Alquilar" : "No disponible"}
            </button>
            {currentUser && currentUser.id !== product.ownerId && (
              <button className="btn-secondary" style={{ flex:1, padding:"8px", fontSize:13 }} onClick={onChat}>Chat</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 