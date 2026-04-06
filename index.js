import dotenv from 'dotenv';
dotenv.config();
import cors from "cors";
import express from 'express';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes  from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from './routes/orderRoutes.js'

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
connectDB();

const port = process.env.PORT || 4000;


app.use(cors({
  origin: "http://localhost:5175",
  credentials: true
}));
    
app.get('/', (req,res) => {
    res.send("Server is working...")
})

app.use('/api/products', productRoutes)
app.use('/api/auth', authRoutes);   
app.use('/api/user', userRoutes);
app.use("/api/cart", cartRoutes);  
app.use('/api/orders', orderRoutes);

app.listen(port, () => {
    console.log(`Server is running on port http://localhost:${port}`)
})