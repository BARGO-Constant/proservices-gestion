

const { users, besoins, decaissements, devis } = require("../db/sequelize.js")

const { CRUD_Fonction } = require("./CRUD.js")
const { createUserAccount } = require("./securityRules.js")


const path = require("path")
const hash=require("bcrypt")

const jwt = require("jsonwebtoken")
const { verify_token,checkFonction } = require("../midleware/auth.js") 
const Decaissements = require("../models/Decaissements.js")




module.exports = async (app,io) => {
    
    const crud = CRUD_Fonction(io)

    app.post("/connexion",async(req,res)=>{

        try{
       const { username, password } = req.body
       const user= await users.findOne({ where: {username}})


       //si l'utilisateur n'est pas connecté
       if(!user){
        return res.status(404).json({ message: "nom d'utilisateur ou mot de passe incorrect" })
       }



       //
       const isMatch= await  hash.compare(password,user.password)

       if (!isMatch) {
         return res.status(401).json({ message: "Mot de passe incorrect" })
               }
       
            //    generer token
              const token= jwt.sign(
                    {id:user.id,username:user.username,fonction:user.fonction},
                    process.env.JWT_SECRET,
                    { expiresIn:"1d"}
                )

                res.json({token:token,message: `Utilisateur  connecté `})

            }

            catch (error) {
            console.error(error)
            res.status(500).json({ message: "Erreur serveur" })
          }


    })



    app.post("/deconnexion",(req,res)=>{
      return res.json({ message: "Déconnecté avec succès" })
    })


    app.post("/users/create", verify_token, checkFonction(["Directeur_General"]), async (req, res) => {
      try {
        const user = await createUserAccount({ users, hash, input: req.body })
        return res.status(201).json({
          message: "Utilisateur ajouté",
          user
        })
      } catch (error) {
        if (error.statusCode) {
          return res.status(error.statusCode).json({ message: error.message })
        }
        console.error("Erreur de création utilisateur:", error)
        return res.status(500).json({ message: "Erreur serveur" })
      }
    })


    app.get("/users/get", verify_token, checkFonction(["Directeur_General"]), (req, res) => {
        crud.getAll(users, req, res, (user) => `liste des utilisateurs`)
    })


    // app.get("/users/get",verify_token, (req, res) => {
    //     res.sendFile(path.join(__dirname + '/../templates/index.html'))
    // })




    app.post("/users/update/:id", verify_token, checkFonction(["Directeur_General"]), (req, res) => {
        crud.update(users, req, res, (user) => `L'utilisateur  a été modifié`)
    })


    app.post("/users/delete/:id", verify_token, checkFonction(["Directeur_General"]), (req, res) => {
        crud.delete(users, req, res, (user) => `L'utilisateur  a été supprimé`)
    })





    // BESOINS
    app.post("/besoins/create",verify_token, async (req, res) => {

      try{
        const {devis:devisListInput, ...besoinData}=req.body
        const besoin= await besoins.create({ ...besoinData,user_id: req.user.id })
     
        let devisList = []

            if (Array.isArray(devisListInput)) {
            devisList = await Promise.all(
                devisListInput.map(async (item) => {
                if (!item.designation || !item.quantite || !item.montant) return null

                return await devis.create({
                    designation: item.designation,
                    quantite: parseInt(item.quantite),
                    montant: parseFloat(item.montant),
                    besoin_id: besoin.id
                })
                })
            )

            devisList = devisList.filter(Boolean)
           
            }

            // EMIT ICI
            io.emit("new_besoin", {
              ...besoin.toJSON(),
              devis: devisList
            })

            res.json({
            message: "Besoin + Devis créés avec succès",
            besoin,
            devisCount: devisList.length,
            devis: devisList
            })



      }


      catch(error){
                  console.error(error)
            res.status(500).json({
              message: "Erreur serveur",
              error: error.message
            })
      }

    })



     app.get("/besoins/get",verify_token,async (req, res) => {

            try {

              const role = req.user.fonction
              

              let whereClause = {}
             
              //  technicien ou stagiaire voit seulement ses données
                if (role === "Technicien" || role === "STAGIAIRE") {
                  whereClause.user_id = req.user.id
                
                }

                const data = await besoins.findAll({
                  
                    include: [{ model: devis }],
                    where: whereClause,
                    order:[["createdAt","DESC"]]
                })

                res.status(200).json( data)
            } 
            catch (error) {
                res.status(500).json({
                message: "Erreur serveur",
                error: error.message
                })
            }

            
            })

            

            

    app.post("/besoins/update/:id",verify_token, async (req, res) => {

      

      try {


        const element = await besoins.findByPk(req.params.id)

                if (!element) {
                return res.status(404).json({ message: "Élément non trouvé" })
                }

         if( 
                       ( req.user.fonction === "Technicien" || req.user.fonction=== "STAGIAIRE" ) &&
                        (
                            element.validate_cs ||
                            element.validate_dg ||
                            element.validate_cais ||
                            element.validate_compt
                        )

                    )  {
                        return res.status(403).json({ message: "Vous n'etes pas autorisé à modifier cette donnée" })
                    }


                    if(element.validate_dg && req.user.fonction !=="Directeur_General"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé à modifier cette donnée" })
                    }

                     if(element.validate_compt && req.user.fonction==="CAISSIERE"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé à modifier cette donnée" })
                    }

                     if(element.validate_cais && req.user.fonction==="COMPTABLE"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé à modifier cette donnée" })
                    }




        const { devis: devisInput, ...besoinData } = req.body

        //  update besoin
        await besoins.update(besoinData, {
          where: { id: req.params.id }
        })

      

        if (!Array.isArray(devisInput) || devisInput.length === 0) {
          return res.status(400).json({
            message: "Un besoin doit contenir au moins un devis"
          })
        }

        let devisList = await Promise.all(
          devisInput.map(async (item) => {

            // ignorer lignes vides
            if (!item.designation || !item.quantite || !item.montant) {
              return null
            }

        //  UPDATE
        if (item.id) {
          await devis.update(
            {
              designation: item.designation,
              quantite: parseInt(item.quantite),
              montant: parseFloat(item.montant)
            },
            { where: { id: item.id } }
          )

          return { ...item, updated: true }
        }

        //  CREATE 
        const newDevis = await devis.create({
          designation: item.designation,
          quantite: parseInt(item.quantite),
          montant: parseFloat(item.montant),
          besoin_id: req.params.id
        })

        return newDevis
      })
    )

    devisList = devisList.filter(Boolean)

    //  au moins 1 devis valide
    if (devisList.length === 0) {
      return res.status(400).json({
        message: "Au moins un devis valide est requis"
      })
    }


    const updatedBesoin = await besoins.findByPk(req.params.id, {
           include: [{ model: devis }]
               })

    io.emit("update_besoin", updatedBesoin)


    res.status(200).json({
      message: "Mise à jour réussie",
      devis: devisList
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})





    app.post("/besoins/delete/:id",verify_token, async(req, res) => {

        crud.delete(besoins, req, res, (besoin) => `Besoin  supprimé`)
    })



    app.post("/besoins/validate/:id",verify_token, async(req,res)=>{
      crud.Validate(besoins,req,res,(besoin)=>`Besoin  validé`)
    })





    //DECIASSEMENTS

    app.post("/decaissements/create",verify_token, async(req, res) => {
        // crud.create(decaissements, req, res, (dec) => `Décaissement   créé`)

        try{
          const decaissement= await decaissements.create({ ...req.body, user_id: req.user.id })
        io.emit("new_decaissement", decaissement)

          res.json({
            message: "Decaissement créés avec succès",
            decaissement,

            })
        }
        catch(error){
          console.error(error)
            res.status(500).json({
              message: "Erreur serveur",
              error: error.message
            })
        }
        

    })



    app.get("/decaissements/get",verify_token, async(req, res) => {
        try {

              const role = req.user.fonction

              let whereClause = {}
             

              //  technicien ou stagiaire voit seulement ses données
                if (role === "Technicien" || role === "STAGIAIRE") {
                  whereClause.user_id = req.user.id
                    
                }



                const data = await decaissements.findAll({
                 
                    where: whereClause,
                    order:[["createdAt","DESC"]]
                })


                res.status(200).json(data)
            } 
            catch (error) {
                res.status(500).json({
                message: "Erreur serveur",
                error: error.message
                })
            }


    })


    


    app.post("/decaissements/update/:id",verify_token, (req, res) => {
        crud.update(decaissements, req, res, (dec) => `Décaissement  modifié`)
    })


    app.post("/decaissements/delete/:id",verify_token, (req, res) => {
        crud.delete(decaissements, req, res, (dec) => `Décaissement  supprimé`)
    })

    app.post("/decaissements/validate/:id",verify_token, async(req,res)=>{
      crud.Validate(decaissements,req,res,(decaissement)=>`Besoin  validé`)
    })



    //restrictions
    app.get("/restrictions",verify_token,(req, res) => {
        let isRestricted =false
        let showCreateUser=false
        const role=req.user.fonction

        // console.log("mon role",role)

         if (role === "Technicien" || role === "STAGIAIRE") { 
                    isRestricted =true
                }

          else if(role==="Directeur_General"){
                   showCreateUser=true
                }


          res.status(200).json({isRestricted,showCreateUser})

    })


}