
import { conmysql } from '../bd.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// iniciar sesion y recuperar menu segun el rol
export const login = async (req, res) => {
    try {
        const { usr_usuario, usr_clave } = req.body

        // validar datos recibidos
        if (!usr_usuario || !usr_clave) {
            return res.status(400).json({
                message: "Ingrese usuario y contraseña"
            })
        }

        // buscar usuario en la base de datos
        const [usuarios] = await conmysql.query(
            'SELECT * FROM usuarios WHERE usr_usuario = ?',
            [usr_usuario]
        )

        if (usuarios.length === 0) {
            return res.status(401).json({
                message: "Usuario o contraseña incorrectos"
            })
        }

        const usuario = usuarios[0]

        // comprobar contraseña
        const claveValida = await bcrypt.compare(
            usr_clave,
            usuario.usr_clave
        )

        if (!claveValida) {
            return res.status(401).json({
                message: "Usuario o contraseña incorrectos"
            })
        }

        // recuperar menus segun el rol del usuario
        const [menu] = await conmysql.query(`
            SELECT
                m.men_icono AS icono,
                m.men_nombre AS descripcion,
                m.men_url AS url
            FROM usuarios u
            INNER JOIN roles_menus rm ON u.rol_id = rm.rol_id
            INNER JOIN menus m ON rm.men_id = m.men_id
            WHERE u.usr_id = ?
            AND rm.rme_ver = 1
            AND m.men_activo = 1
            ORDER BY m.men_orden
        `, [usuario.usr_id])

        const token = jwt.sign(
    {
        usr_id: usuario.usr_id,
        rol_id: usuario.rol_id,
        usr_usuario: usuario.usr_usuario
    },
    process.env.JWT_SECRET,
    { expiresIn: '2h' }
)

        // respuesta del login
     return res.json({
    message: "Login correcto",
    token: token,
    usuario: usuario.usr_usuario,
    usr_id: usuario.usr_id,
    rol_id: usuario.rol_id,
    menu: menu
})

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "Error en el servidor"
        })
    }
}
