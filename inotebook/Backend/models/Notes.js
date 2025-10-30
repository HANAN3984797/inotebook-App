const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotesSchema = new Schema({
  notebook: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'notebook',
    required: false
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  tag: {
    type: String,
    default: "General"
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('notes', NotesSchema);
