import React, { useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import NoteContext from './NoteContext';

const NoteState = ({ children }) => {
  // Initial state for notes
  const [notes, setNotes] = useState([]);
  const [notebooks, setNotebooks] = useState([]);

  // Base URL for API calls (adjust if needed)
  const host = "http://localhost:5000";

  // Helper function to get auth token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Function to fetch all notes
  const getNotes = useCallback(async () => {
    try {
      const response = await fetch(`${host}/api/notes/fetchallnotes`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': getAuthToken()
        }
      });
      if (response.ok) {
        const json = await response.json();
        setNotes(json);
      } else {
        console.error('Failed to fetch notes:', response.status);
        setNotes([]);
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
      setNotes([]);
    }
  }, []);

  // Function to fetch all notebooks
  const getNotebooks = useCallback(async () => {
    try {
      const response = await fetch(`${host}/api/notebooks/fetchallnotebooks`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': getAuthToken()
        }
      });
      if (response.ok) {
        const json = await response.json();
        setNotebooks(json);
      } else {
        console.error('Failed to fetch notebooks:', response.status);
        setNotebooks([]);
      }
    } catch (error) {
      console.error('Error fetching notebooks:', error);
      setNotebooks([]);
    }
  }, []);

  // Function to add a new note
  const addNote = useCallback(async (title, description, tag, notebook) => {
    try {
      const response = await fetch(`${host}/api/notes/addnote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': getAuthToken()
        },
        body: JSON.stringify({ title, description, tag, notebook: notebook || undefined })
      });
      if (response.ok) {
        const note = await response.json();
        setNotes(prevNotes => prevNotes.concat(note));
      } else {
        console.error('Failed to add note:', response.status, await response.text());
      }
    } catch (error) {
      console.error('Error adding note:', error);
    }
  }, []);

  // Function to delete a note
  const deleteNote = useCallback(async (id) => {
    try {
      await fetch(`${host}/api/notes/deletenote/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': getAuthToken()
        }
      });
      setNotes(prevNotes => prevNotes.filter((note) => note._id !== id));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  }, []);

  // Function to edit a note
  const editNote = useCallback(async (id, title, description, tag) => {
    try {
      await fetch(`${host}/api/notes/updatenote/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': getAuthToken()
        },
        body: JSON.stringify({ title, description, tag })
      });

      // Update the note in state
      setNotes(prevNotes =>
        prevNotes.map((note) =>
          note._id === id ? { ...note, title, description, tag } : note
        )
      );
    } catch (error) {
      console.error('Error editing note:', error);
    }
  }, []);

  const contextValue = useMemo(() => ({ notes, notebooks, getNotes, getNotebooks, addNote, deleteNote, editNote }), [notes, notebooks, getNotes, getNotebooks, addNote, deleteNote, editNote]);

  return (
    <NoteContext.Provider value={contextValue}>
      {children}
    </NoteContext.Provider>
  );
};

NoteState.propTypes = {
  children: PropTypes.node.isRequired,
};

export default NoteState;
