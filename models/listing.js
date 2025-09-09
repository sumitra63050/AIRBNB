const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const listingSchema  = new Schema({
    title:{
    type: String,
    required: true
    },
    description: String,
    image: {
        url : {
        type: String,
        
        default : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaFbICSl0manaY8GTV5op10hrv27To_jdhOw&s",
        set: (v) => 
            v === "" ? "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaFbICSl0manaY8GTV5op10hrv27To_jdhOw&s" : v
    },
    filename : {
        type : String,
        default : "listingImage"
    }
    },
    price: Number,
    location: String,
    country: String

});

const Listing = mongoose.model("Listing" , listingSchema);
module.exports = Listing;