
import { Router } from 'express'

import {
    getProductos,
    getProductosXID,
    postProductos,
    putProductos,
    patchProductos,
    deleteProductos
} from '../controladores/productosCtrl.js'

import { upload } from '../middlewares/subirImagen.js'

const router = Router()

router.get('/productos', getProductos)
router.get('/productos/:id', getProductosXID)

router.post('/productos', upload.single('prod_imagen'), postProductos)
router.put('/productos/:id', upload.single('prod_imagen'), putProductos)
router.patch('/productos/:id', upload.single('prod_imagen'), patchProductos)

router.delete('/productos/:id', deleteProductos)

export default router

