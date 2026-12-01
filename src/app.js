import express from 'express'
import cors from 'cors'




//importar las rutas

import clientesRoutes from './routes/clientes.routes.js'
import productosRoutes from './routes/productos.routes.js'
import loginRoutes from './routes/login.routes.js'
import path from 'path'
import { fileURLToPath } from 'url'
import pedidosRoutes from './routes/pedidos.routes.js'

//fin rutas
const app=express();
app.use(cors())
app.use(express.json());

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

app.use('/uploads', express.static(path.join(__dirname, '../uploads')))


//permisos


//indicar las rutas
app.use('/api',clientesRoutes)
app.use('/api', productosRoutes)
app.use('/api', loginRoutes)
app.use('/api', pedidosRoutes)

app.use((req,resp,next)=>{
    resp.status(400).json({
        message:"Endpoint not found"
    })
})
export default app;
