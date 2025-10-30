const express = require('express');
const Notes = require('../models/Notes');
const fetchuser = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Route 1: Get All the Notes using: GET "/api/notes/fetchallnotes". Login required
router.get('/fetchallnotes', fetchuser, async (req, res) => {
  try {
    // First, get all notebooks for the user
    const Notebook = require('../models/Notebook');
    const notebooks = await Notebook.find({ user: req.user.id });
    const notebookIds = notebooks.map(nb => nb._id);

    // Then, get all notes for those notebooks or notes without notebooks
    const notes = await Notes.find({
      $or: [
        { notebook: { $in: notebookIds } },
        { notebook: { $exists: false } },
        { notebook: null }
      ]
    }).populate('notebook', 'name');
    res.json(notes);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// Route 2: Add a new Note using: POST "/api/notes/addnote". Login required
router.post('/addnote', fetchuser, [
  body('title', 'Enter a valid title').isLength({ min: 3 }),
  body('description', 'Description must be atleast 5 characters').isLength({ min: 5 }),
  body('notebook').optional().custom((value) => {
    if (value && value !== '') {
      if (!/^[0-9a-fA-F]{24}$/.test(value)) {
        throw new Error('Notebook ID must be a valid MongoDB ObjectId');
      }
    }
    return true;
  }),
], async (req, res) => {
  try {
    const { title, description, tag, notebook } = req.body;

    // If there are errors, return Bad request and the errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if the notebook belongs to the user (only if notebook is provided)
    if (notebook) {
      const Notebook = require('../models/Notebook');
      const nb = await Notebook.findById(notebook);
      if (!nb || nb.user.toString() !== req.user.id) {
        return res.status(401).send("Not Allowed");
      }
    }

    const note = new Notes({
      title, description, tag, notebook
    });
    const savedNote = await note.save();

    const populatedNote = await Notes.findById(savedNote._id).populate('notebook', 'name');
    res.json(populatedNote);

  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// Route 3: Update an existing Note using: PUT "/api/notes/updatenote". Login required
router.put('/updatenote/:id', fetchuser, async (req, res) => {
  const { title, description, tag } = req.body;
  try {
    // Create a newNote object
    const newNote = {};
    if (title) { newNote.title = title };
    if (description) { newNote.description = description };
    if (tag) { newNote.tag = tag };

    // Find the note to be updated and update it
    let note = await Notes.findById(req.params.id);
    if (!note) { return res.status(404).send("Not Found") }

    // Check if the notebook belongs to the user (only if note has a notebook)
    if (note.notebook) {
      const Notebook = require('../models/Notebook');
      const nb = await Notebook.findById(note.notebook);
      if (!nb || nb.user.toString() !== req.user.id) {
        return res.status(401).send("Not Allowed");
      }
    }

    note = await Notes.findByIdAndUpdate(req.params.id, { $set: newNote }, { new: true })
    res.json({ note });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// Route 4: Delete an existing Note using: DELETE "/api/notes/deletenote". Login required
router.delete('/deletenote/:id', fetchuser, async (req, res) => {
  try {
    // Find the note to be delete and delete it
    let note = await Notes.findById(req.params.id);
    if (!note) { return res.status(404).send("Not Found") }

    // Check if the notebook belongs to the user (only if note has a notebook)
    if (note.notebook) {
      const Notebook = require('../models/Notebook');
      const nb = await Notebook.findById(note.notebook);
      if (!nb || nb.user.toString() !== req.user.id) {
        return res.status(401).send("Not Allowed");
      }
    }

    note = await Notes.findByIdAndDelete(req.params.id)
    res.json({ "Success": "Note has been deleted", note: note });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
