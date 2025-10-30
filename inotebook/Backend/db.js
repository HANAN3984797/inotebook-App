const mongoose = require('mongoose');

// Connect to MongoDB
const connectToMongo = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/inotebook');
    console.log('Connected to MongoDB successfully');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

module.exports = connectToMongo;
