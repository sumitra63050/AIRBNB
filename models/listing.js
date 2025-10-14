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
        
        filename : String,
        url : String,
        
        // default : "https://www.gentinghotel.co.uk/_next/image?url=https%3A%2F%2Fs3.eu-west-2.amazonaws.com%2Fstaticgh.gentinghotel.co.uk%2Fuploads%2Fhero%2FSuiteNov2022_0008_1920.jpg&w=3840&q=75",
        // set: (v) => 
        //     !v === "" ? "https://pix10.agoda.net/hotelImages/39930276/-1/064f4bdeec3bbf5fb443da3ef0385034.jpg?ce=0&s=702x392" : v
    },
    // filename : {
    //     type : String,
    //     default : "listingImage"
    // }
   // },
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
       ref: "User"
    },
});

listingSchema.post("findOneAndDelete" , async(listing)=> {
    if(listing) {
        await Review.deleteMany({_id: {$in: listing.reviews}});
    }
});

const Listing = mongoose.model("Listing" , listingSchema);
module.exports = Listing;