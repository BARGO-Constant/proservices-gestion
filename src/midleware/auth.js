const jwt = require("jsonwebtoken")

//verifier le token

function verify_token(req, res, next) {
    const authHeaders = req.headers["authorization"]

    if (!authHeaders) {
        
        return res.status(403).json({ message: "Token manquant" })
    }

    const parts = authHeaders.split(" ")

    if (parts.length !== 2 || parts[0] !== "Bearer") {
        return res.status(400).json({ message: "Format du token invalide" })
    }

    const token = parts[1]

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next()
    } catch (error) {
        return res.status(401).json({ message: "Token invalide" })
    }
}


//verifier la fonction de l'utilisateur
const checkFonction=(fonction=[])=>{
    return (req,res,next)=>{


    if (!fonction.includes(req.user.fonction)) {
      return res.status(403).json({ message: "Accès refusé" })
    }

      next()
    }
}

module.exports = { verify_token,checkFonction }