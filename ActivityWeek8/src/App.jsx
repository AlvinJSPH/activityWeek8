import { useState, useEffect } from 'react';
import { supabase } from './supabase';

function App() {
  const [activeTab, setActiveTab] = useState('products');
  const [data, setData] = useState({
    products: [],
    categories: [],
    suppliers: [],
    sales: []
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [productForm, setProductForm] = useState({ name: '', price: '', quantity: '', category_id: '', supplier_id: '' });
  const [categoryForm, setCategoryForm] = useState({ category: '' });
  const [supplierForm, setSupplierForm] = useState({ supplier: '', address: '', email: '', contact_number: '' });
  const [saleForm, setSaleForm] = useState({ product_id: '', quantity: '' });

  const tableMap = {
    products: 'product_list',
    categories: 'product_categories',
    suppliers: 'product_suppliers',
    sales: 'sales'
  };

  const idMap = {
    products: 'id',
    categories: 'id',
    suppliers: 'id',
    sales: 'sales_id'
  };

  useEffect(() => {
    fetchData(activeTab);
  }, [activeTab]);

  const fetchData = async (tab) => {
    const tableName = tableMap[tab];
    const { data: result, error } = await supabase.from(tableName).select('*').order(idMap[tab], { ascending: true });
    
    if (error) {
      console.error(`Error fetching ${tableName}:`, error);
      alert(`Connection Error (${tableName}): ${error.message}`);
    } else {
      setData(prev => ({ ...prev, [tab]: result || [] }));
    }
  };

  const resetForms = () => {
    setProductForm({ name: '', price: '', quantity: '', category_id: '', supplier_id: '' });
    setCategoryForm({ category: '' });
    setSupplierForm({ supplier: '', address: '', email: '', contact_number: '' });
    setSaleForm({ product_id: '', quantity: '' });
    setIsEditing(false);
    setEditId(null);
  };

  const handleDelete = async (tab, id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    const tableName = tableMap[tab];
    const idColumn = idMap[tab];
    const { error } = await supabase.from(tableName).delete().eq(idColumn, id);
    if (error) alert("Error deleting: " + error.message);
    else fetchData(tab);
  };

  const handleEditClick = (tab, item) => {
    setIsEditing(true);
    setEditId(item[idMap[tab]]);
    if (tab === 'products') setProductForm({ name: item.product_name, price: item.product_price, quantity: item.product_quantity, category_id: item.category_id, supplier_id: item.supplier_id });
    if (tab === 'categories') setCategoryForm({ category: item.category });
    if (tab === 'suppliers') setSupplierForm({ supplier: item.supplier, address: item.address, email: item.email, contact_number: item.contact_number });
    if (tab === 'sales') setSaleForm({ product_id: item.product_id, quantity: item.quantity });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      product_name: productForm.name,
      product_price: parseFloat(productForm.price),
      product_quantity: parseInt(productForm.quantity),
      category_id: productForm.category_id ? parseInt(productForm.category_id) : null,
      supplier_id: productForm.supplier_id ? parseInt(productForm.supplier_id) : null
    };

    const { error } = isEditing 
      ? await supabase.from('product_list').update(payload).eq('id', editId)
      : await supabase.from('product_list').insert([payload]);

    if (error) alert("Error: " + error.message);
    else { resetForms(); fetchData('products'); }
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    const { error } = isEditing
      ? await supabase.from('product_categories').update({ category: categoryForm.category }).eq('id', editId)
      : await supabase.from('product_categories').insert([{ category: categoryForm.category }]);

    if (error) alert("Error: " + error.message);
    else { resetForms(); fetchData('categories'); }
  };

  const handleSupplierSubmit = async (e) => {
    e.preventDefault();
    const { error } = isEditing
      ? await supabase.from('product_suppliers').update(supplierForm).eq('id', editId)
      : await supabase.from('product_suppliers').insert([supplierForm]);

    if (error) alert("Error: " + error.message);
    else { resetForms(); fetchData('suppliers'); }
  };

  const handleSaleSubmit = async (e) => {
    e.preventDefault();
    const payload = { product_id: parseInt(saleForm.product_id), quantity: parseInt(saleForm.quantity) };
    const { error } = isEditing
      ? await supabase.from('sales').update(payload).eq('sales_id', editId)
      : await supabase.from('sales').insert([payload]);

    if (error) alert("Error: " + error.message);
    else { resetForms(); fetchData('sales'); }
  };

  const navButtonStyle = (tabName) => ({
    padding: '10px 20px',
    cursor: 'pointer',
    border: 'none',
    backgroundColor: activeTab === tabName ? '#007bff' : '#e9ecef',
    color: activeTab === tabName ? '#fff' : '#333',
    fontWeight: 'bold',
    borderRadius: '4px'
  });

  const inputStyle = { padding: '10px', borderRadius: '4px', border: '1px solid #ccc', flex: '1', minWidth: '150px' };
  const buttonStyle = { padding: '10px 20px', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' };
  const editBtnStyle = { padding: '5px 10px', backgroundColor: '#ffc107', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' };
  const deleteBtnStyle = { padding: '5px 10px', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' };
  const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px' };
  const thStyle = { textAlign: 'left', padding: '12px', borderBottom: '2px solid #ddd', backgroundColor: '#f4f4f4' };
  const tdStyle = { padding: '12px', borderBottom: '1px solid #eee' };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '20px' }}>Inventory Dashboard</h1>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', justifyContent: 'center' }}>
        {['products', 'categories', 'suppliers', 'sales'].map(tab => (
          <button key={tab} style={navButtonStyle(tab)} onClick={() => { setActiveTab(tab); resetForms(); }}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <section style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#fdfdfd', marginBottom: '20px' }}>
        <h2>{isEditing ? 'Edit' : 'Add'} {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
        
        {activeTab === 'products' && (
          <form onSubmit={handleProductSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input style={inputStyle} type="text" placeholder="Product Name" required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
            <input style={inputStyle} type="number" step="0.01" placeholder="Price" required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
            <input style={inputStyle} type="number" placeholder="Quantity" required value={productForm.quantity} onChange={e => setProductForm({...productForm, quantity: e.target.value})} />
            <select style={inputStyle} value={productForm.category_id} onChange={e => setProductForm({...productForm, category_id: e.target.value})}>
              <option value="">Select Category...</option>
              {data.categories.map(c => <option key={c.id} value={c.id}>{c.category}</option>)}
            </select>
            <select style={inputStyle} value={productForm.supplier_id} onChange={e => setProductForm({...productForm, supplier_id: e.target.value})}>
              <option value="">Select Supplier...</option>
              {data.suppliers.map(s => <option key={s.id} value={s.id}>{s.supplier}</option>)}
            </select>
            <button style={buttonStyle} type="submit">{isEditing ? 'Update' : 'Add'} Product</button>
            {isEditing && <button type="button" style={{...buttonStyle, backgroundColor: '#6c757d'}} onClick={resetForms}>Cancel</button>}
          </form>
        )}

        {activeTab === 'categories' && (
          <form onSubmit={handleCategorySubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input style={inputStyle} type="text" placeholder="Category Name" required value={categoryForm.category} onChange={e => setCategoryForm({category: e.target.value})} />
            <button style={buttonStyle} type="submit">{isEditing ? 'Update' : 'Add'} Category</button>
            {isEditing && <button type="button" style={{...buttonStyle, backgroundColor: '#6c757d'}} onClick={resetForms}>Cancel</button>}
          </form>
        )}

        {activeTab === 'suppliers' && (
          <form onSubmit={handleSupplierSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input style={inputStyle} type="text" placeholder="Supplier Name" required value={supplierForm.supplier} onChange={e => setSupplierForm({...supplierForm, supplier: e.target.value})} />
            <input style={inputStyle} type="text" placeholder="Address" value={supplierForm.address} onChange={e => setSupplierForm({...supplierForm, address: e.target.value})} />
            <input style={inputStyle} type="email" placeholder="Email" value={supplierForm.email} onChange={e => setSupplierForm({...supplierForm, email: e.target.value})} />
            <input style={inputStyle} type="text" placeholder="Contact Number" value={supplierForm.contact_number} onChange={e => setSupplierForm({...supplierForm, contact_number: e.target.value})} />
            <button style={buttonStyle} type="submit">{isEditing ? 'Update' : 'Add'} Supplier</button>
            {isEditing && <button type="button" style={{...buttonStyle, backgroundColor: '#6c757d'}} onClick={resetForms}>Cancel</button>}
          </form>
        )}

        {activeTab === 'sales' && (
          <form onSubmit={handleSaleSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <select style={inputStyle} required value={saleForm.product_id} onChange={e => setSaleForm({...saleForm, product_id: e.target.value})}>
              <option value="">Select Product...</option>
              {data.products.map(p => <option key={p.id} value={p.id}>{p.product_name}</option>)}
            </select>
            <input style={inputStyle} type="number" placeholder="Quantity Sold" required value={saleForm.quantity} onChange={e => setSaleForm({...saleForm, quantity: e.target.value})} />
            <button style={buttonStyle} type="submit">{isEditing ? 'Update' : 'Record'} Sale</button>
            {isEditing && <button type="button" style={{...buttonStyle, backgroundColor: '#6c757d'}} onClick={resetForms}>Cancel</button>}
          </form>
        )}
      </section>

      <section style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#fdfdfd', overflowX: 'auto' }}>
        <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} List</h2>
        
        <table style={tableStyle}>
          <thead>
            <tr>
              {activeTab === 'products' && <> <th style={thStyle}>ID</th> <th style={thStyle}>Name</th> <th style={thStyle}>Price</th> <th style={thStyle}>Qty</th> <th style={thStyle}>Category</th> <th style={thStyle}>Supplier</th> </>}
              {activeTab === 'categories' && <> <th style={thStyle}>ID</th> <th style={thStyle}>Category</th> </>}
              {activeTab === 'suppliers' && <> <th style={thStyle}>ID</th> <th style={thStyle}>Supplier</th> <th style={thStyle}>Email</th> <th style={thStyle}>Contact</th> <th style={thStyle}>Address</th> </>}
              {activeTab === 'sales' && <> <th style={thStyle}>ID</th> <th style={thStyle}>Product ID</th> <th style={thStyle}>Qty Sold</th> <th style={thStyle}>Date</th> </>}
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data[activeTab].map(item => (
              <tr key={item[idMap[activeTab]]}>
                {activeTab === 'products' && <>
                  <td style={tdStyle}>{item.id}</td>
                  <td style={tdStyle}>{item.product_name}</td>
                  <td style={tdStyle}>${item.product_price}</td>
                  <td style={tdStyle}>{item.product_quantity}</td>
                  <td style={tdStyle}>{item.category_id}</td>
                  <td style={tdStyle}>{item.supplier_id}</td>
                </>}
                {activeTab === 'categories' && <>
                  <td style={tdStyle}>{item.id}</td>
                  <td style={tdStyle}>{item.category}</td>
                </>}
                {activeTab === 'suppliers' && <>
                  <td style={tdStyle}>{item.id}</td>
                  <td style={tdStyle}>{item.supplier}</td>
                  <td style={tdStyle}>{item.email}</td>
                  <td style={tdStyle}>{item.contact_number}</td>
                  <td style={tdStyle}>{item.address}</td>
                </>}
                {activeTab === 'sales' && <>
                  <td style={tdStyle}>{item.sales_id}</td>
                  <td style={tdStyle}>{item.product_id}</td>
                  <td style={tdStyle}>{item.quantity}</td>
                  <td style={tdStyle}>{new Date(item.date_sold).toLocaleDateString()}</td>
                </>}
                <td style={tdStyle}>
                  <button style={editBtnStyle} onClick={() => handleEditClick(activeTab, item)}>Edit</button>
                  <button style={deleteBtnStyle} onClick={() => handleDelete(activeTab, item[idMap[activeTab]])}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {data[activeTab].length === 0 && (
          <p style={{ color: '#777', textAlign: 'center', padding: '20px' }}>No records found in this table.</p>
        )}
      </section>
    </div>
  );
}

export default App;