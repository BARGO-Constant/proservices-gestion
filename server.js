const express=require("express")
const cors=require("cors")
const port=5000
const sequelize=require("./src/db/sequelize.js")
const http = require("http")
const { Server } = require("socket.io")









const app=express()

app.use(cors())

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
  origin: ["http://localhost:5173", "http://192.168.100.247:5173"],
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