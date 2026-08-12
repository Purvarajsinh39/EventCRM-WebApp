import { Routes, Route } from 'react-router-dom';
import Navbar from './Components/landing/Navbar';
import Hero from './Components/landing/Hero';

function App() {
  return (
    <div className="min-h-screen bg-[#FEF0D1] font-sans">
      <Navbar />
      <Routes>
        <Route path="/" element={<Hero />} />
      </Routes>
    </div>
  );
}

export default App;
