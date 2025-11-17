import React, { useState, useEffect } from "react";
import API from "../api";

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newProduct, setNewProduct] = useState({ name: "", description: "", price: "", image: "", category: "General", stock: 10 });

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await API.get("/auth/users");
        setUsers(res.data.users);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const addSampleProduct = async (e) => {
    e.preventDefault();
    try {
      await API.post('/products', { ...newProduct, price: Number(newProduct.price) });
      alert('Product added');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add product');
    }
  };

  if (loading) {
    return (
      <div className="admin-panel">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-panel">
        <div className="error-container">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <h3>User Management</h3>
      <p>Manage all registered users and their roles</p>
      
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created At</th>
              <th>User ID</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="user-id">{user._id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="admin-stats">
        <div className="stat-card">
          <h4>Total Users</h4>
          <span className="stat-number">{users.length}</span>
        </div>
        <div className="stat-card">
          <h4>Admins</h4>
          <span className="stat-number">{users.filter(u => u.role === 'admin').length}</span>
        </div>
        <div className="stat-card">
          <h4>Regular Users</h4>
          <span className="stat-number">{users.filter(u => u.role === 'user').length}</span>
        </div>
      </div>

      <div className="admin-panel" style={{ marginTop: 20 }}>
        <h3>Add Sample Product</h3>
        <form onSubmit={addSampleProduct} className="auth-form">
          <div className="form-group"><label>Name</label><input value={newProduct.name} onChange={e=>setNewProduct({...newProduct,name:e.target.value})} /></div>
          <div className="form-group"><label>Description</label><input value={newProduct.description} onChange={e=>setNewProduct({...newProduct,description:e.target.value})} /></div>
          <div className="form-group"><label>Image URL</label><input value={newProduct.image} onChange={e=>setNewProduct({...newProduct,image:e.target.value})} placeholder="https://example.com/image.jpg" /></div>
          <div className="form-group"><label>Category</label><input value={newProduct.category} onChange={e=>setNewProduct({...newProduct,category:e.target.value})} /></div>
          <div className="form-group"><label>Price</label><input type="number" step="0.01" value={newProduct.price} onChange={e=>setNewProduct({...newProduct,price:e.target.value})} /></div>
          <button className="auth-button" type="submit">Add Product</button>
        </form>
      </div>
    </div>
  );
}

export default AdminPanel;
