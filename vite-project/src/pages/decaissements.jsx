import Acceuil from "./acceuil.jsx"
import {  useState } from 'react'
import "./css/fiche_besoin.css"
import "../api/api.js"
import { useEffect } from "react"
import "./css/acceuil.css"
import InstallButton from "./InstallButton.jsx"




import {getData,updateData,createData,deleteData,ValidateData} from "../api/api.js"


function Decaissements(){

  


  const [decaissements,setDecaissements]=useState([])

    const [fiche_decaiss,show_fiche_decaiss]=useState(false)
    const [editingId,setEditingId]=useState(null)

    const [date,setDate]=useState("")
    const [reference_piece,setReference_piece]=useState("")
    const [beneficiaire,setBeneficiaire]=useState("")
    const [fonction,setFonction]=useState("")
    const [cnib_num,setCnib_num]=useState("")
    const [date_delivrance,setDate_delivrance]=useState("")
    const [date_expiration,setDate_expiration]=useState("")
    const [montant,setMontant]=useState("")
    const [motif,setMotif]=useState("")
    const [Type_Paiement,setType_paiement]=useState("")
    

    
const handleEdit = (dec) => {
  setEditingId(dec.id)
  setDate(dec.date)
  setReference_piece(dec.reference_piece)
  setBeneficiaire(dec.beneficiaire)
  setFonction(dec.fonction)
  setCnib_num(dec.cnib_num)
  setDate_delivrance(dec.date_delivrance)
  setDate_expiration(dec.date_expiration)
  setMontant(dec.montant)
  setMotif(dec.motif)
  setType_paiement(dec.type_paiement)
  show_fiche_decaiss(true)

  console.log("EDIT DATA:", dec)
}





const resetForm = () => {
  setDate("")
  setReference_piece("")
  setBeneficiaire("")
  setFonction("")
  setCnib_num("")
  setDate_delivrance("")
  setDate_expiration("")
  setMontant("")
  setMotif("")
  setType_paiement("")
}





const formData = {

  date,
  reference_piece,
  beneficiaire,
  fonction,
  cnib_num,
  date_delivrance,
  date_expiration,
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
  setReference_piece(dec.reference_piece)
  setBeneficiaire(dec.beneficiaire)
  setFonction(dec.fonction)
  setCnib_num(dec.cnib_num)
  setDate_delivrance(dec.date_delivrance)
  setDate_expiration(dec.date_expiration)
  setMontant(dec.montant)
  setMotif(dec.motif)
  setType_paiement(dec.type_paiement)
  show_fiche_decaiss(true)

  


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



      



    return(
    <>

   <Acceuil showBesoins={false}  showDecaissements={true} showUser={false} besoins={null}  decaissements={decaissements} OnUpdate={handleEdit}
   OnDelete={(id)=>deleteData("decaissements",id,setDecaissements,setMessage)  } OnValidate={(id)=>ValidateData("decaissements",id,setDecaissements,setMessage)} OnPrint={handlePrint}

   title="DECAISSEMENTS"
   />


{/* message d'erreur ou de succès */}
   { message && (
                <div  className="message">
                    {message}
                </div>
            )}




      <div className="fab"  onClick={()=>show_fiche_decaiss(true)}>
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




    <div className="form-container">
  <h2 className="form-title">Fiche de Décaissement des fonds</h2>

  <div className="row">
  <div className="input-group">
    <label >Date:</label>
    
{isPrinting ? (<span>{date.split("T")[0]}</span>):(
    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} name="date" required/>
)}
  </div>



  <div className="input-group">
    <label  >N° Reference:</label>
    {isPrinting ? (<span>{reference_piece}</span>):(
      <input type="text" value={reference_piece} onChange={(e) => setReference_piece(e.target.value)} name="reference_piece" />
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

<div className="input-group">
  <label>CNIB n°  </label>
  {isPrinting ? (<span>{cnib_num}  </span>):(
    <input type="text" value={cnib_num} onChange={(e) => setCnib_num(e.target.value)} name="cnib_num" style={{ padding: '5px', width: '50px', margin: '0 10px' }} required/>
  )}

   <label>  DU:  </label>  {isPrinting ? (<span>{date_delivrance.split("T")[0]}</span>):(
    <input type="date" value={date_delivrance} onChange={(e) => setDate_delivrance(e.target.value)} name="date_delivrance" style={{ padding: '5px', width: '50px', margin: '0 10px' }} required/>
  )}

  <label>  AU:  </label> {isPrinting ? (<span>{date_expiration.split("T")[0]}</span>):(
    <input type="date" value={date_expiration} onChange={(e) => setDate_expiration(e.target.value)} name="date_expiration" style={{ padding: '5px', width: '50px', margin: '0 10px' }} required/>
  )}
</div>


<div className="input-group">
  <label>Declare avoir reçu la somme de:</label>
  {isPrinting ? (<span>{montant}</span>):(
    <input type="number" value={montant} onChange={(e) => setMontant(e.target.value)} name="montant" required/>
  )}
</div>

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
  <button className="btn-cancel" type="reset" onClick={()=>show_fiche_decaiss(false)}>Annuler</button>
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