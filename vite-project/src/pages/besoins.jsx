import Acceuil from "./acceuil.jsx"
import {  useState } from 'react'
import "./css/fiche_besoin.css"
import {getData,updateData,createData,deleteData,ValidateData} from "../api/api.js"
import { useEffect } from "react"
import InstallButton from "./InstallButton.jsx"
import { io } from "socket.io-client"




// import { useNavigate } from "react-router-dom"



function Besoins() {

  // const navigate=useNavigate()

  const [fiche_besoin,show_fiche_Besoins]=useState(false)
  const [besoins,setBesoins]=useState([])
  const [editingId,setEditingId]=useState(null)

    // champs
  const [dateBesoin,setDate]=useState("")
  const [reference_piece,setRefPiece]=useState("")
  const [service_demandeur,setService]=useState("")
  const [nom_demandeur,setDemandeur]=useState("")
  const [motif,setmotif]=useState("")
  //const [status_besoin,setStatus]=useState("")






const [rows,setRows]=useState([{designation:"",quantite:"",montant:""}])

const addRow=()=>{
setRows([...rows,{designation:"",quantite:0,montant:0}])
}


const removeRows=(index)=>{
const newRows=rows.filter((_,i)=> i !== index)
setRows(newRows)
}

const handleChange = (index, field, value) => {
  const newRows = [...rows]
  newRows[index][field] = value
  setRows(newRows)
}

const total = rows.reduce((sum, row) => sum + Number(row.montant || 0), 0)



const formData={
  dateBesoin,
  reference_piece,
  service_demandeur,
  nom_demandeur,
  motif,
  devis:rows

}

 // pagination
    // const [page, setPage] = useState(1) 

    // const nextPage=()=>{
    //   setPage((prev)=>prev+1)
    //   console.log("page "+page)
    // } 
    
    // const prevPage=()=>{
    //   setPage((prev)=> prev>1 ? prev-1 : 1)
    //   console.log("page "+page)
    // }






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
  getData("besoins",setBesoins)
  
},[])




const handleEdit=(bes)=>{
setEditingId(bes.id)
setDate(bes.dateBesoin.split("T")[0])
setService(bes.service_demandeur)
setDemandeur(bes.nom_demandeur)
setRefPiece(bes.reference_piece)
//setStatus(bes.status_besoin)
setmotif(bes.motif)

setRows(
  bes.Devis?.map(d => ({
    id: d.id,
    designation: d.designation,
    quantite: d.quantite,
    montant: d.montant
  })) || []
)

show_fiche_Besoins(true)
}



// impression de la fiche de besoin
const [isPrinting,setPrinting]=useState(false)

const handlePrint=(bes)=>{
setPrinting(true)
setDate(bes.dateBesoin)
setService(bes.service_demandeur)
setDemandeur(bes.nom_demandeur)
setRefPiece(bes.reference_piece)

setmotif(bes.motif)

setRows(
  bes.Devis?.map(d => ({
    id: d.id,
    designation: d.designation,
    quantite: d.quantite,
    montant: d.montant
  })) || []
)

show_fiche_Besoins(true)
}


const resetForm=()=>{
setDate("")
setRefPiece("")
setService("")
setDemandeur("")
setmotif("")
setRows([{designation:"",quantite:"",montant:""}])
}




useEffect(() => {
  if (isPrinting && fiche_besoin) {
    // attendre que le DOM soit vraiment prêt
    const timer = setTimeout(() => {
      window.print()

      setPrinting(false)
      show_fiche_Besoins(false)
    }, 100) // petit délai suffisant

    return () => clearTimeout(timer)
  }
}, [isPrinting, fiche_besoin, rows])


//socket temps réel
useEffect(() => {
  const socket = io("http://192.168.100.247:5000")
  socket.on("new_besoin", (data) => {
    console.log("Nouveau besoin reçu", data)

    getData("besoins", setBesoins)

   
  })

  socket.on("update_besoin", () => {
    getData("besoins", setBesoins)
})

  socket.on("delete_besoin", () => {
    getData("besoins", setBesoins)
})

  socket.on("validate_besoin", () => {
    getData("besoins", setBesoins)
})

  return () => socket.disconnect()
}, [])






    return (
        <>
            <Acceuil showBesoins={true} showDecaissements={false} showUser={false}  besoins={besoins} decaissements={null} users={null} OnDelete={(id)=>deleteData("besoins",id,setBesoins,setMessage)}
            OnUpdate={handleEdit} OnValidate={(id)=>ValidateData("besoins",id,setBesoins,setMessage)} 
            OnPrint={handlePrint}
              title="BESOINS"/>



              

             
   { message && (
                <div  className="message">
                    {message}
                </div>
            )}


            <div className="fab"  onClick={()=>show_fiche_Besoins(true)}>
                <i className="fas fa-plus" ></i>
            </div>


         { fiche_besoin && (

            <>
            <form className="modal-overlay"  onSubmit={(e)=>{
              e.preventDefault()

               const invalidRow = rows.some(
                  (row) =>
                    Number(row.quantite) <= 0 ||
                    Number(row.montant) <= 0 ||
                    !row.designation.trim()
                )

                if (invalidRow) {
                  alert("Veuillez remplir correctement tous les devis")
                  return
                }


              if(editingId){
                updateData({
                  endpoint:"besoins",
                  id:editingId,
                  formData,
                  setState:setBesoins,
                  closeModal:()=>{
                    show_fiche_Besoins(false)
                    setEditingId(null)
                    resetForm()
                    setRows([{ designation: "", quantite: 0, montant: 0 }])
                  },
                  setMessage
                })     
              }

     else{

       createData({endpoint:"besoins",
              formData,
              setState: setBesoins,
              closeModal: () => { 
                show_fiche_Besoins(false) 
                resetForm()
              },
              setMessage
            })


     }

  }} >



    {/* FICHE DE BESOIN */}

    <div className="form-container" >

  <h2 className="form-title" >
    Fiche d'expression de besoin</h2>

  <div className="row">
  <div className="input-group">
    <label >Date:</label>

    { isPrinting ? ( <span>{dateBesoin.split("T")[0]}</span>)  :(
    <input type="date" value={dateBesoin} onChange={(e)=>setDate(e.target.value)} name="dateBesoin" required />
    ) }
  </div>

 
</div>

<div className="input-group">
  <label>Service demandeur:</label>
  { isPrinting ? ( <span>{service_demandeur.toLocaleLowerCase()}</span>)  :(
  <input type="text" value={service_demandeur} onChange={(e)=>setService(e.target.value)} name="service_demandeur" required />
  ) }
</div>

<div className="input-group">
  <label>Nom du demandeur:</label>
  { isPrinting ? ( <span>{nom_demandeur}</span>)  :(
  <input type="text" value={nom_demandeur} onChange={(e)=>setDemandeur(e.target.value)} name="nom_demandeur" required />
  ) }
</div>

<div className="input-group">
  <label>Motif:</label>
  { isPrinting ? ( <span>{motif.toLocaleLowerCase()}</span>)  :(
  <input type="text" value={motif} onChange={(e)=>setmotif(e.target.value)} name="motif" required />
  ) }
</div>


{/* <!-- Devis --> */}

<h5>Devis</h5>
<table className="grid-table" id="dynamicTable">    
    <thead>
        <tr>
       <th style={{width: "50px"}} >Numero</th>
      <th>Désignation</th>
      <th >Quantité</th>
     
      <th >Montant</th>
      {isPrinting ? "" : (
      <th >Supprimer</th> 
      )}

      </tr>
      
    </thead>

   <tbody>
  {rows.map((row, index) => (
    <tr key={index}>
      <td>{index + 1}</td>

      <td>
        { isPrinting ? ( <span>{row.designation.toLocaleLowerCase()}</span>)  :(
        <textarea
          value={row.designation}
          onChange={(e) => handleChange(index, "designation", e.target.value)}
          required
        />
        ) }
      </td>

      <td>
        { isPrinting ? ( <span>{row.quantite}</span>)  :(
        <input
          type="number"
          value={row.quantite}
          onChange={(e) => handleChange(index, "quantite", e.target.value)}
         required
        />
               )}
      </td>

      <td>
        { isPrinting ? ( <span>{row.montant}</span>)  :(
        <input
          type="number"
          value={row.montant}


          onChange={(e) => handleChange(index, "montant", e.target.value)}
required
        />
        )}
      </td>

{isPrinting ? "" : (
      <td>
        <button type="button" onClick={() => removeRows(index)}>🗑</button>
      </td>
)}

    </tr>
  ))}
</tbody>

    <tfoot>
      <tr style={{backgroundColor: "#F7FAFC", fontWeight: "bold"}}>
        <td colSpan={3} style={{textAlign: "right", paddingRight: "20px"}}>TOTAL GÉNÉRAL</td>
        <td id="totalAmount">{total.toLocaleString()}</td>
        <td></td>
      </tr>
    </tfoot>


</table>

{isPrinting ? "" : (
  <button className="btn-add" type="button" onClick={()=>addRow()}>
    + Ajouter une ligne
  </button>
)}



<div className="signature-section">
  <div>Demandeur</div>
  <div>Chef de service</div>
  <div>Visa DG</div>
</div>

{isPrinting ? (
  ""
) : (
<div className="footer-buttons">
  <button className="btn-cancel" type="reset" onClick={()=>show_fiche_Besoins(false)}>Annuler</button>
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

export default Besoins
