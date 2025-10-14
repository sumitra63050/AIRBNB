const express = require('express');
const app = express();
const port =  8080;
const mongoose = require('mongoose');
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const Joi = require('joi');
const {listingSchema} = require("./schema.js");
const {reviewSchema} = require("./schema.js");
const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';
const Review = require("./models/review.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const {isLoggedIn} = require("./middleware.js");
const userRouter = require("./routes/user.js");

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

app.set("view engine" , "ejs");
app.set("views" , path.join(__dirname , "views"));
app.use(express.urlencoded({extended: true}));///req dara ko parse karne ke liye
app.use(methodOverride("_method"));
app.engine("ejs" , ejsMate);
app.use(express.static(path.join(__dirname , "/public")));
app.engine('ejs', ejsMate);

/*use cookies*/
const sessionOptions = {
  secret: "mysupersecretcode",
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 *1000,
    maxAge:7 * 24 * 60 * 60 *1000,
    httpOnly: true
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) => {
    res.locals.success =req.flash("success");
    res.locals.error =req.flash("error");
    res.locals.currUser = req.user;
    next();
});

app.use("/" , userRouter);

// app.get("/" , (req,res)=>{
//     res.send("serving working well!"); 
// });

//Index Route
app.get("/listings" , wrapAsync(async (req, res) =>{
   const allListings = await Listing.find({});
   
   res.render("listings/index.ejs" , {allListings});
   }));

//New Route
app.get("/listings/new" , isLoggedIn , wrapAsync(async(req,res)=> {
  
   req.flash("success" , "listing was create !");
    res.render("listings/new.ejs");
})); 

//Show Route
app.get("/listings/:id", wrapAsync(async(req ,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate("reviews")
    .populate("owner");

    if(!listing){
    req.flash("error" , "listing you requested does not exist !"); 
    return res.redirect("/listings");
   }
   console.log(listing);
    res.render("listings/show.ejs" , {listing});
    
}));

//Delete Review Route
app.delete("/listings/:id/reviews/:reviewId" , wrapAsync(async(req , res)=> {
       let { id , reviewId} = req.params;
       await Listing.findByIdAndUpdate(id , {$pull : {reviews: reviewId}});
       await Review.findByIdAndDelete(reviewId);
       req.flash("success" , " review was deleted !");
       res.redirect(`/listings/${id}`);
}));

//Create Route
  app.post("/listings" ,isLoggedIn, wrapAsync(async(req,res) =>{
  // let {title ,description, image, price, location , country} = req.body;
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  await newListing.save();
  req.flash("success" , "listing was created !");
  res.redirect("/listings");
})); 

/*to check schema validations*/
 app.post("/listings" , wrapAsync(async(req,res) =>{
  let result = listingSchema.validate(req.body);
  console.log(result);
  if(result.error){
    throw new ExpressError(404 , "Page Not Found");
  }
  const newListing = new Listing(req.body.listing);
  await newListing.save();
  res.redirect("/listings");
})); 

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


/*for practice error handler through try - catch*/
 /*app.post("/listings" , async(req,res , next) =>{
  // let {title ,description, image, price, location , country} = req.body;
  try {
    const newListing = new Listing(req.body.listing);
  await newListing.save();
  res.redirect("/listings");
  }catch(err){
    next(err);
  }
    
}); */

/*error handler through wrapAsync*/
/* app.post("/listings" , wrapAsync , (async(req,res , next) =>{
    const newListing = new Listing(req.body.listing);
  await newListing.save();
  res.redirect("/listings");
    
})); */


 
//Edit Route 
app.get("/listings/:id/edit", isLoggedIn ,wrapAsync(async (req ,res) => {
      let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
    req.flash("error" , "listing you requested does not exist !"); 
    return res.redirect("/listings");
   }
    res.render("listings/edit.ejs" , {listing});
}));

//Update Route
app.put("/listings/:id" ,isLoggedIn , wrapAsync(async (req , res) =>{
     let {id} = req.params;
     await Listing.findByIdAndUpdate(id , {...req.body.listing});
     req.flash("success" , "listing was updated !");
    res.redirect("/listings");
})); 



//DELETE Route

app.delete("/listings/:id" , isLoggedIn , wrapAsync(async (req , res) =>{
     let {id} = req.params;
     let deletedListing = await Listing.findByIdAndDelete(id);
     //console.log(deletedListing);
     req.flash("success" , "listing was deleted !");
     res.redirect("/listings" );
}));

//add review Route
app.post("/listings/:id/reviews" ,validateReview, wrapAsync(async(req,res)=>{
           let listing = await Listing.findById(req.params.id);
           let newReview = new Review(req.body.review);

           listing.reviews.push(newReview);

           await newReview.save();
           await listing.save();
           req.flash("success" , "review was add !");
        res.redirect(`/listings/${listing._id}`);
}));
 
/* app.get("/testListing" , async (req , res) =>{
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
}); */

/*error heandler*/
// app.use((err , req , res , next) => {
//     res.send("something went wrong");
// })



 
app.use((req , res , next) => {
   next(new ExpressError(404 , "Page Not Found"));
}); 


app.use((err , req , res , next) => {
   let {statusCode = 500 , message = "something with wrong"} = err;
   // res.status(statusCode).send(message);
   res.render("error.ejs" , {message});
 });

app.listen(port, ()=>{
   console.log(`listening to port : ${port}`);
});