const { Sequelize,DataTypes}=require("sequelize")
const Users=require("../models/Users.js")
const Besoins=require("../models/Besoins.js")
const Decaissements=require("../models/Decaissements.js")
const Devis=require("../models/devis.js")





 const sequelize= new Sequelize(
    process.env.DB_NAME || "proservices_db",
    process.env.DB_USER,
    process.env.DB_PASSWORD,

    {
        host:process.env.DB_HOST || "localhost",
        port:Number(process.env.DB_PORT || 5432),
        dialect:"postgres",
        dialectOptions:{
           timezone:"Etc/GMT-0" 
        },
        logging:false
    }

 )

 sequelize.authenticate()
 .then(()=>console.log("connexion reussie"))
 .catch((error)=>console.log(" erreur"+error))

 
 const users=Users(sequelize,DataTypes)
 const besoins=Besoins(sequelize,DataTypes)
 const decaissements=Decaissements(sequelize,DataTypes)
 const devis=Devis(sequelize,DataTypes)

  //  relation entre devis et besoins
 devis.belongsTo(besoins,{foreignKey: 'besoin_id', onDelete: 'CASCADE'})
 besoins.hasMany(devis,{foreignKey: 'besoin_id', onDelete: 'CASCADE'})



initdb=()=>{

users.sync({alter:true})
.then(()=>console.log("Table utilisateurs crée"))
.catch(error=>console.log("erreur  "+error))


besoins.sync({alter:true})
.then(()=>console.log("Table Besoins crée"))
.catch(error=>console.log("erreur  "+error))


decaissements.sync({alter:true})
.then(()=>console.log("Table Decaissement crée"))
.catch(error=>console.log("erreur  "+error))

devis.sync({alter:true})
.then(()=>console.log("Table Devis créée"))
.catch(error=>console.log("erreur  "+error))

}


module.exports={
    initdb,users,besoins,decaissements,devis
}