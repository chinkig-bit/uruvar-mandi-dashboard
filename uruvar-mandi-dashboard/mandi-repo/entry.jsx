import React from 'react';
import { createRoot } from 'react-dom/client';
import MandiDashboard from './MandiDashboard.jsx';
import { products, collections, offers } from './sample-data.js';

function App() {
  return <MandiDashboard products={products} collections={collections} offers={offers} />;
}
createRoot(document.getElementById('root')).render(<App />);
