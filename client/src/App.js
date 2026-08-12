import { Routes, Route, Link } from 'react-router-dom';
import TestComponent from './Components/TestComponent';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <nav className="mb-8 space-x-6">
        <Link to="/" className="text-blue-600 hover:text-blue-800 font-semibold underline">Home</Link>
        <Link to="/test" className="text-blue-600 hover:text-blue-800 font-semibold underline">Test Component</Link>
      </nav>

      <div className="w-full max-w-2xl bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <Routes>
          <Route path="/" element={<h1 className="text-2xl font-bold text-center text-gray-800">Welcome to Tailwind + React Router!</h1>} />
          <Route path="/test" element={<TestComponent />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
