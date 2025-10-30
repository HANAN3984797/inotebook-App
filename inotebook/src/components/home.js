import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NoteContext from '../Context/notes/NoteContext';
import AuthContext from '../Context/AuthContext';
import './Home.css';

const Home = () => {
  const [message, setMessage] = useState('Welcome to iNotebook!');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tag, setTag] = useState('');
  const [notebook, setNotebook] = useState('');

  const { notes, notebooks, addNote, getNotes, getNotebooks } = useContext(NoteContext);
  const { user, loading } = useContext(AuthContext);
  const notesArray = Array.isArray(notes) ? notes : [];
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    } else if (user) {
      getNotes();
      getNotebooks();
    }
  }, [user, loading, navigate, getNotes, getNotebooks]);

  const handleClick = () => {
    setMessage('Start taking notes now!');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addNote(title, description, tag, notebook);
    setTitle('');
    setDescription('');
    setTag('');
    setNotebook('');
  };

  return (
    <div className="home-container">
      <h1 className="home-title">{message}</h1>
      <p className="home-description">
        Your personal note-taking app. Organize your thoughts, ideas, and tasks effortlessly.
      </p>
      <button
        onClick={handleClick}
        className="get-started-btn"
      >
        Get Started
      </button>

      {/* Add Note Form */}
      <div className="add-note-section">
        <h2>Add a Note</h2>
        <form onSubmit={handleSubmit} className="add-note-form">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="form-input"
          />
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="form-textarea"
          />
          <input
            type="text"
            placeholder="Tag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className="form-input"
          />
          <select
            value={notebook}
            onChange={(e) => setNotebook(e.target.value)}
            className="form-input"
          >
            <option value="">Select a Notebook (Optional)</option>
            {notebooks.map((nb) => (
              <option key={nb._id} value={nb._id}>
                {nb.name}
              </option>
            ))}
          </select>
          <button type="submit" className="submit-btn">Add Note</button>
        </form>
      </div>

      {/* Your Notes Section */}
      <div className="your-notes-section">
        <h2>Your Notes</h2>
        <div className="notes-list">
          {notesArray.length === 0 ? (
            <p>No notes yet. Add your first note above!</p>
          ) : (
            notesArray.map((note) => (
              <div key={note._id} className="note-card">
                <h3>{note.title}</h3>
                <p>{note.description}</p>
                <span className="note-tag">Tag: {note.tag}</span>
                <span className="note-notebook">Notebook: {note.notebook?.name || 'Default'}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="features-section">
        <div className="feature-card">
          <h3>Create Notes</h3>
          <p>Write and save your notes quickly.</p>
        </div>
        <div className="feature-card">
          <h3>Organize</h3>
          <p>Categorize and manage your notebooks.</p>
        </div>
        <div className="feature-card">
          <h3>Secure</h3>
          <p>Your notes are safe and private.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
