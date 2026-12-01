
import jwt from 'jsonwebtoken'

export const verificarToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader) {
            return res.status(401).json({
                message: 'No se proporcionó un token'
            })
        }

        const token = authHeader.split(' ')[1]

        if (!token || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Formato de token inválido'
            })
        }

        const usuario = jwt.verify(token, process.env.JWT_SECRET)

        req.usuario = usuario

        next()

    } catch (error) {
        return res.status(401).json({
            message: 'Token inválido o expirado'
        })
    }
}
