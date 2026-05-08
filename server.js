const express=require("express")
const cors=require("cors")
const port=5000
const sequelize=require("./src/db/sequelize.js")

sequelize.initdb()

const app=express()

app.use(cors())

app.use(express.urlencoded({extended:true}))
app.use(express.json())



app.get('/',(req,res)=>{
res.send("Bienvenue sur Proservices Gestion")
})


//Users

require("./src/api/api.js")(app)


app.listen(port,"0.0.0.0",()=>{
    console.log("serveur ecoute sur tous les appareils")
})