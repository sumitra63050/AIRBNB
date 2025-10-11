const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema , reviewSchema} = require("../schema.js");
const Listing = require("../models/listing.js");s

/*for review validate*/
const validateReview = (req , res , next) => {
    let {error} = reviewSchema.validate(req.body);
    if(error) {
      let errMsg = error.details.map((el) => el.message).join(",");
      throw new ExpressError(400, errMsg);
    }else {
      next();
    }
};

//Index Route
router.get("/listings" , wrapAsync(async (req, res) =>{
   const allListings = await Listing.find({});
   
   res.render("listings/index.ejs" , {allListings});
   }));

//New Route
router.get("/listings/new" , wrapAsync(async(req,res)=> {
    res.render("listings/new.ejs");
})); 

//Show Route
router.get("/listings/:id", wrapAsync(async(req ,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    res.render("listings/show.ejs" , {listing});
}));

//edit route
router.get("/listings/:id/edit", wrapAsync(async (req ,res) => {
      let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs" , {listing});
}));

//Update Route
router.put("/listings/:id" , wrapAsync(async (req , res) =>{
     let {id} = req.params;
     await Listing.findByIdAndUpdate(id , {...req.body.listing});
    res.redirect("/listings");
})); 



//DELETE Route
router.delete("/listings/:id" , wrapAsync(async (req , res) =>{
     let {id} = req.params;
     let deletedListing = await Listing.findByIdAndDelete(id);
     //console.log(deletedListing);
     res.redirect("/listings");
}));

//Create Route
 app.post("/listings" , wrapAsync(async(req,res) =>{
  // let {title ,description, image, price, location , country} = req.body;
  const newListing = new Listing(req.body.listing);
  await newListing.save();
  res.redirect("/listings");
}));

module.exports = router;