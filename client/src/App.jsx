import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
function RouteSEO() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;

    let title = "Motobond Industries | InventoryOS";
    let description =
      "Industrial adhesive tape solutions backed by precise inventory management and roll-level traceability.";
    let robots = "index, follow";

    if (path.startsWith("/employee")) {
      title = "Employee Workspace | Motobond Industries";
      description = "Employee inventory and stock operations workspace.";
      robots = "noindex, nofollow";
    } else if (path.startsWith("/admin")) {
      title = "Admin Command Center | Motobond Industries";
      description = "Motobond Industries inventory administration workspace.";
      robots = "noindex, nofollow";
    } else if (path !== "/") {
      title = "Page Not Found | Motobond Industries";
      description = "The requested page could not be found.";
      robots = "noindex, nofollow";
    }

    document.title = title;

    const setMeta = (selector, attribute, value) => {
      let element = document.querySelector(selector);

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, selector.includes("property=")
          ? selector.match(/property="([^"]+)"/)[1]
          : selector.match(/name="([^"]+)"/)[1]
        );
        document.head.appendChild(element);
      }

      element.setAttribute("content", value);
    };

    setMeta('meta[name="description"]', "name", description);
    setMeta('meta[name="robots"]', "name", robots);
    setMeta('meta[property="og:title"]', "property", title);
    setMeta('meta[property="og:description"]', "property", description);
  }, [location.pathname]);

  return null;
}
import { Activity, AlertTriangle, ArrowDownToLine, ArrowUpRight, Boxes, Building2, CheckCircle2, ChevronRight, ClipboardList, Factory, Gauge, LayoutDashboard, Menu, Package, Plus, Scissors, Search, Settings2, ShieldCheck, Truck, X } from "lucide-react";
import api from "./api";

const money = n => new Intl.NumberFormat("en-IN", { style:"currency", currency:"INR", maximumFractionDigits:2 }).format(n || 0);
const fmt = n => Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits:2 });
const date = d => d ? new Date(d).toLocaleString("en-IN", { dateStyle:"medium", timeStyle:"short" }) : "—";

function useLoad(url, deps=[]) {
  const [data,setData]=useState(null), [error,setError]=useState(""), [loading,setLoading]=useState(true);
  const reload=async()=>{setLoading(true);setError("");try{setData((await api.get(url)).data)}catch(e){setError(e.message)}finally{setLoading(false)}};
  useEffect(()=>{reload()},deps);
  return {data,error,loading,reload};
}
function Notice({error,success}) { return <>{error&&<div className="notice error"><AlertTriangle size={17}/>{error}</div>}{success&&<div className="notice success"><CheckCircle2 size={17}/>{success}</div>}</>; }

function Shell({children}) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  useEffect(() => setOpen(false), [loc.pathname]);

  const isAdmin = loc.pathname.startsWith("/admin");

  const adminNav = [
    ["/admin", "Overview", LayoutDashboard],
    ["/admin/inventory", "Inventory", Boxes],
    ["/admin/rolls", "Roll details", Package],
    ["/admin/receive", "Receive stock", ArrowDownToLine],
    ["/admin/cut", "Cut tape", Scissors],
    ["/admin/damage", "Report Damage", AlertTriangle],
    ["/admin/adjustment", "Stock Adjustment", Settings2],
    ["/admin/history", "Stock history", ClipboardList],
    ["/admin/products", "Products", Package],
    ["/admin/vendors", "Vendors", Truck]
  ];

  const employeeNav = [
    ["/employee/inventory", "Inventory", Boxes],
    ["/employee/rolls", "Roll details", Package],
    ["/employee/receive", "Receive stock", ArrowDownToLine],
    ["/employee/cut", "Cut tape", Scissors],
    ["/employee/damage", "Report Damage", AlertTriangle],
    ["/employee/adjustment", "Stock Adjustment", Settings2],
    ["/employee/history", "Stock history", ClipboardList]
  ];

  const nav = isAdmin ? adminNav : employeeNav;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "show" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-mark">M</span>
          <span>
            MOTOBOND
            <small>INDUSTRIES</small>
          </span>
        </Link>

        <div className="side-label">
          {isAdmin ? "ADMIN COMMAND CENTER" : "EMPLOYEE WORKSPACE"}
        </div>

        {nav.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/admin"}
            className={({ isActive }) =>
              "nav-link " + (isActive ? "active" : "")
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}

        <div className="sidebar-bottom">
          <div className="status-dot" />
          System operational
          <small>InventoryOS · v1.0</small>
        </div>
      </aside>

      {open && (
        <div className="scrim" onClick={() => setOpen(false)} />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-btn mobile-menu"
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>

          <div className="crumb">
            Motobond Industries
            <ChevronRight size={14} />
            <b>
              {nav.find(n => loc.pathname === n[0])?.[1] || "Workspace"}
            </b>
          </div>

          <div className="top-right">
            <span className="live-pill">
              <i /> Live inventory
            </span>
            <span className="avatar">MI</span>
          </div>
        </header>

        <div className="page">{children}</div>
      </main>
    </div>
  );
}

function PageHead({eyebrow,title,desc,action}) { return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>; }
function Stat({label,value,sub,icon:Icon}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={18}/></span></div><div className="stat-value">{value}</div><div className="stat-sub">{sub}</div></div>; }
function Table({columns,rows,empty="No records found."}) { return <div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}</tr></thead><tbody>{rows.length?rows.map((r,i)=><tr key={r._id||i}>{columns.map(c=><td key={c.key}>{c.render?c.render(r):r[c.key]??"—"}</td>)}</tr>):<tr><td colSpan={columns.length} className="empty">{empty}</td></tr>}</tbody></table></div>; }

function Landing(){
 return <div className="landing"><nav className="landing-nav"><Link to="/" className="brand light"><span className="brand-mark">M</span><span>MOTOBOND<small>INDUSTRIES</small></span></Link><div><a href="#about">About</a><a href="#products">Products</a><a href="#industries">Industries</a><Link className="nav-portal" to="/employee/inventory">Open workspace <ArrowUpRight size={15}/></Link></div></nav>
 <section className="hero"><div className="hero-copy"><div className="hero-tag"><span/> INDUSTRIAL MATERIALS · INVENTORY CONTROL</div><h1>Precision in every<br/><em>layer.</em> Confidence in<br/>every operation.</h1><p>Reliable adhesive tape solutions, backed by disciplined inventory management and roll-level traceability.</p><div className="hero-actions"><Link className="btn btn-primary" to="/employee/inventory">Employee workspace <ArrowUpRight size={17}/></Link><Link className="btn btn-outline" to="/admin">Admin command center</Link></div><div className="hero-proof"><span><CheckCircle2 size={15}/> Roll-level traceability</span><span><CheckCircle2 size={15}/> Live stock visibility</span></div></div><div className="hero-art"><div className="art-glow"/><div className="tape-stack"><div className="tape t1"><i/></div><div className="tape t2"><i/></div><div className="tape t3"><i/></div><div className="tape t4"><i/></div></div><div className="art-caption"><b>BUILT FOR INDUSTRY</b><span>Quality · Consistency · Control</span></div></div></section>
 <section className="trust-strip"><span>ENGINEERED FOR RELIABILITY</span><b>MANUFACTURING</b><b>AUTOMOTIVE</b><b>PACKAGING</b><b>ELECTRICAL</b><b>CONSTRUCTION</b></section>
 <section className="landing-section" id="about"><div className="eyebrow">WHO WE ARE</div><h2>Industrial supply, managed with precision.</h2><p>Motobond Industries brings product quality and operational visibility together. Our inventory workspace tracks every tape roll individually, from goods receipt to the final cut.</p></section>
 <section className="landing-section product-band" id="products"><div><div className="eyebrow">PRODUCT PORTFOLIO</div><h2>Materials that keep work moving.</h2></div><div className="category-grid">
  {[
    ["BOPP Packaging Tape", "Reliable carton sealing for packaging and logistics."],
    ["Double Sided Tape", "Strong bonding for industrial assembly applications."],
    ["Masking Tape", "Clean masking for painting and surface protection."],
    ["Insulation Tape", "Electrical insulation and wire bundling applications."]
  ].map(([name, description], i) => (
    <div className="category" key={name}>
      <span>0{i + 1}</span>
      <b>{name}</b>
      <small>{description}</small>
    </div>
  ))}
</div></section>
 <section className="landing-section industries" id="industries"><div className="eyebrow">INDUSTRIES SERVED</div><h2>One dependable partner.<br/>Multiple applications.</h2><div className="industry-grid">
  {[
    ["Automotive & Components", "Assembly, bonding and component protection"],
    ["Packaging & Logistics", "Carton sealing and secure packaging"],
    ["Electrical & Electronics", "Insulation and wire management"],
    ["General Manufacturing", "Surface protection and industrial applications"]
  ].map(([name, description]) => (
    <div key={name}>
      <Factory size={20}/>
      <span>
        <b>{name}</b>
        <small>{description}</small>
      </span>
    </div>
  ))}
</div></section>
 <footer className="landing-footer"><Link to="/" className="brand light"><span className="brand-mark">M</span><span>MOTOBOND<small>INDUSTRIES</small></span></Link><span>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</span><a href="#about">About Motobond</a></footer></div>
}

function Dashboard(){
 const {data,error,loading}=useLoad("/dashboard",[]);

const currentHour = new Date().getHours();

const greeting =
  currentHour >= 5 && currentHour < 12
    ? "Good morning."
    : currentHour >= 12 && currentHour < 17
    ? "Good afternoon."
    : currentHour >= 17 && currentHour < 21
    ? "Good evening."
    : "Good night.";
 return <><PageHead eyebrow="ADMIN COMMAND CENTER" title={greeting} desc="A live view of your inventory position and recent operations." action={<span className="date-chip"><Activity size={15}/> Operational overview</span>}/><Notice error={error}/>{loading?<div className="panel">Loading dashboard…</div>:data&&<><div className="stats-grid"><Stat label="Active products" value={fmt(data.productCount)} sub="Active catalogue SKUs" icon={Package}/><Stat label="Available rolls" value={fmt(data.totalRolls)} sub="Individual roll units" icon={Boxes}/><Stat label="Available length" value={`${fmt(data.totalMetres)} m`} sub="Usable tape on hand" icon={Gauge}/><Stat label="Inventory value" value={money(data.inventoryValue)} sub="At purchase price" icon={Building2}/></div><div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Low stock watchlist</h3><p>Products at or below their minimum threshold</p></div><Link to="/admin/products">View products <ArrowUpRight size={14}/></Link></div><Table columns={[{key:"name",label:"Product"},{key:"sku",label:"SKU"},{key:"stockMetres",label:"Available",render:r=>`${fmt(r.stockMetres)} m`},{key:"minStockM",label:"Minimum",render:r=>`${fmt(r.minStockM)} m`},{key:"stockRolls",label:"Rolls"}]} rows={data.lowStock}/></section><section className="panel"><div className="panel-head"><div><h3>Recent movements</h3><p>Latest stock activity</p></div><Link to="/employee/history">Full history <ArrowUpRight size={14}/></Link></div><div className="activity-list">{data.recent.map(t=><div className="activity-item" key={t._id}><span className={`activity-icon ${t.type.toLowerCase()}`}>{t.type==="RECEIPT"?<ArrowDownToLine size={16}/>:<Scissors size={16}/>}</span><div><b>{t.product?.name||"Product"}</b><small>{t.type} · {t.roll?.rollCode||"—"}</small></div><strong
  className={
    t.type === "RECEIPT" ||
    (t.type === "ADJUSTMENT" && t.note?.toLowerCase().includes("increased"))
      ? "positive"
      : "negative"
  }
>
  {t.type === "RECEIPT" ||
  (t.type === "ADJUSTMENT" && t.note?.toLowerCase().includes("increased"))
    ? "+"
    : "−"}
  {fmt(t.quantityM)} m
</strong></div>)}{!data.recent.length&&<div className="empty">No stock movements yet.</div>}</div></section></div></>}</>
}

function Inventory(){
 const [search,setSearch]=useState(""); const {data,error,loading,reload}=useLoad("/products?includeInactive=false",[]);
 const rows=useMemo(()=> (data||[]).filter(p=>(p.name+" "+p.sku+" "+p.category).toLowerCase().includes(search.toLowerCase())),[data,search]);
 return <><PageHead eyebrow="EMPLOYEE WORKSPACE" title="Inventory" desc="Search products and inspect available roll-level stock." action={<Link className="btn btn-primary" to="/employee/receive"><Plus size={16}/> Receive stock</Link>}/><Notice error={error}/><section className="panel"><div className="toolbar"><div className="searchbox"><Search size={17}/><input placeholder="Search product name, SKU or category…" value={search} onChange={e=>setSearch(e.target.value)}/></div><span className="muted">{rows.length} products</span></div>{loading?<p className="panel-pad">Loading inventory…</p>:<Table columns={[{key:"name",label:"Product",render:r=><div className="product-cell"><span className="product-icon"><Package size={17}/></span><span><b>{r.name}</b><small>{r.category}</small></span></div>},{key:"sku",label:"SKU"},{key:"stock.rolls",label:"Available rolls",render:r=>r.stock?.rolls||0},{key:"stock.metres",label:"Total length",render:r=>`${fmt(r.stock?.metres)} m`},{key:"standardRollLengthM",label:"Std. roll",render:r=>`${fmt(r.standardRollLengthM)} m`},{key:"active",label:"Status",render:()=><span className="tag tag-green">Active</span>},{key:"actions",label:"Action",render:r=><Link className="text-link" to={`/employee/rolls?product=${r._id}`}>View rolls <ChevronRight size={14}/></Link>}]} rows={rows}/>}</section><RollList embedded reload={reload}/></>;
}
function RollList({embedded=false,reload:parentReload}){
 const params=new URLSearchParams(window.location.search); const [productId,setProductId]=useState(params.get("product")||""); const [filter,setFilter]=useState("AVAILABLE");
 const {data:rolls,error,loading,reload}=useLoad(`/rolls?status=${filter}${productId?`&productId=${productId}`:""}`,[filter,productId]);
 const {data:products}=useLoad("/products",[]);
 return <section className="panel roll-panel"><div className="panel-head"><div><h3>Individual roll register</h3><p>Each roll has its own balance and traceable ID.</p></div><div className="inline-filters"><select value={productId} onChange={e=>setProductId(e.target.value)}><option value="">All products</option>{(products||[]).map(p=><option value={p._id} key={p._id}>{p.name}</option>)}</select><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="AVAILABLE">Available</option><option value="DEPLETED">Depleted</option><option value="DAMAGED">Damaged</option></select></div></div><Notice error={error}/>{loading?<p className="panel-pad">Loading rolls…</p>:<Table columns={[{key:"rollCode",label:"Roll ID",render:r=><b className="mono">{r.rollCode}</b>},{key:"product",label:"Product",render:r=>r.product?.name||"—"},{key:"originalLengthM",label:"Original",render:r=>`${fmt(r.originalLengthM)} m`},{key:"remainingLengthM",label:"Remaining",render:r=><b>{fmt(r.remainingLengthM)} m</b>},{key:"vendor",label:"Vendor",render:r=>r.vendor?.name||"—"},{key:"status",label:"Status",render:r=><span className={`tag ${r.status==="AVAILABLE"?"tag-green":r.status==="DAMAGED"?"tag-red":"tag-grey"}`}>{r.status}</span>},{key:"receivedAt",label:"Received",render:r=>date(r.receivedAt)}]} rows={rolls||[]}/>}</section>
}

function Receive() {
  const { data: products } = useLoad("/products", []);
  const { data: vendors } = useLoad("/vendors", []);

  // Fetch total number of rolls received from MongoDB
  const {
    data: receivedCount,
    reload: reloadReceivedCount
  } = useLoad("/stock/received-count", []);

  const totalRollsReceived =
    receivedCount?.totalRollsReceived || 0;

  const [form, setForm] = useState({
    productId: "",
    vendorId: "",
    rollCount: 1,
    lengthPerRoll: 100,
    purchaseRef: "",
    note: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (products?.length && !form.productId) {
      setForm(f => ({
        ...f,
        productId: products[0]._id
      }));
    }
  }, [products]);

  const update = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  async function submit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setBusy(true);

    try {
      const r = await api.post("/stock/receive", {
        ...form,
        rollCount: Number(form.rollCount),
        lengthPerRoll: Number(form.lengthPerRoll)
      });

      setSuccess(
        `${r.data.message} Total added: ${fmt(r.data.totalMetres)} metres.`
      );

      // Refresh the received-roll counter after successful receipt
      await reloadReceivedCount();

      // Reset receipt fields but preserve selected product and vendor
      setForm(f => ({
        ...f,
        rollCount: 1,
        purchaseRef: "",
        note: ""
      }));

    } catch (e) {
      setError(e.message || "Unable to record goods receipt.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead
        eyebrow="STOCK OPERATIONS"
        title="Receive new stock"
        desc="Record a goods receipt. Every roll is created with a unique traceable ID."
      />

      <Notice error={error} success={success} />

      <div className="form-layout">

        <form
          className="panel form-panel"
          onSubmit={submit}
        >

          <div className="panel-head">
            <div>
              <h3>Goods receipt</h3>
              <p>Enter the purchased roll details.</p>
            </div>

            {/* Dynamic received-roll counter */}
            <span className="step-badge">
              {String(totalRollsReceived).padStart(2, "0")} / RECEIVED
            </span>
          </div>

          <label>
            Product

            <select
              name="productId"
              required
              value={form.productId}
              onChange={update}
            >
              <option value="">Select product</option>

              {(products || []).map(p => (
                <option
                  key={p._id}
                  value={p._id}
                >
                  {p.name} · {p.sku}
                </option>
              ))}
            </select>
          </label>

          <label>
            Vendor

            <select
              name="vendorId"
              value={form.vendorId}
              onChange={update}
            >
              <option value="">Select vendor (optional)</option>

              {(vendors || []).map(v => (
                <option
                  key={v._id}
                  value={v._id}
                >
                  {v.name}
                </option>
              ))}
            </select>
          </label>

          <div className="two-fields">

            <label>
              Number of rolls

              <input
                name="rollCount"
                type="number"
                min="1"
                max="500"
                required
                value={form.rollCount}
                onChange={update}
              />
            </label>

            <label>
              Length per roll (metres)

              <input
                name="lengthPerRoll"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.lengthPerRoll}
                onChange={update}
              />
            </label>

          </div>

          <label>
            Invoice / purchase reference

            <input
              name="purchaseRef"
              placeholder="e.g. INV-2026-104"
              value={form.purchaseRef}
              onChange={update}
            />
          </label>

          <label>
            Notes

            <textarea
              name="note"
              rows="3"
              placeholder="Optional receipt notes"
              value={form.note}
              onChange={update}
            />
          </label>

          <button
            className="btn btn-primary full"
            disabled={busy || !products?.length}
            type="submit"
          >
            {busy ? "Saving receipt..." : "Confirm goods receipt"}
            <ArrowDownToLine size={16} />
          </button>

        </form>

        <aside className="panel info-panel">

          <div className="info-icon">
            <Boxes size={22} />
          </div>

          <h3>Receipt summary</h3>

          <p>
            Estimated stock addition based on the values entered.
          </p>

          <div className="summary-line">
            <span>Roll count</span>
            <b>{fmt(form.rollCount)}</b>
          </div>

          <div className="summary-line">
            <span>Length per roll</span>
            <b>{fmt(form.lengthPerRoll)} m</b>
          </div>

          <div className="summary-total">
            <span>Total metres added</span>
            <b>
              {fmt(
                (Number(form.rollCount) || 0) *
                (Number(form.lengthPerRoll) || 0)
              )} m
            </b>
          </div>

          <div className="info-note">
            <ShieldCheck size={17} />
            The system creates a unique ID for each roll and records the receipt in stock history.
          </div>

        </aside>

      </div>
    </>
  );
}



function Cut() {

  const { data: rolls, reload } = useLoad("/rolls?status=AVAILABLE", []);

  const {
    data: cutTransactions,
    reload: reloadCuts
  } = useLoad("/transactions?type=CUT", []);

  const [rollId, setRollId] = useState("");
  const [length, setLength] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (rolls?.length && !rollId) {
      setRollId(rolls[0]._id);
    }
  }, [rolls]);

  const selected = rolls?.find(r => r._id === rollId);

  const cutValue = Number(length);
  const currentBalance = Number(selected?.remainingLengthM || 0);

  const exceedsBalance =
    !!selected &&
    length !== "" &&
    Number.isFinite(cutValue) &&
    cutValue > currentBalance;

  const remaining = selected
    ? Math.max(
        0,
        currentBalance -
          (Number.isFinite(cutValue) ? cutValue : 0)
      )
    : 0;

  // All recorded cuts across every product
  const totalCuts = Array.isArray(cutTransactions)
    ? cutTransactions.length
    : 0;

  // Cuts made from the selected physical roll
  const selectedRollCuts = selected
    ? (cutTransactions || []).filter(
        t => String(t.roll?._id || t.roll) === String(selected._id)
      ).length
    : 0;

  // Cuts made across all rolls of the selected product
  const selectedProductCuts = selected
    ? (cutTransactions || []).filter(
        t => String(t.product?._id || t.product) === String(
          selected.product?._id || selected.product
        )
      ).length
    : 0;

  async function submit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!selected) {
      setError("Please select an available roll.");
      return;
    }

    if (!Number.isFinite(cutValue) || cutValue <= 0) {
      setError("Enter a valid cutting length greater than zero.");
      return;
    }

    if (exceedsBalance) {
      setError(
        `Insufficient stock! You entered ${fmt(cutValue)} m, but only ${fmt(currentBalance)} m is available. Please enter ${fmt(currentBalance)} m or less.`
      );
      return;
    }

    setBusy(true);

    try {
      const r = await api.post("/stock/cut", {
        rollId,
        cutLengthM: cutValue,
        note
      });

      setSuccess(
        `${r.data.message} New balance: ${fmt(r.data.roll.remainingLengthM)} m.`
      );

      setLength("");
      setNote("");

      await reload();
      await reloadCuts();

    } catch (e) {
      setError(
        e.message || "Unable to record the cut. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead
        eyebrow="STOCK OPERATIONS"
        title="Tape cutting"
        desc="Reduce the balance on the selected physical roll without creating a replacement roll."
      />

      <Notice error={error} success={success} />

      <div className="form-layout">
        <form className="panel form-panel" onSubmit={submit}>
          <div className="panel-head">
            <div>
              <h3>Record a cut</h3>
              <p>Choose an available roll and enter the cut length.</p>
            </div>

            <span className="step-badge">TAPE CUTTING</span>
          </div>

          <div className="cut-count-grid">
            <div className="cut-count-card">
              <small>TOTAL CUTS</small>
              <b>{totalCuts}</b>
              <span>All products</span>
            </div>

            <div className="cut-count-card">
              <small>SELECTED ROLL</small>
              <b>{selectedRollCuts}</b>
              <span>Individual roll cuts</span>
            </div>

            <div className="cut-count-card">
              <small>SELECTED PRODUCT</small>
              <b>{selectedProductCuts}</b>
              <span>All rolls of this product</span>
            </div>
          </div>

          <label>
            Available roll

            <select
              value={rollId}
              required
              onChange={e => {
                setRollId(e.target.value);
                setError("");
                setSuccess("");
                setLength("");
              }}
            >
              <option value="">Select roll</option>

              {(rolls || []).map(r => (
                <option value={r._id} key={r._id}>
                  {r.rollCode} · {r.product?.name} · {fmt(r.remainingLengthM)} m left
                </option>
              ))}
            </select>
          </label>

          {selected && (
            <div className="roll-balance">
              <div>
                <small>SELECTED ROLL</small>
                <b>{selected.rollCode}</b>
              </div>

              <div>
                <small>CURRENT BALANCE</small>
                <b>{fmt(currentBalance)} m</b>
              </div>
            </div>
          )}

          <label>
            Cut length (metres)

            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={length}
              onChange={e => {
                setLength(e.target.value);
                setError("");
                setSuccess("");
              }}
            />
          </label>

          {exceedsBalance && (
            <div className="notice error" role="alert">
              <AlertTriangle size={18} />
              <div>
                <b>Insufficient stock! Cutting limit exceeded.</b>
                <div>
                  You entered {fmt(cutValue)} m, but this roll has only{" "}
                  {fmt(currentBalance)} m remaining.
                </div>
                <div>
                  Please enter {fmt(currentBalance)} m or less.
                </div>
              </div>
            </div>
          )}

          <label>
            Notes

            <textarea
              rows="3"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Optional job / work order reference"
            />
          </label>

          <button
            className="btn btn-primary full"
            type="submit"
            disabled={
              busy ||
              !selected ||
              !length ||
              !Number.isFinite(cutValue) ||
              cutValue <= 0
            }
          >
            {busy ? "Recording cut…" : "Confirm tape cut"}
            <Scissors size={16} />
          </button>
        </form>

        <aside className="panel info-panel">
          <div className="info-icon">
            <Scissors size={22} />
          </div>

          <h3>Cut calculation</h3>
          <p>Remaining length is calculated on the same roll.</p>

          <div className="cut-visual">
            <div className="cut-bar">
              <span
                style={{
                  width: `${
                    selected && currentBalance > 0
                      ? Math.min(
                          100,
                          (remaining / currentBalance) * 100
                        )
                      : 0
                  }%`
                }}
              />
            </div>

            <div className="cut-labels">
              <span>After cut</span>
              <b>{fmt(remaining)} m</b>
            </div>
          </div>

          <div className="summary-line">
            <span>Current length</span>
            <b>{fmt(currentBalance)} m</b>
          </div>

          <div className="summary-line">
            <span>Cut length</span>
            <b className="negative">− {fmt(length)} m</b>
          </div>

          <div className="summary-total">
            <span>New remaining length</span>
            <b>{fmt(remaining)} m</b>
          </div>

          <div className="info-note">
            <ShieldCheck size={17} />
            Cutting more than the available length is blocked.
            A depleted roll is automatically marked unavailable.
          </div>
        </aside>
      </div>
    </>
  );
}

function Damage() {
  const { data: rolls, reload } = useLoad("/rolls?status=AVAILABLE", []);
  const [rollId, setRollId] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (rolls?.length && !rollId) {
      setRollId(rolls[0]._id);
    }
  }, [rolls]);

  const selected = (rolls || []).find(r => r._id === rollId);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selected) {
      setError("Please select an available roll.");
      return;
    }

    if (!note.trim()) {
      setError("Please enter the reason for the damage.");
      return;
    }

    if (!window.confirm(
      `Are you sure you want to mark ${selected.rollCode} as damaged? This roll will be removed from available stock.`
    )) return;

    setBusy(true);

    try {
      const r = await api.post("/stock/damage", {
        rollId,
        note: note.trim()
      });

      setSuccess(r.data.message);
      setRollId("");
      setNote("");
      await reload();
    } catch (e) {
      setError(e.message || "Unable to report damaged roll.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead
        eyebrow="STOCK OPERATIONS"
        title="Report damaged roll"
        desc="Record damaged tape rolls and remove them from usable inventory."
      />

      <Notice error={error} success={success} />

      <div className="form-layout">
        <form className="panel form-panel" onSubmit={submit}>
          <div className="panel-head">
            <div>
              <h3>Damage report</h3>
              <p>Select the affected physical roll and explain the damage.</p>
            </div>
            <span className="step-badge">DAMAGE REPORT</span>
          </div>

          <label>
            Available roll
            <select
              value={rollId}
              required
              onChange={e => {
                setRollId(e.target.value);
                setError("");
                setSuccess("");
              }}
            >
              <option value="">Select roll</option>
              {(rolls || []).map(r => (
                <option value={r._id} key={r._id}>
                  {r.rollCode} · {r.product?.name} · {fmt(r.remainingLengthM)} m left
                </option>
              ))}
            </select>
          </label>

          {selected && (
            <div className="roll-balance">
              <div>
                <small>SELECTED ROLL</small>
                <b>{selected.rollCode}</b>
              </div>
              <div>
                <small>REMAINING LENGTH</small>
                <b>{fmt(selected.remainingLengthM)} m</b>
              </div>
            </div>
          )}

          <label>
            Damage reason / notes
            <textarea
              rows="4"
              required
              value={note}
              onChange={e => {
                setNote(e.target.value);
                setError("");
              }}
              placeholder="Example: Roll damaged during handling, adhesive contamination, torn tape..."
            />
          </label>

          <button
            className="btn btn-primary full"
            type="submit"
            disabled={busy || !selected || !note.trim()}
          >
            {busy ? "Reporting damage..." : "Confirm damaged roll"}
            <AlertTriangle size={16} />
          </button>
        </form>

        <aside className="panel info-panel">
          <div className="info-icon">
            <ShieldCheck size={22} />
          </div>
          <h3>Damage handling</h3>
          <p>Reporting damage changes the roll's inventory status.</p>

          <div className="summary-line">
            <span>Current status</span>
            <b>Available</b>
          </div>
          <div className="summary-line">
            <span>After reporting</span>
            <b className="negative">Damaged</b>
          </div>
          <div className="info-note">
            <ShieldCheck size={17} />
            The roll will be excluded from available stock and the damage will be recorded in stock history.
          </div>
        </aside>
      </div>
    </>
  );
}

function Adjustment() {
  const {
    data: rolls,
    reload: reloadRolls
  } = useLoad("/rolls", []);

  const [form, setForm] = useState({
    rollId: "",
    direction: "DECREASE",
    quantityM: 1,
    note: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const availableRolls = (rolls || []).filter(
    roll => roll.status === "AVAILABLE"
  );

  const selectedRoll = availableRolls.find(
    roll => roll._id === form.rollId
  );

  const currentLength = Number(
    selectedRoll?.remainingLengthM || 0
  );

  const originalLength = Number(
    selectedRoll?.originalLengthM || 0
  );

  const adjustmentQuantity = Number(form.quantityM) || 0;

  const previewLength = selectedRoll
  ? (
      form.direction === "INCREASE"
        ? currentLength + adjustmentQuantity
        : currentLength - adjustmentQuantity
    )
  : null;

  const update = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  async function submit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedRoll) {
      setError("Please select an available roll.");
      return;
    }

    if (adjustmentQuantity <= 0) {
      setError("Enter a valid adjustment quantity.");
      return;
    }

    if (!form.note.trim()) {
      setError("Please enter the adjustment reason.");
      return;
    }

    if (
      form.direction === "DECREASE" &&
      adjustmentQuantity > currentLength
    ) {
      setError("Adjustment cannot exceed the remaining length.");
      return;
    }

    if (
      form.direction === "INCREASE" &&
      adjustmentQuantity > originalLength - currentLength
    ) {
      setError("Adjustment cannot exceed the original roll length.");
      return;
    }

    setBusy(true);

    try {
      const response = await api.post("/stock/adjust", {
        rollId: form.rollId,
        direction: form.direction,
        quantityM: adjustmentQuantity,
        note: form.note
      });

      setSuccess(
        `${response.data.message} New balance: ${fmt(response.data.remainingLengthM)} m.`
      );

      setForm({
        rollId: "",
        direction: "DECREASE",
        quantityM: 1,
        note: ""
      });

      await reloadRolls();

    } catch (e) {
      setError(
        e.response?.data?.message ||
        e.message ||
        "Unable to adjust stock."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead
        eyebrow="STOCK OPERATIONS"
        title="Stock adjustment"
        desc="Correct individual roll balances after physical stock verification."
      />

      <Notice error={error} success={success} />

      <div className="form-layout">

        <form
          className="panel form-panel"
          onSubmit={submit}
        >
          <div className="panel-head">
            <div>
              <h3>Adjust roll quantity</h3>
              <p>Choose a roll and record the correction.</p>
            </div>

            <span className="step-badge">
              STOCK / ADJUST
            </span>
          </div>

          <label>
            Available roll

            <select
              name="rollId"
              value={form.rollId}
              onChange={update}
              required
            >
              <option value="">Select roll</option>

              {availableRolls.map(roll => (
                <option
                  key={roll._id}
                  value={roll._id}
                >
                  {roll.rollCode} · {roll.product?.name || "Product"} · {roll.remainingLengthM} m
                </option>
              ))}
            </select>
          </label>

          {selectedRoll && (
            <div className="info-note">
              Current balance: <b>{fmt(currentLength)} m</b>
              {" "}· Original length: <b>{fmt(originalLength)} m</b>
            </div>
          )}

          <label>
            Adjustment type

            <select
              name="direction"
              value={form.direction}
              onChange={update}
            >
              <option value="DECREASE">Decrease stock</option>
              <option value="INCREASE">Increase stock</option>
            </select>
          </label>

          <label>
            Adjustment quantity (metres)

            <input
              name="quantityM"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={form.quantityM}
              onChange={update}
            />
          </label>

          <label>
            Reason for adjustment

            <textarea
              name="note"
              rows="3"
              required
              placeholder="e.g. Physical stock measurement correction"
              value={form.note}
              onChange={update}
            />
          </label>

         <div className="panel">
  <div className="summary-line">
    <span>Current stock</span>
    <b>{selectedRoll ? `${fmt(currentLength)} m` : "Select a roll"}</b>
  </div>

  <div className="summary-line">
    <span>Adjustment</span>
    <b>
      {selectedRoll
        ? `${form.direction === "INCREASE" ? "+" : "−"}${fmt(adjustmentQuantity)} m`
        : "—"}
    </b>
  </div>

  <div className="summary-total">
    <span>New balance</span>
    <b>
      {selectedRoll ? `${fmt(previewLength)} m` : "—"}
    </b>
  </div>
</div>

          <button
            className="btn btn-primary full"
            type="submit"
            disabled={busy || !availableRolls.length}
          >
            {busy ? "Saving adjustment..." : "Confirm adjustment"}
          </button>

        </form>

        <aside className="panel info-panel">
          <div className="info-icon">
            <Boxes size={22} />
          </div>

          <h3>Adjustment guidelines</h3>

          <p>
            Use this feature only when the physical roll quantity
            differs from the recorded quantity.
          </p>

          <div className="summary-line">
            <span>Increase limit</span>
            <b>Original length</b>
          </div>

          <div className="summary-line">
            <span>Decrease limit</span>
            <b>Current balance</b>
          </div>

          <div className="info-note">
            Every adjustment is recorded in stock history with its
            quantity and reason.
          </div>
        </aside>

      </div>
    </>
  );
}




function History(){
 const [type,setType]=useState(""); const {data,error,loading}=useLoad(`/transactions${type?`?type=${type}`:""}`,[type]);
 return <><PageHead eyebrow="AUDIT TRAIL" title="Stock history" desc="A chronological record of receipts, cuts, damage and adjustments."/><Notice error={error}/><section className="panel"><div className="toolbar"><div><h3>Inventory movements</h3><p className="muted">Latest 300 transactions</p></div><select value={type} onChange={e=>setType(e.target.value)}><option value="">All movements</option><option value="RECEIPT">Receipts</option><option value="CUT">Cuts</option><option value="DAMAGE">Damaged stock</option><option value="ADJUSTMENT">Adjustments</option></select></div>{loading?<p className="panel-pad">Loading history…</p>:<Table columns={[{key:"createdAt",label:"Date & time",render:r=>date(r.createdAt)},{key:"type",label:"Movement",render:r=><span className={`tag ${r.type==="RECEIPT"?"tag-green":r.type==="DAMAGE"?"tag-red":"tag-grey"}`}>{r.type}</span>},{key:"product",label:"Product",render:r=><b>{r.product?.name||"—"}</b>},{key:"roll",label:"Roll ID",render:r=><span className="mono">{r.roll?.rollCode||"—"}</span>},{key:"quantityM",label:"Quantity",render:r=><b>{fmt(r.quantityM)} m</b>},{key:"vendor",label:"Vendor",render:r=>r.vendor?.name||"—"},{key:"note",label:"Notes"}]} rows={data||[]}/>}</section></>;
}
function Products(){
 const {data,reload,error}=useLoad("/products?includeInactive=true",[]); const [editing,setEditing]=useState(null),[form,setForm]=useState({name:"",sku:"",category:"Industrial Tape",type:"",widthMm:0,thicknessMm:0,brand:"",manufacturer:"Motobond Industries",standardRollLengthM:100,purchasePrice:0,sellingPrice:0,minStockM:100}),[msg,setMsg]=useState(""),[err,setErr]=useState("");
 const open=p=>{setEditing(p?._id||"new");setForm(p?{...p}: {name:"",sku:"",category:"Industrial Tape",type:"",widthMm:0,thicknessMm:0,brand:"",manufacturer:"Motobond Industries",standardRollLengthM:100,purchasePrice:0,sellingPrice:0,minStockM:100})};
 const change=e=>setForm({...form,[e.target.name]:e.target.type==="number"?Number(e.target.value):e.target.value});
 async function save(e){e.preventDefault();setErr("");try{if(editing==="new")await api.post("/products",form);else await api.put(`/products/${editing}`,form);setEditing(null);setMsg("Product saved.");reload()}catch(e){setErr(e.message)}}
 async function deactivate(id){if(!confirm("Deactivate this product? It will no longer appear in the active catalogue."))return;try{await api.delete(`/products/${id}`);reload()}catch(e){setErr(e.message)}}
 return <><PageHead eyebrow="CATALOGUE MANAGEMENT" title="Products" desc="Manage tape specifications, pricing and low-stock thresholds." action={<button className="btn btn-primary" onClick={()=>open()}><Plus size={16}/> Add product</button>}/><Notice error={error||err} success={msg}/>{editing&&<form className="panel product-form" onSubmit={save}><div className="panel-head"><h3>{editing==="new"?"Add product":"Edit product"}</h3><button type="button" className="icon-btn" onClick={()=>setEditing(null)}><X/></button></div><div className="form-grid">{[["name","Product name","text"],["sku","SKU","text"],["category","Category","text"],["type","Tape type","text"],["widthMm","Width (mm)","number"],["thicknessMm","Thickness (mm)","number"],["brand","Brand","text"],["manufacturer","Manufacturer","text"],["standardRollLengthM","Standard roll length (m)","number"],["purchasePrice","Purchase price / m (₹)","number"],["sellingPrice","Selling price / m (₹)","number"],["minStockM","Minimum stock (m)","number"]].map(([name,label,type])=><label key={name}>{label}<input required={["name","sku"].includes(name)} type={type} min={type==="number"?0:undefined} step={type==="number"?"any":undefined} name={name} value={form[name]??""} onChange={change}/></label>)}</div><button className="btn btn-primary">Save product</button></form>}<section className="panel"><Table columns={[{key:"name",label:"Product",render:r=><b>{r.name}</b>},{key:"sku",label:"SKU"},{key:"category",label:"Category"},{key:"standardRollLengthM",label:"Std. length",render:r=>`${fmt(r.standardRollLengthM)} m`},{key:"purchasePrice",label:"Purchase / m",render:r=>money(r.purchasePrice)},{key:"minStockM",label:"Min. stock",render:r=>`${fmt(r.minStockM)} m`},{key:"active",label:"Status",render:r=><span className={`tag ${r.active?"tag-green":"tag-grey"}`}>{r.active?"Active":"Inactive"}</span>},{key:"actions",label:"Actions",render:r=><div className="action-links"><button onClick={()=>open(r)}>Edit</button>{r.active&&<button onClick={()=>deactivate(r._id)}>Deactivate</button>}</div>}]} rows={data||[]}/></section></>;
}

function VendorPurchaseHistory({ vendor, onClose }) {
  const {
    data: purchases,
    error,
    loading
  } = useLoad(`/vendors/${vendor._id}/purchases`, [vendor._id]);

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Purchase history</h3>
          <p>
            Goods receipts recorded for {vendor.name}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
        >
          Close
        </button>
      </div>

      <Notice error={error} />

      {loading ? (
        <p className="panel-pad">Loading purchase history...</p>
      ) : (
        <Table
          columns={[
            {
              key: "createdAt",
              label: "Date",
              render: r => date(r.createdAt)
            },
            {
              key: "product",
              label: "Product",
              render: r => (
                <b>{r.product?.name || "—"}</b>
              )
            },
            {
              key: "roll",
              label: "Roll reference",
              render: r => (
                <span className="mono">
                  {r.roll?.rollCode || "—"}
                </span>
              )
            },
            {
              key: "quantityM",
              label: "Quantity received",
              render: r => (
                <b>{fmt(r.quantityM)} m</b>
              )
            },
            {
              key: "note",
              label: "Notes",
              render: r => r.note || "—"
            }
          ]}
          rows={purchases || []}
          empty="No purchase history found for this vendor."
        />
      )}
    </section>
  );
}



function Vendors() {
  const { data, reload, error } = useLoad("/vendors", []);

  const emptyForm = {
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [historyVendor, setHistoryVendor] = useState(null);

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setErr("");
    setSuccess("");
  }

  function startEdit(vendor) {
    setEditingId(vendor._id);

    setForm({
      name: vendor.name || "",
      contactPerson: vendor.contactPerson || "",
      email: vendor.email || "",
      phone: vendor.phone || "",
      address: vendor.address || ""
    });

    setErr("");
    setSuccess("");
  }

  async function submit(e) {
    e.preventDefault();

    setErr("");
    setSuccess("");

    try {
      if (editingId) {
        await api.put(`/vendors/${editingId}`, form);
        setSuccess("Vendor updated successfully.");
      } else {
        await api.post("/vendors", form);
        setSuccess("Vendor added successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);

      await reload();

    } catch (e) {
      setErr(e.response?.data?.message || e.message);
    }
  }

  async function remove(id) {
    if (!confirm("Deactivate this vendor?")) return;

    setErr("");
    setSuccess("");

    try {
      await api.delete(`/vendors/${id}`);

      setSuccess("Vendor deactivated successfully.");

      if (historyVendor?._id === id) {
        setHistoryVendor(null);
      }

      await reload();

    } catch (e) {
      setErr(e.response?.data?.message || e.message);
    }
  }

  return (
    <>
      <PageHead
        eyebrow="SUPPLIER DIRECTORY"
        title="Vendors"
        desc="Maintain supplier contacts and review supplier relationships."
      />

      <Notice error={error || err} success={success} />

      {/* PURCHASE HISTORY - DISPLAYED NEAR THE TOP */}
      {historyVendor && (
        <VendorPurchaseHistory
          vendor={historyVendor}
          onClose={() => setHistoryVendor(null)}
        />
      )}

      <div className="form-layout vendor-layout">

        {/* ADD / EDIT VENDOR FORM */}
        <form className="panel form-panel" onSubmit={submit}>
          <h3>{editingId ? "Edit vendor" : "Add vendor"}</h3>

          <p className="muted">
            {editingId
              ? "Update supplier contact details"
              : "Supplier contact details"}
          </p>

          {[
            ["name", "Vendor name"],
            ["contactPerson", "Contact person"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["address", "Address"]
          ].map(([name, label]) => (
            <label key={name}>
              {label}

              <input
                required={name === "name"}
                name={name}
                value={form[name]}
                onChange={e =>
                  setForm({
                    ...form,
                    [name]: e.target.value
                  })
                }
              />
            </label>
          ))}

          <button className="btn btn-primary full" type="submit">
            {editingId
              ? "Save changes"
              : <><Plus size={16} /> Add vendor</>}
          </button>

          {editingId && (
            <button
              type="button"
              className="btn btn-secondary full"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}
        </form>

        {/* VENDOR DIRECTORY */}
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Vendor directory</h3>
              <p>Active suppliers</p>
            </div>
          </div>

          <Table
            columns={[
              {
                key: "name",
                label: "Vendor",
                render: r => <b>{r.name}</b>
              },
              {
                key: "contactPerson",
                label: "Contact"
              },
              {
                key: "email",
                label: "Email"
              },
              {
                key: "phone",
                label: "Phone"
              },
              {
                key: "actions",
                label: "Actions",
                render: r => (
                  <div className="table-actions">

                    <button
                      type="button"
                      onClick={() => startEdit(r)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setHistoryVendor(r);
                        setErr("");
                        setSuccess("");
                      }}
                    >
                      History
                    </button>

                    <button
                      type="button"
                      onClick={() => remove(r._id)}
                    >
                      Deactivate
                    </button>

                  </div>
                )
              }
            ]}
            rows={data || []}
          />
        </section>

      </div>
    </>
  );
}



function NotFound(){return <div className="panel panel-pad"><h2>Page not found</h2><Link to="/">Return home</Link></div>}
export default function App() {
  return (
    <>
      <RouteSEO />

      <Routes>
        <Route path="/" element={<Landing />} />

        <Route
          path="/employee/*"
          element={
            <Shell>
              <Routes>
                <Route path="inventory" element={<Inventory />} />
                <Route path="rolls" element={<RollList />} />
                <Route path="receive" element={<Receive />} />
                <Route path="cut" element={<Cut />} />
                <Route path="damage" element={<Damage />} />
                <Route path="adjustment" element={<Adjustment />} />
                <Route path="history" element={<History />} />
                <Route path="*" element={<Inventory />} />
              </Routes>
            </Shell>
          }
        />

        
<Route
  path="/admin/*"
  element={
    <Shell>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="rolls" element={<RollList />} />
        <Route path="receive" element={<Receive />} />
        <Route path="cut" element={<Cut />} />
        <Route path="damage" element={<Damage />} />
        <Route path="adjustment" element={<Adjustment />} />
        <Route path="history" element={<History />} />
        <Route path="products" element={<Products />} />
        <Route path="vendors" element={<Vendors />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Shell>
  }
/>


        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}