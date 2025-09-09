const express = require('express');
const app = express();
const port =  8080;
const mongoose = require('mongoose');
const Listing = require("./models/listing.js");

const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';

main()
.then(() => {
    console.log("connected to DB");
})
.catch((err) =>{
    console.log(err);
})

async function main(){
    await mongoose.connect(MONGO_URL);
}


app.get("/" , (req,res)=>{
    res.send("serving working well!");
});

app.get("/testListing" , async (req , res) =>{
  let sampleListing =new Listing({
    title : "My New Villa",
    description : "By the beach",
    price : 1200,
    location: "jodhpur , Goa",
    country : "India"
  });
   await sampleListing.save();
   console.log("sample was saved");
   res.send("sample sucess");
});

app.listen(port, ()=>{
   console.log(`listening to port : ${port}`);
});