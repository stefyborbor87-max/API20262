
import { Router } from 'express'
import { login } from '../controladores/login.Ctrl.js'
import { verificarToken } from '../middlewares/verificarToken.js'

const router = Router()

router.post('/login', login)

router.get('/verificar-token', verificarToken, (req, res) => {
    res.json({
        message: 'Token válido',
        usuario: req.usuario
    })
})

export default router

