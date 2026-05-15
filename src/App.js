import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";
import StaffDashboard from "./StaffDashboard";

function App() {
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [page, setPage] = useState("menu");

  useEffect(() => {
    const fetchMenu = async () => {
      const querySnapshot = await getDocs(collection(db, "menu"));
      const items = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() });
      });
      items.sort((a, b) => (a.order || 0) - (b.order || 0));
      setMenuItems(items);
    };
    fetchMenu();
  }, []);

  // Group items by category
  const groupedMenu = menuItems.reduce((groups, item) => {
    const category = item.category || "Other";
    if (!groups[category]) groups[category] = [];
    groups[category].push(item);
    return groups;
  }, {});

  const getQuantity = (itemId) => {
    const found = cart.find((c) => c.id === itemId);
    return found ? found.quantity : 0;
  };

  const updateQuantity = (item, amount) => {
    const exists = cart.find((c) => c.id === item.id);
    if (!exists && amount > 0) {
      setCart([...cart, { ...item, quantity: 1 }]);
    } else if (exists) {
      const newQty = exists.quantity + amount;
      if (newQty <= 0) {
        setCart(cart.filter((c) => c.id !== item.id));
      } else {
        setCart(cart.map((c) => c.id === item.id ? { ...c, quantity: newQty } : c));
      }
    }
  };

  const placeOrder = async () => {
    if (cart.length === 0) return alert("Please select at least one item!");
    await addDoc(collection(db, "orders"), {
      items: cart.map((i) => ({ name: i.name, price: i.price, quantity: i.quantity })),
      status: "pending",
      timestamp: new Date()
    });
    setCart([]);
    setOrderPlaced(true);
    setTimeout(() => setOrderPlaced(false), 3000);
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div>
      {/* Navigation */}
      <div style={{background: "#333", padding: "10px"}}>
        <button onClick={() => setPage("menu")} style={{marginRight: "10px", color: "white", background: "transparent", border: "1px solid white", padding: "5px 15px", cursor: "pointer"}}>
          🍽️ Customer Menu
        </button>
        <button onClick={() => setPage("staff")} style={{color: "white", background: "transparent", border: "1px solid white", padding: "5px 15px", cursor: "pointer"}}>
          👨‍🍳 Staff Dashboard
        </button>
      </div>

      {page === "menu" && (
        <div style={{padding: "20px"}}>
          <h1>🍽️ Our Menu</h1>
          {orderPlaced && <p style={{color: "green", fontWeight: "bold"}}>✅ Order placed successfully!</p>}

          {/* Menu grouped by category */}
          {Object.keys(groupedMenu).map((category) => (
            <div key={category} style={{marginBottom: "20px"}}>
              <h2 style={{borderBottom: "2px solid #333", paddingBottom: "5px"}}>{category}</h2>
              {groupedMenu[category].map((item) => (
                <div key={item.id} style={{display: "flex", alignItems: "center", marginBottom: "10px"}}>
                  <span style={{flex: 1}}>{item.name}</span>
                  <span style={{marginRight: "15px", fontWeight: "bold"}}>₹{item.price}</span>

                  {/* Quantity Controls */}
                  <button
                    onClick={() => updateQuantity(item, -1)}
                    style={{width: "30px", height: "30px", cursor: "pointer", fontSize: "16px"}}
                  >−</button>
                  <span style={{margin: "0 10px", fontWeight: "bold", minWidth: "20px", textAlign: "center"}}>
                    {getQuantity(item.id)}
                  </span>
                  <button
                    onClick={() => updateQuantity(item, 1)}
                    style={{width: "30px", height: "30px", cursor: "pointer", fontSize: "16px"}}
                  >+</button>
                </div>
              ))}
            </div>
          ))}

          {/* Cart Summary */}
          {cart.length > 0 && (
            <div style={{background: "#f9f9f9", border: "1px solid #ddd", padding: "15px", borderRadius: "8px", marginTop: "20px"}}>
              <h3>🛒 Your Order</h3>
              {cart.map((item) => (
                <p key={item.id}>{item.name} x{item.quantity} — ₹{(item.price * item.quantity).toFixed(2)}</p>
              ))}
              <hr />
              <p style={{fontWeight: "bold"}}>Total: ₹{total.toFixed(2)}</p>
              <button
                onClick={placeOrder}
                style={{background: "green", color: "white", padding: "10px 20px", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "16px"}}
              >
                Place Order
              </button>
            </div>
          )}
        </div>
      )}

      {page === "staff" && <StaffDashboard />}
    </div>
  );
}

export default App;