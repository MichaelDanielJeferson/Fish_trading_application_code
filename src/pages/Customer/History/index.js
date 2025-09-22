import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import "./index.css";

function History() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const userId = localStorage.getItem("userId");  // Ambil userId dari localStorage

  const handleLogout = () => {
    // Menghapus semua data sesi pengguna
    localStorage.clear();
    
    // Arahkan ke halaman login dan hapus riwayat
    navigate("/", { replace: true });
  };

  // Fungsi untuk memotong teks jika lebih panjang dari maxLength
  const truncateText = (text, maxLength) => {
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  const fetchProductDetails = async (productId) => {
    try {
      const response = await fetch(`https://vjay-chuang.vercel.app/products/${productId}`);
      const productData = await response.json();
      return productData;
    } catch (error) {
      console.error("Error fetching product details:", error);
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("https://vjay-chuang.vercel.app/orders");
        if (response.ok) {
          const data = await response.json();
          const userOrders = data.filter((order) => order.userId === userId);

          console.log("Fetched orders:", userOrders); // Log untuk memeriksa data

          for (const order of userOrders) {
            // Ambil detail produk untuk setiap pesanan
            const productDetailsPromises = order.products.map(async (product) => {
              const productDetails = await fetchProductDetails(product.productId);
              return { ...product, ...productDetails };
            });

            // Tunggu hingga semua permintaan produk selesai
            order.products = await Promise.all(productDetailsPromises);
          }

          setOrders(userOrders);
        }
      } catch (error) {
        console.error("Error fetching order data:", error);
      }
    };

    fetchOrders();
  }, [userId]);

  return (
    <div className="background">
      <header className="header-title bg-blue-700">
        <div className="container mx-auto flex justify-between items-center py-4 px-8">
          <h1 className="text-lg font-bold text-white">
            WELCOME TO FROZEN FISH SALES AND ORDERING SYSTEM
          </h1>
          <nav className="space-x-6 text-white">
            <a href="/Dashboard" className="hover:text-gray-300">Home</a>
            <a href="#" className="hover:text-gray-300">History</a>
            <a href="#" className="hover:text-gray-300">Etalase</a>
            <a href="/Etalase" className="hover:text-gray-300">
              <i className="fas fa-shopping-cart"></i>
            </a>
            <a href="/Checkout2" className="hover:text-gray-300">
              <i className="fas fa-box"></i>
            </a>
            <button 
              onClick={handleLogout} 
              className="hover:text-gray-300"
            >
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </nav>
        </div>
      </header>

      <div className="p-8 bg-blue-100 scrollable-container">
        <div className="grid grid-cols-7 gap-4 text-center text-lg font-semibold mb-4">
          <div className="bg-blue-500 p-2 text-white">#</div>
          <div className="bg-blue-500 p-2 text-white">Transaction ID</div>
          <div className="bg-blue-500 p-2 text-white">Items</div>
          <div className="bg-blue-500 p-2 text-white">Total Quantity</div>
          <div className="bg-blue-500 p-2 text-white">Total Payment (Rp)</div>
          <div className="bg-blue-500 p-2 text-white">Status</div>
          <div className="bg-blue-500 p-2 text-white">Checkout Date</div>
        </div>

        {orders.length > 0 ? (
          orders.map((order, index) => (
            <div key={order._id} className="grid grid-cols-7 gap-4 items-center text-center mb-4 border-b border-gray-300 pb-4">
              <div className="border border-gray-400 p-2">{index + 1}.</div>
              <div className="border border-gray-400 p-2">{truncateText(order._id, 10)}</div>
              <div className="border border-gray-400 p-2">
                {order.products.map((product, idx) => (
                  <div key={idx}>{product.name} (x{product.quantity})</div>
                ))}
              </div>
              <div className="border border-gray-400 p-2">
                {order.products.reduce((total, product) => total + product.quantity, 0)}
              </div>
              <div className="border border-gray-400 p-2">{order.total.toLocaleString()}</div>
              <div className="border border-gray-400 p-2">{order.status}</div>
              <div className="border border-gray-400 p-2">
                {order.createdAt}
              </div>
            </div>
          ))
        ) : (
          <div className="border border-gray-400 p-2 text-center col-span-7">
            No order history found.
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
