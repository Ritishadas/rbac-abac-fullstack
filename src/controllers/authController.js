const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const createToken = (user) => {
   return jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
   );
};

const cookieOptions = {
   httpOnly: true,
   secure: false,
   sameSite: 'lax',
   maxAge: 60 * 60 * 1000
};

const clearCookieOptions = {
   httpOnly: true,
   secure: false,
   sameSite: 'lax'
};

const sendAuthResponse = (res, statusCode, message, user, token) => {
   res.cookie('token', token, cookieOptions);

   return res.status(statusCode).json({
      message,
      user: serializeUser(user)
   });
};

const serializeUser = (user) => ({
   id: user._id,
   username: user.username,
   role: user.role
});

const register = async (req,res) => {
 try {
   const username = req.body.username?.trim();
   const password = req.body.password;

   if(!username || !password){
      return res.status(400).json({message:'Username and password are required'});
   }

   const exist = await User.findOne({username});
   if(exist){
      return res.status(409).json({message:'User with this username already exists'});
   }

   const hashedPassword = await bcrypt.hash(password,10);

   const newUser = new User({
      username,
      password: hashedPassword,
      role: 'viewer'
   });

   await newUser.save();
   const token = createToken(newUser);

   sendAuthResponse(res, 201, 'User registered successfully', newUser, token);
 } catch(error){
   res.status(500).json({message:'Registration failed'});
 }
};

const login = async (req,res) => {
 try{
   const username = req.body.username?.trim();
   const password = req.body.password;

   if(!username || !password){
      return res.status(400).json({message:'Username and password required'});
   }

   const exist = await User.findOne({username});
   if(!exist){
      return res.status(401).json({message:'Invalid username or password'});
   }

   const isMatch = await bcrypt.compare(password,exist.password);
   if(!isMatch){
      return res.status(401).json({message:'Invalid username or password'});
   }

   const token = createToken(exist);

   sendAuthResponse(res, 200, 'Login successful', exist, token);

 }catch(error){
   res.status(500).json({message:'Login failed'});
 }
};

const profile = async (req, res) => {
   try {
      const user = await User.findById(req.user.id).select('-password');

      if(!user){
         return res.status(404).json({message:'User not found'});
      }

      res.json({ user: serializeUser(user) });
   } catch(error) {
      res.status(500).json({message:'Profile failed'});
   }
};

const logout = (req, res) => {
   res.clearCookie('token', clearCookieOptions);
   res.json({message:'Logout successful'});
};

module.exports = {register,login,profile,logout};
