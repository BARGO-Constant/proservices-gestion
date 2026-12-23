require("dotenv").config()

const requiredEnvironment = ["DB_USER", "DB_PASSWORD", "JWT_SECRET"]
const missingEnvironment = requiredEnvironment.filter((name) => !process.env[name])

if (missingEnvironment.length) {
  throw new Error(`Variables d'environnement manquantes: ${missingEnvironment.join(", ")}`)
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET doit contenir au moins 32 caractères")
}

const express=require("express")
const cors=require("cors")
const port=Number(process.env.PORT || 5000)
const allowedOrigins=(process.env.CLIENT_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)
const sequelize=require("./src/db/sequelize.js")
const http = require("http")
const { Server } = require("socket.io")









const app=express()

app.use(cors({ origin: allowedOrigins }))

app.use(express.urlencoded({extended:true}))
app.use(express.json())



app.get('/',(req,res)=>{
res.send("Bienvenue sur Proservices Gestion")
})


//serveur http
const server = http.createServer(app)

//temps reel
const io = new Server(server, {
 cors: {
  origin: allowedOrigins,
  methods: ["GET", "POST"]
}

})




io.on("connection", (socket) => {
  console.log("Client connecté ")
})


//Users

require("./src/api/api.js")(app,io)


server.listen(port,"0.0.0.0",()=>{
    console.log("serveur ecoute sur tous les appareils")
})

sequelize.initdb()