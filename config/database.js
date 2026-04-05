const mongoose = require('mongoose');

const DB = process.env.DATABASE;

  const dbConnection = () => {
  mongoose.connect(DB).then((conn) => {
      console.log(`Database Connection successful!:${conn.connection.host} `);
      })
    }
module.exports = dbConnection;

