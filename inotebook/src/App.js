import React from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/home';
import About from './components/About';
import Login from './components/Login';
import Signup from './components/Signup';
import NoteState from './Context/notes/NoteState';
import AuthState from './Context/AuthState';

function App() {
  return (
    <AuthState>
      <NoteState>
        <Router>
          <div className="App">
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Routes>
          </div>
        </Router>
      </NoteState>
    </AuthState>
  );
}

export default App;
