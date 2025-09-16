const express = require('express');
const cors = require('cors')
const mongoose = require('mongoose');
const dotenv=require('dotenv');
dotenv.config();
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const nodemailer=require('nodemailer')
const app = express();
const port = process.env.port;
app.use(cors())
app.use(express.json());
// DB Connection
async function connection() {
    await mongoose.connect('mongodb+srv://tirumanandi:tirumanandi@123@cluster0.uxqqyiw.mongodb.net/'); // Change 'mydatabase' as needed
    
} 

// Mongoose Schema
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: { 
        type: String,
        required: true
    }
});

const productmodel = mongoose.model('products', productSchema)

// user models
let usersSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true

    },
    password:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    }

});
let usermodel=mongoose.model('users', usersSchema)



// Routes
app.get('/status', (req, res) => {
    res.json({
        status: "active"
    });
});

// Insert product
app.post('/products', async function(req, res) {
    try {
        const {name,price,image}=req.body
        let product=await productmodel({name,price,image})
        console.log(product);
        await product.save()
        console.log(product);
        res.status(201).json({
            message:"product is added"
        })
    }
    catch (error) {
        res.json({
            error: error.message
        })
    }
})
app.post('/register',async function(req,res){
    try{
        const {username,password,email}=req.body;
        let user=usermodel.findOne({usernamer})
        if(user) return res.json({message:"user already exists"})
        verified
    let hashedpassword = await bcrypt.hash(password,5)

    let finaluser=usermodel({username,password:hashedpassword,email})
    await finaluser.save()

    let transporter=nodemailer.createTransport({
        service:'gmail',
        auth:{
            user:"tirumanandi@gmail.com",
            pass:process.env.gmailpass
        }
    })
    
    let mailoptions={
          from:'tirumanandi@gmail.com',
           to:email,
          subject:'this is sample mail',
         html:`<p> Registration successful! welcome ${username}</p>`
  
    };

    await transporter.sendMail(mailoptions);
    res.json({
        message:"registration successful"
    })
    }
    catch(error){
        res.json({
            error:error.message
        })
    }
})

//api-login
app.post('/login',function(req,res){
    try{
        const {username,password}=req.body;
        let user=usermodel.findOne({username})
        if(!user) return res.status(404).json({message:"user not found"})
        //check the password
    let checkpassword=bcrypt.compare(password,user.password)
    if(!checkpassword) return res.status(403).json({message:"invalid credentials"})
    //token generation
    let token=jwt.sign({userid:user._id},process.env.secret,{expiresIn:'1hr'})
    if(!token) return res.json('token required');
    res.status(201).json({
        message:"login successful",
        token
    })

    }catch (error){
        res.status(500).json({
            error:error.message
        })
    }
})




async function hashing(){
    let password="srushti@123"
    let finalpassword=await bcrypt.hash(password,2)
    console.log(finalpassword)
}
hashing();

// Start Server
app.listen(port, async () => {
    console.log(`The server is running on port ${port}`);
    await connection();
});
