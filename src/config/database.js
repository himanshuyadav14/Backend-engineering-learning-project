const mongoose = require("mongoose");

const connectDB = async () => {
  await mongoose.connect(
    "mongodb+srv://namastedev:oqjDoLKTT223SSgR@namastenode.pxepzbp.mongodb.net/DevTinder",
  );
};

module.exports = { connectDB };

// connectDB().then(()=>{
//     console.log("Database connected successfully!!");
// }).catch((err)=>{
//     console.error("Database cannot be connected")
// })
