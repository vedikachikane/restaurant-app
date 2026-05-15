import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";

function StaffDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "orders"), (snapshot) => {
      const orderList = [];
      snapshot.forEach((d) => {
        orderList.push({ id: d.id, ...d.data() });
      });
      // Show newest orders first
      orderList.sort((a, b) => b.timestamp?.toDate() - a.timestamp?.toDate());
      setOrders(orderList);
    });

    return () => unsubscribe();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    await updateDoc(doc(db, "orders", orderId), { status: newStatus });
  };

  const statusColor = (status) => {
    if (status === "pending") return "orange";
    if (status === "preparing") return "blue";
    if (status === "ready") return "green";
    return "gray";
  };

  return (
    <div style={{padding: "20px"}}>
      <h1>👨‍🍳 Staff Dashboard</h1>
      {orders.length === 0 && <p>No orders yet...</p>}
      {orders.map((order) => (
        <div key={order.id} style={{border: "2px solid orange", margin: "10px 0", padding: "15px", borderRadius: "8px"}}>
          
          {/* Order Items */}
          <h3>Order #{orders.indexOf(order) + 1}</h3>
          {order.items && order.items.map((item, index) => (
            <p key={index}>
              {item.name} x{item.quantity} — ₹{(item.price * item.quantity).toFixed(2)}
            </p>
          ))}
          <hr />

          {/* Total */}
          <p style={{fontWeight: "bold"}}>
            Total: ₹{order.items ? order.items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2) : 0}
          </p>

          {/* Status */}
          <p>Status: <span style={{color: statusColor(order.status), fontWeight: "bold"}}>{order.status}</span></p>

          {/* Status Buttons */}
          <div>
            <button
              onClick={() => updateStatus(order.id, "preparing")}
              style={{marginRight: "10px", background: "blue", color: "white", padding: "5px 10px", border: "none", borderRadius: "5px", cursor: "pointer"}}
            >
              Preparing
            </button>
            <button
              onClick={() => updateStatus(order.id, "ready")}
              style={{background: "green", color: "white", padding: "5px 10px", border: "none", borderRadius: "5px", cursor: "pointer"}}
            >
              Ready
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StaffDashboard;