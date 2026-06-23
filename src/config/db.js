const dns = require("dns")

dns.setServers(["8.8.8.8", "1.1.1.1"])


const mongoose = require('mongoose');

// Conexión a la base de datos
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URL);
      console.log('Connected to MongoDB')   
      
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    

  }
};

module.exports = { connectDB } 

