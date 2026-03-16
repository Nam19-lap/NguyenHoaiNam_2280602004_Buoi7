const Reservation = require("../schemas/reservations");
const Product = require("../schemas/products");
const Cart = require("../schemas/carts");
const mongoose = require("mongoose");

exports.getAll = async (req,res)=>{
  try{
    const reservations = await Reservation.find({
      user:req.user._id
    }).populate("items.product")

    res.json(reservations)
  }catch(err){
    res.status(500).json(err)
  }
}

exports.getOne = async (req,res)=>{
  try{

    const reservation = await Reservation.findOne({
      _id:req.params.id,
      user:req.user._id
    }).populate("items.product")

    if(!reservation){
      return res.status(404).json({message:"Reservation not found"})
    }

    res.json(reservation)

  }catch(err){
    res.status(500).json(err)
  }
}
exports.reserveItems = async (req,res)=>{

 const session = await mongoose.startSession()

 session.startTransaction()

 try{

   const items = req.body.items

   let reservationItems = []
   let amount = 0

   for(let item of items){

     const product = await Product.findById(item.product)

     if(!product){
       throw new Error("Product not found")
     }

     const subtotal = product.price * item.quantity

     reservationItems.push({
       product:product._id,
       quantity:item.quantity,
       title:product.title,
       price:product.price,
       subtotal:subtotal
     })

     amount += subtotal
   }

   const reservation = new Reservation({
     user:req.user._id,
     items:reservationItems,
     amount:amount,
     expiredIn:new Date(Date.now()+30*60*1000)
   })

   await reservation.save({session})

   await session.commitTransaction()

   res.json(reservation)

 }catch(err){

   await session.abortTransaction()

   res.status(500).json(err)

 }finally{
   session.endSession()
 }

}
exports.reserveACart = async (req,res)=>{

 const session = await mongoose.startSession()

 session.startTransaction()

 try{

   const cart = await Cart.findOne({
     user:req.user._id
   }).populate("cartItems.product")

   if(!cart){
     throw new Error("Cart not found")
   }

   let reservationItems = []
   let amount = 0

   for(let item of cart.cartItems){

     const subtotal = item.product.price * item.quantity

     reservationItems.push({
       product:item.product._id,
       quantity:item.quantity,
       title:item.product.title,
       price:item.product.price,
       subtotal:subtotal
     })

     amount += subtotal
   }

   const reservation = new Reservation({
     user:req.user._id,
     items:reservationItems,
     amount:amount,
     expiredIn:new Date(Date.now()+30*60*1000)
   })

   await reservation.save({session})

   await session.commitTransaction()

   res.json(reservation)

 }catch(err){

   await session.abortTransaction()

   res.status(500).json(err)

 }finally{
   session.endSession()
 }

}
exports.cancelReserve = async (req,res)=>{

 try{

   const reservation = await Reservation.findOne({
     _id:req.params.id,
     user:req.user._id
   })

   if(!reservation){
     return res.status(404).json({
       message:"Reservation not found"
     })
   }

   reservation.status = "cancelled"

   await reservation.save()

   res.json(reservation)

 }catch(err){
   res.status(500).json(err)
 }

}