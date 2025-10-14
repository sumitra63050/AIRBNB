const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema  = new Schema({
    title:{
    type: String,
    required: true
    },
    description: String,
    image: {
        url : {
        type: String,
        
        default : "https://www.gentinghotel.co.uk/_next/image?url=https%3A%2F%2Fs3.eu-west-2.amazonaws.com%2Fstaticgh.gentinghotel.co.uk%2Fuploads%2Fhero%2FSuiteNov2022_0008_1920.jpg&w=3840&q=75",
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
    country: String,
     reviews: [
        {
       type : Schema.Types.ObjectId,
       ref: "Review"
     },
    ],
    owner : {
        type : Schema.Types.ObjectId,
       ref: "User",
    },
});

listingSchema.post("findOneAndDelete" , async(listing)=> {
    if(listing) {
        await Review.deleteMany({_id: {$in: listing.reviews}});
    }
});

const Listing = mongoose.model("Listing" , listingSchema);
module.exports = Listing;