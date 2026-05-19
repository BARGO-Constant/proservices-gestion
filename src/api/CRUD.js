const { users, besoins, decaissements, devis } = require("../db/sequelize.js")
const hash=require("bcrypt")


const CRUD_Fonction=(io)=>({

    create:(model,req,res,successMsg)=>{
         if(req.body){

           let  data=  { ...req.body }
           
            if(model===decaissements){
                data.user_id=req.user.id
            }

            // else if(model===users){
            //     if (req.user.fonction !=="Directeur_General"){
            //         res.status(403)json({message:"Vous n'etes pas autorisé a créer un un utilisateur"})
            //     }

            // }

            model.create(data)
            .then((item)=> {
             
                res.json({message: successMsg(item)} ) 
            
         })
            .catch(error=>res.status(500).json({message: error.message}))
        }
    },


    getAll: (model,req,res,successMsg)=>{
      
            model.findAll()
            .then((item)=>res.json(item))
            .catch(error=>res.status(500).json({message: error.message}))
        
    },



    //modifier
    update: async (model, req, res, successMsg) => {

            try {

                const element = await model.findByPk(req.params.id)

                if (!element) {
                return res.status(404).json({ message: "Élément non trouvé" })
                }

               

                if (model === besoins || model === decaissements) {

                    if( 

                         ( req.user.fonction === "Technicien" || req.user.fonction=== "STAGIAIRE" ) && 
                        (
                            element.validate_cs ||
                            element.validate_dg ||
                            element.validate_cais ||
                            element.validate_compt
                        )

                    ){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a modifier cette donnée" })
                    }
                    if(element.validate_dg && req.user.fonction !=="Directeur_General"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a modifier cette donnée" })
                    }

                     if(element.validate_compt && req.user.fonction==="CAISSIERE"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a modifier cette donnée" })
                    }

                     if(element.validate_cais && req.user.fonction==="COMPTABLE"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a modifier cette donnée" })
                    }

                } 


            else if(model===users){
                if (req.user.fonction !=="Directeur_General"){
                    res.status(403).json({message:"Vous n'etes pas autorisé à modifier un utilisateur"})
                }

            }

                
//update 
                let  data=  { ...req.body }
           
               if(model===users  && req.body.password){
                 data.password = await hash.hash(req.body.password, 10)
                   }


                await model.update(data, {
                where: { id: req.params.id }
                })

                const updated = await model.findByPk(req.params.id)

                if(model === decaissements){
                            io.emit("update_decaissement", updated)
                            }

               
                res.json({ message: successMsg(updated) })

            } catch (error) {
                res.status(500).json({ message: error.message })
            }


    },

            delete: async (model, req, res, successMsg) => {

            try {

                const element = await model.findByPk(req.params.id)
               
                if (!element) {
                return res.status(404).json({ message: "Élément non trouvé" })
                }

                 const deletedId = element.id


              
                //regles de gestion
                if (model === besoins || model === decaissements) {
                    if( 

                       ( req.user.fonction === "Technicien" || req.user.fonction=== "STAGIAIRE" ) &&
                        (
                            element.validate_cs ||
                            element.validate_dg ||
                            element.validate_cais ||
                            element.validate_compt
                        )

                    )  {
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a supprimer cette donnée" })
                    }


                    if(element.validate_dg && req.user.fonction !=="Directeur_General"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a supprimer cette donnée" })
                    }

                     if(element.validate_compt && req.user.fonction==="CAISSIERE"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a supprimer cette donnée" })
                    }

                     if(element.validate_cais && req.user.fonction==="COMPTABLE"){
                        return res.status(403).json({ message: "Vous n'etes pas autorisé a supprimer cette donnée" })
                    }

                }


                 else if(model===users){
                if (req.user.fonction !=="Directeur_General"){
                    res.status(403).json({message:"Vous n'etes pas autorisé a supprimer  un utilisateur"})
                }

            }




                await model.destroy({
                where: { id: req.params.id }
                })
                

                //io.emit("delete_item", deletedId)
                    if(model === besoins){
                        io.emit("delete_besoin", deletedId)
                        }

                        if(model === decaissements){
                        io.emit("delete_decaissement", deletedId)
                        }

                      


                res.json({ message: successMsg(element) })

            } catch (error) {
                res.status(500).json({ message: error.message })
            }
            },

            
            //valider 
             Validate: async (model, req, res) => {
                        try {

                            const item = await model.findByPk(req.params.id)

                            if (!item) {
                            return res.status(404).json({ message: "Introuvable" })
                            }

                            const role = req.user.fonction
                            console.log(role)

                            if (!role) {
                                    return res.status(401).json({ message: "Vous devez vous connecté" })
                                    }

                           
                            // besoins
                            if (model === besoins) {

                            if ( role === "Chef_de_Service") {
                                item.validate_cs = true
                                item.validate_attente=false
                            }

                            else if ( role === "Directeur_General") {
                                  item.validate_dg = true
                                  item.validate_attente=false
                            }

                            else {
                                return res.status(403).json({
                                message: "Action non autorisée"
                                })
                            }

                            await item.save()
                            
                            io.emit("validate_besoin", item)
                          
                            return res.json({
                                message: "Validation réussie",
                                
                            })
                            }

                        
                            // DECAISSEMENTS  
                            else if (model === decaissements) {



                            if ( role === "CAISSIERE") {
                                item.validate_cais=true
                                item.validate_attente=false
                            }

                            else if ( role === "COMPTABLE") {
                                item.validate_compt = true
                                item.validate_attente=false
                            }

                            else if (role === "Directeur_General") {
                                item.validate_dg = true
                                item.validate_attente=false
                            }

                            else {
                                return res.status(403).json({
                                message: "Action non autorisée"
                                })
                            }

                            await item.save()
                            io.emit("validate_decaissement", item)

                            return res.json({
                                message: "Validation réussie",
                                statut: item.statut_decaissement
                            })
                            }

                            // mauvais model
                            else {
                            return res.status(400).json({
                                message: "Type non supporté"
                            })
                            }

                        } 
                        
                        catch (error) {
                            console.error(error)
                            res.status(500).json({
                            message: "Erreur serveur"
                            })
                        }
}

            })

  

module.exports={
    CRUD_Fonction
}