import Acceuil from "./acceuil.jsx"
import {  useState } from 'react'
import "./css/fiche_besoin.css"
import "../api/api.js"
import { useEffect } from "react"
import "./css/acceuil.css"
import InstallButton from "./InstallButton.jsx"
import { io } from "socket.io-client"
import writtenNumber from "written-number"
import fr from "written-number/lib/i18n/fr.json"

writtenNumber.defaults.lang = "fr"
writtenNumber.i18n.fr = fr



import {getData,updateData,createData,deleteData,ValidateData} from "../api/api.js"


function Decaissements(){

  


  const [decaissements,setDecaissements]=useState([])

    const [fiche_decaiss,show_fiche_decaiss]=useState(false)
    const [editingId,setEditingId]=useState(null)

    const [date,setDate]=useState("")
    // const [reference_piece,setReference_piece]=useState("")
    const [beneficiaire,setBeneficiaire]=useState("")
    const [fonction,setFonction]=useState("")
    const [cnib_num,setCnib_num]=useState("")
    const [date_delivrance,setDate_delivrance]=useState("")
    const [lieu,setlieu]=useState("")
    const [montant,setMontant]=useState("")
    const [motif,setMotif]=useState("")
    const [Type_Paiement,setType_paiement]=useState("")
    const  [id,setId]=useState("")
    
    

    
const handleEdit = (dec) => {
  setEditingId(dec.id)
  setDate(dec.date.split("T")[0])
  // setReference_piece(dec.reference_piece)
  setBeneficiaire(dec.beneficiaire)
  setFonction(dec.fonction)
  setCnib_num(dec.cnib_num)
  setDate_delivrance(dec.date_delivrance.split("T")[0])
  setlieu(dec.lieu)
  setMontant(dec.montant)
  setMotif(dec.motif)
  setType_paiement(dec.Type_Paiement)
  show_fiche_decaiss(true)

  console.log("EDIT DATA:", dec)
}





const resetForm = () => {
  setDate("")
  // setReference_piece("")
  setBeneficiaire("")
  setFonction("")
  setCnib_num("")
  setDate_delivrance("")
  setlieu("")
  setMontant("")
  setMotif("")
  setType_paiement("")
  setId("")
  setEditingId(null)
}





const formData = {

  date,
  // reference_piece,
  beneficiaire,
  fonction,
  cnib_num,
  date_delivrance,
  lieu,
  montant,
  motif,
  Type_Paiement
}


// message d'erreur ou de succès
const [message,setMessage]=useState("")

useEffect(()=>{

   if(message){
const timer= setTimeout(()=>{

 setMessage(null)
},5000)
return ()=>clearTimeout(timer)
}

},[message])




       useEffect(()=>{    
                 getData("decaissements",setDecaissements)
         
            },[])




// impression de la fiche de besoin
const [isPrinting,setPrinting]=useState(false)
const handlePrint = (dec) => {
  setPrinting(true)
  setDate(dec.date)
  // setReference_piece(dec.reference_piece)
  setBeneficiaire(dec.beneficiaire)
  setFonction(dec.fonction)
  setCnib_num(dec.cnib_num)
  setDate_delivrance(dec.date_delivrance)
  setlieu(dec.lieu)
  setMontant(dec.montant)
  setMotif(dec.motif)
  setType_paiement(dec.Type_Paiement)
  show_fiche_decaiss(true)
  setId(dec.id)
 
}


useEffect(() => {
  if (isPrinting && fiche_decaiss) {
    // attendre que le DOM soit vraiment prêt
    const timer = setTimeout(() => {
      window.print()

      setPrinting(false)
      show_fiche_decaiss(false)
    }, 100) // petit délai suffisant

    return () => clearTimeout(timer)
  }
}, [isPrinting, fiche_decaiss])





//socket temps réel
useEffect(() => {
  const socket = io("http://192.168.100.247:5000")
  socket.on("new_decaissement", (data) => {
    console.log("Nouveau décaissement reçu", data)
    getData("decaissements", setDecaissements) // rafraîchir la liste des besoins
  })

  socket.on("update_decaissement", () => {
   getData("decaissements", setDecaissements)
})

socket.on("delete_decaissement", () => {
   getData("decaissements", setDecaissements)
})

socket.on("validate_decaissement", () => {
   getData("decaissements", setDecaissements)
})


  return () => socket.disconnect()
}, [])




//conversion en lettres du montant
const montantEnLettres = (nombre) => {

  if (!nombre) return ""

  const montant = Number(nombre)

  const entier = Math.floor(montant)

  const decimal = Math.round((montant - entier) * 100)

  let resultat =
    writtenNumber(entier) 

  if (decimal > 0) {
    resultat +=
      " virgule " +
      writtenNumber(decimal)
      
  }

  resultat += " francs CFA"

  return resultat
}

const montantLettre = montantEnLettres(montant)
      



    return(
    <>

   <Acceuil showBesoins={false}  showDecaissements={true} showUser={false} besoins={null} users={null} decaissements={decaissements} OnUpdate={handleEdit}
   OnDelete={(id)=>deleteData("decaissements",id,setDecaissements,setMessage)  } OnValidate={(id)=>ValidateData("decaissements",id,setDecaissements,setMessage)} OnPrint={handlePrint}

   title="DECAISSEMENTS"
   />


{/* message d'erreur ou de succès */}
   { message && (
                <div  className="message">
                    {message}
                </div>
            )}




        <div className="fab"  onClick={()=>{ resetForm(); setEditingId(null); show_fiche_decaiss(true); }}>
                <i className="fas fa-plus" ></i>
            </div>


            {fiche_decaiss && (

                <>

    <form className="modal-overlay"    onSubmit={(e) => {
      e.preventDefault()
      console.log({formdata:formData})

    if (editingId) {
      updateData({
        endpoint:"decaissements",
        id: editingId,
        formData,
        setState: setDecaissements,
        closeModal: () => {
          show_fiche_decaiss(false)
          setEditingId(null)
          resetForm()
        }
        ,setMessage
      })
    } 
    else {
      createData({endpoint:"decaissements",
        formData,
        setState: setDecaissements,
        closeModal: () => {
          show_fiche_decaiss(false)
          resetForm()
        },
        setMessage
          
      })
    }
  }}  >




    <div className={`form-container ${isPrinting ? "printable" : ""}`}>
  <h2 className="form-title">Fiche de Décaissement des fonds</h2>

  <div className="row">
  <div className="input-group">
    <label >Date:</label>
    
{isPrinting ? (<span>{date.split("T")[0]}</span>):(
    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} name="date" required/>
)}
  </div>



  <div className="input-group">
   
    {isPrinting ? ( <> <label  >N°:</label> <span>{id}</span>  </>):(
      // <input type="text" value={reference_piece} onChange={(e) => setReference_piece(e.target.value)} name="reference_piece"  style={{display:"none" }}/>
      ""
    )}
  </div>
</div>


<div className="input-group">
  <label>Je soussigné:</label>
  {isPrinting ? (<span>{beneficiaire}</span>):(
    <input type="text" value={beneficiaire} onChange={(e) => setBeneficiaire(e.target.value)} name="beneficiaire" required/>
  )}
</div>


<div className="input-group">
  <label>Fonction:</label>
  {isPrinting ? (<span>{fonction}</span>):(
    <input type="text" value={fonction} onChange={(e) => setFonction(e.target.value)} name="fonction" required/>
  )}
</div>

<div className="input-group cnib-group">

  
  <div>
  <label>CNIB n°  </label>
  {isPrinting ? (<span>{cnib_num}  </span>):(
    <input type="text" value={cnib_num} onChange={(e) => setCnib_num(e.target.value)} name="cnib_num" style={{  }} required/>
  )}

  </div>

  <div>

   <label>  DU:  </label>  {isPrinting ? (<span>{date_delivrance.split("T")[0]}</span>):(
    <input type="date" value={date_delivrance} onChange={(e) => setDate_delivrance(e.target.value)} name="date_delivrance" style={{ marginLeft: '10px' }} required/>
  )}

  </div>


<div>
  <label>  Lieu:  </label> {isPrinting ? (<span>{lieu}</span>):(
    <input type="text" value={lieu} onChange={(e) => setlieu(e.target.value)} name="lieu"  required/>
  )}

  </div>


</div>


<div className="input-group">
  <label>Declare avoir reçu la somme de:</label>
  
  {isPrinting ? (""):(
     <> 
    <input type="number" value={montant} onChange={(e) => setMontant(e.target.value)} name="montant" required/>
     
      </> 
  )}

  
</div>
<span>{montantLettre}</span> <br /> <br />


<div className="input-group">
  <label>Motif de la sortie:</label>
  {isPrinting ? (<span>{motif}</span>):(
    <input type="text" value={motif} onChange={(e) => setMotif(e.target.value)} name="motif" required/>
  )}
</div>


{isPrinting ? (<span>Type de paiement: {Type_Paiement}</span>):(

<div className="input-group">
  

  <label>
    
    <input
      type="radio"
      name="type_paiement"
      value={"espèce"}
      checked={Type_Paiement === "espèce"}
      onChange={(e) => {
        setType_paiement(e.target.value)
     
       }  }

       required
     />
    Espèce
  </label>

  <label>
    <input
      type="radio"
      name="type_paiement"
      value={"chèque"}
      checked={Type_Paiement === "chèque"}
      onChange={(e) => {
        setType_paiement(e.target.value)
         
      }
      }
    />
    Chèque
  </label>

  <label>
    <input
      type="radio"
      name="type_paiement"
      checked={Type_Paiement === "virement"}
      value={"virement"}
      onChange={(e) => {
        setType_paiement(e.target.value)
     
         
      }}
    />
    Virement
  </label>
  
</div>
)}



<div className="signature-section">
  <div>Beneficiare</div>
  <div>Caissière</div>
  <div>Comptable</div>
  <div>Visa DG</div>
</div>


{ isPrinting ? "" :(
<div className="footer-buttons">
  <button className="btn-cancel" type="reset" onClick={()=>{ show_fiche_decaiss(false); resetForm(); setEditingId(null); }}>Annuler</button>
  <button className="btn-save" type="submit">Enregistrer</button>
</div>

)}

  </div>

  </form>

  </>

            )}



    </>

    )
}

export default Decaissements