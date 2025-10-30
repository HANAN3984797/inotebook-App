const express = require('express');
const Notebook = require('../models/Notebook');
const fetchuser = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Route 1: Get All the Notebooks using: GET "/api/notebooks/fetchallnotebooks". Login required
router.get('/fetchallnotebooks', fetchuser, async (req, res) => {
  try {
    const notebooks = await Notebook.find({ user: req.user.id });
    res.json(notebooks);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// Route 2: Add a new Notebook using: POST "/api/notebooks/addnotebook". Login required
router.post('/addnotebook', fetchuser, [
  body('name', 'Enter a valid name').isLength({ min: 3 }),
], async (req, res) => {
  try {
    const { name, description } = req.body;

    // If there are errors, return Bad request and the errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const notebook = new Notebook({
      name, description, user: req.user.id
    });
    const savedNotebook = await notebook.save();

    res.json(savedNotebook);

  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// Route 3: Update an existing Notebook using: PUT "/api/notebooks/updatenotebook". Login required
router.put('/updatenotebook/:id', fetchuser, async (req, res) => {
  const { name, description } = req.body;
  try {
    // Create a newNotebook object
    const newNotebook = {};
    if (name) { newNotebook.name = name };
    if (description) { newNotebook.description = description };

    // Find the notebook to be updated and update it
    let notebook = await Notebook.findById(req.params.id);
    if (!notebook) { return res.status(404).send("Not Found") }

    if (notebook.user.toString() !== req.user.id) {
      return res.status(401).send("Not Allowed");
    }
    notebook = await Notebook.findByIdAndUpdate(req.params.id, { $set: newNotebook }, { new: true })
    res.json({ notebook });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// Route 4: Delete an existing Notebook using: DELETE "/api/notebooks/deletenotebook". Login required
router.delete('/deletenotebook/:id', fetchuser, async (req, res) => {
  try {
    // Find the notebook to be delete and delete it
    let notebook = await Notebook.findById(req.params.id);
    if (!notebook) { return res.status(404).send("Not Found") }

    // Allow deletion only if user owns this Notebook
    if (notebook.user.toString() !== req.user.id) {
      return res.status(401).send("Not Allowed");
    }

    notebook = await Notebook.findByIdAndDelete(req.params.id)
    res.json({ "Success": "Notebook has been deleted", notebook: notebook });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
