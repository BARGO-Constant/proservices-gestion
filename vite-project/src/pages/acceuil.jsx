import { useState } from "react";
import {Link} from 'react-router-dom'
import { useMemo,useEffect } from "react";
import { deconnexion } from "../api/api";
import {Restrictions} from "../api/api.js"
import { useNavigate } from "react-router-dom"
import InstallButton from "./InstallButton.jsx"



  

import "./css/acceuil.css"


function Acceuil ( {showBesoins,showDecaissements,showUser,title,besoins,decaissements,users,OnUpdate,OnDelete,OnValidate,OnPrint} ) 

{

  const navigate = useNavigate()

    const [search,setSearch]=useState("")
    const [selectedDevis,setSelectedDevis]=useState([])
    const [showDevis,setshowDevis]=useState(false)


    const  moisActu =  new Date().getMonth()+1 
    const  yearActu  =new Date().getFullYear() 

    //barre de statistique et lien vers accès
   const [isRestricted,setRestricted]=useState(false)
   const [showCreateUser, setCreateUser]= useState(false)


  
   useEffect(()=>{
    Restrictions(setRestricted,setCreateUser,navigate)
        },[])


    //calcul de pourcentage et total du mois
    const TotalMonth=(mois,year,data,type)=>{

      return  (data || []) .reduce((total,item)=>{

        //date du besoin ou du decaissement
        
        const date= new Date( 
          type==="besoins" ? item.dateBesoin : item.date
        )

       const moisItem= date.getMonth()+1
       const anneItem=date.getFullYear()


       if(mois=== moisItem && year=== anneItem){

        //besoins avec devis

        if(type==="besoins"){

              const totalDevis= item.Devis?.reduce(
                (sum,d)=> sum+ Number(d.montant || 0),
                0
              ) || 0

              return total+totalDevis 
        }

        //decaissements

        if(type==="decaissements"){
          return total+Number(item.montant || 0)
        }

  

    }

    return total
    }, 0)
    
    }

    // Mois et  année passé 
    const previousMonth=moisActu===1 ? 12: moisActu-1
    const previousYear= moisActu===1 ? yearActu-1:yearActu
   
     // TOTAUX 
      const TotalBesPres=TotalMonth(moisActu,yearActu,besoins,"besoins")
     
      const TotalBespasse=TotalMonth(previousMonth,previousYear,besoins,"besoins")

       const TotalDecPres=TotalMonth(moisActu,yearActu,decaissements,"decaissements")
       const TotalDecpasse=TotalMonth(previousMonth,previousYear,decaissements,"decaissements")
      

       //pourcentage besoin
      const pourcentageBes= useMemo( ()=>{
        if (TotalBespasse === 0) return 100

        return ((TotalBesPres - TotalBespasse) / TotalBespasse) * 100
      },[TotalBespasse,TotalBesPres])

      
      //pourcentage Decaissement
       const pourcentageDec= useMemo( ()=>{
        if (TotalDecpasse === 0) return 100

        return ((TotalDecPres - TotalDecpasse) / TotalDecpasse) * 100
      },[TotalDecpasse,TotalDecPres])



      // fllter des données

   
      const besoinsfiltre=(besoins || []).filter((bes)=>{
        if(!search ) return true //absence de recherche
        const value=search.toLowerCase()

          // FILTRE DES BESOINS
           const matchBesoin =
          String(bes.id)?.includes(value) ||
          bes.service_demandeur?.toLowerCase().includes(value) ||
          bes.nom_demandeur?.toLowerCase().includes(value) ||
          bes.motif?.toLowerCase().includes(value)

          // FILTRE DES DEVIS
          // recherche dans les devis
          const matchDevis = bes.Devis?.some((devis) => { //some verifie s'il a au moins un resultat
            return (
              String(devis.montant).includes(value) ||
              devis.designation?.toLowerCase().includes(value) ||
              String(devis.quantite).includes(value)
            )
          })

        return matchBesoin || matchDevis


        })


        //Filtrer les decaissements
       const decaissementFiltre = (decaissements || []).filter((dec) => {

        if (!search) return true

        const value = search.toLowerCase()

        const matchDec =
          dec.beneficiaire?.toLowerCase().includes(value) ||
          dec.fonction?.toLowerCase().includes(value) ||
          String(dec.montant).includes(value) ||
          dec.motif?.toLowerCase().includes(value) ||
          dec.statut_decaissement?.toLowerCase().includes(value) ||
          dec.Type_Paiement?.toLowerCase().includes(value) ||
          dec.cnib_num?.toLowerCase().includes(value) ||
          String(dec.date_delivrance)?.toLowerCase().includes(value) ||
          dec.lieu.toLowerCase().includes(value) ||
          String(dec.id)?.toLowerCase().includes(value)

        return matchDec
      })


  const usersfiltre= (users || []).filter((user)=>{
  if(!search) return true
  const value= search.toLowerCase()

  return user.username?.toLowerCase().includes(value) ||
  user.fonction?.toLowerCase().includes(value)
  })



        // export en csv

       const escapeCSV = (value) => {
  if (!value) return ""
  return `"${String(value).replace(/"/g, '""')}"`
}

const [nom_file,setNomFile]=useState("data.csv")

const exports_CSV = (type) => {

  let headers = []
  let rows = []

  if (type === "besoins") {
   setNomFile("besoins.csv")

    headers = [
      "Numero",
      "Date",
      "Service",
      "Demandeur",
      "Motif",
      "Total Devis"
    ]

    rows = (besoins || []).map((bes) => {
      const totalDevis = (bes.Devis || []).reduce(
        (sum, d) => sum + Number(d.montant || 0),
        0
      )

      return [
        escapeCSV(bes.id),
        escapeCSV(bes.dateBesoin?.split("T")[0]),
        escapeCSV(bes.service_demandeur),
        escapeCSV(bes.nom_demandeur),
        escapeCSV(bes.motif),
        escapeCSV(totalDevis)
      ]
    })

  } else if (type === "decaissements") {
    setNomFile("decaissements.csv")
    headers = [
      "Numero",
      "Date",
      "Bénéficiaire",
      "Fonction",
      "CNIB",
      "Date délivrance",
      "Lieu",
      "Montant",
      "Motif",
      "Type Paiement"
    ]

    rows = (decaissements || []).map((dec) => {

      return [
        escapeCSV(dec.id),
        escapeCSV(dec.date?.split("T")[0]),
        escapeCSV(dec.beneficiaire),
        escapeCSV(dec.fonction),
        escapeCSV(dec.cnib_num),
        escapeCSV(dec.date_delivrance?.split("T")[0]),
        escapeCSV(dec.lieu),
        escapeCSV(dec.montant),
        escapeCSV(dec.motif),
        escapeCSV(dec.Type_Paiement)
      ]
    })
  }



        // construction du fhier csv
        let csvContenu=headers.join(";")+
        "\n"+
        rows.map((row)=> row.join(";")).join("\n")

        // fichier
        const blob= new Blob(["\uFEFF"+csvContenu],{ type:"text/csv;charset=utf-8" })
        const url= URL.createObjectURL(blob)

        //telechargement
        const link= document.createElement("a")
        link.href=url
        link.setAttribute("download", nom_file)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        }
    
   


        //menu lateral 
        const [showMenu,setShowMenu]=useState(false)
       

        //pagination
        const [page, setPage] = useState(1)

        const itemsPerPage = 5
        const totalPages = Math.ceil((showBesoins ? besoinsfiltre : decaissementFiltre).length / itemsPerPage)


        const filteredData = showBesoins
        ? besoinsfiltre
        : showDecaissements
        ? decaissementFiltre
        : usersfiltre

        const elementPagin = search
            ? filteredData
            : filteredData.slice(
                (page - 1) * itemsPerPage,
                page * itemsPerPage
              )
        


              //THEME CLAIR/OBSCUR
              const [theme, setTheme] = useState("light");

              useEffect(() => {
                document.documentElement.className = theme;
              }, [theme]);

              const toggleTheme = () => {
                setTheme(prev => (prev === "light" ? "dark" : "light"));
              };



    return (
        <>

 
    <div className={`sidebar ${showMenu ? "show" : ""}`}>


      <button  style={{ background:"#555",color:"black"}}  className="menu-btn" onClick={()=>setShowMenu(!showMenu)}>
               ☰
       </button>


      
        
      <h2><i className="fas fa-university"></i> Proservices Gestion</h2>
  <nav>
    <ul>
     <li className={ showBesoins ? "active" : ""}> 
         <Link to='/besoins'>
         <i className="fas fa-wallet"></i> &nbsp; Besoins 
         </Link>
         </li> 

     <li className={ showDecaissements ? "active" : ""}>
         <Link to='/decaissements'><i className="fas fa-exchange-alt"></i> &nbsp; Décaissements </Link>
         </li> 

     

      { showCreateUser && (
        <>
     <li className={showUser ? "active": ""}>
         <Link to='/liste_users'><i className="fas fa-user-shield"></i> &nbsp; Utilisateurs </Link>
         </li>
         </>

       )} 

       {/* <li > <button onClick={toggleTheme}>Theme Sombre  </button></li> */}
       <li className="p-2">
  <div className="card p-2  border-0">
    
    <div className="d-flex justify-content-between align-items-center">
      
      <div>
        <div className="">
           Thème sombre
        </div>

        
      </div>

      <div className="form-check form-switch m-0">
        <input
          className="form-check-input"
          type="checkbox"
          role="switch"
          checked={theme === "dark"}
          onChange={toggleTheme}
        />
      </div>

    </div>

  </div>
</li>

      <br />  <br /> <li><InstallButton></InstallButton></li>


    </ul>
  </nav>
  
  <p className="deco" onClick={()=> deconnexion()}>Deconnexion</p>

  
      
    </div>



<div className="main-content">

  {/* <div className="message">
    {message}
  </div> */}


 


 {!isRestricted && !showUser && (
  

    <div className="header-card">

      <div className="sub-text">
        TOTAL DES DEPENSES:{" "}
        {new Date().toLocaleString("fr-FR", { month: "long" })} {yearActu}
      </div>

      <h1>
        {(showBesoins ? TotalBesPres : TotalDecPres).toLocaleString()} F CFA
      </h1>

      <div className="sub-text">
        {(showBesoins ? pourcentageBes : pourcentageDec).toFixed(2)}%{" "}
        par rapport au mois passé
      </div>

    </div>

  
)}





<div className="actions-bar">
  <h3>{title}</h3>
  
    <div className="search-input">
     
      
      <input type="text" 
      value={search} onChange={(e)=>
        {
          setSearch(e.target.value)}
         
      }

       placeholder="Rechercher"
        style={{border:'none',background:'none', 
        outline:'none', marginLeft:'10px'}} />

    </div>

{!showUser && (

    <button className="btn-export" onClick={()=> {
      let conf=confirm("Voulez-vous vraiment exporter les données actuelles ?")
      if(!conf) return
      
       showBesoins ? exports_CSV("besoins"): exports_CSV("decaissements")
        }}> export csv</button>

      )}
  
</div>
<br /> 



{showBesoins && (
    
<div className="table-responsive">
<table>
  <thead>
    <tr>
      <th>Numero</th>
      <th>Date</th>
      <th>Service</th>
      <th>nom</th>
      <th>Motif</th>
       <th>devis</th>
      <th>Status</th>

      {!isRestricted && ( <th>Valider</th> )}


      <th>Modifier</th>
      <th>Imprimer</th>
      <th>Supprimer</th>
      
    </tr>
  </thead>
  <tbody>
   {
    ( elementPagin).map((bes)=>(
      <tr key={bes.id}>
        <td data-label="Référence">{bes.id}</td>
        <td data-label="Date">{bes.dateBesoin.split("T")[0]}</td>
        <td data-label="Service">{bes.service_demandeur}</td>
        <td data-label="Demandeur">{bes.nom_demandeur}</td>
        <td data-label="Motif">{bes.motif}</td>
         <td data-label="Devis">
     <button className="d" onClick={()=>{
        setSelectedDevis(bes.Devis || [])
        setshowDevis(true)

      }}
      style={{padding: "7px 5px"}}
      > voir

      </button>
         </td>

       <td data-label="Statut">
                  <div style={{ display: "flex", gap: "5px" }}>

                    
                  

                    
                    <span style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: bes.validate_cs ? "orange" : "gray" }} />


                    <span style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: bes.validate_dg ? "green" : "gray"
                    }} />

                  </div>
                          </td>


       { !isRestricted && ( <td data-label="Valider"> <button  style={{background: "#639165", padding: "7px 5px"}} className="validate" onClick={()=> OnValidate(bes.id)}><i className="fas fa-check"></i> </button>  </td> )}

        <td data-label="Modifier"> <button style={{background: "#5e7b92", padding: "7px 5px"}} className="update" onClick={()=> OnUpdate(bes)}><i className="fas fa-edit"></i> </button>  </td>
         <td data-label="Imprimer"> <button  style={{background: "#555", padding: "7px 5px"}} className="print" onClick={() =>OnPrint(bes)}>🖨</button></td>

        <td data-label="Supprimer"> <button  style={{background: "#a36b66", padding: "7px 1px"}} className="delete" onClick={()=>OnDelete(bes.id)}> <i className="fas fa-trash"></i>  </button>  </td>
        


      </tr>
    ))}
  </tbody>
</table>
</div>


    )}



    {showDevis && (
  <div className="modal-overlay">         
    <div className="form-container">

      <h3>Liste des devis</h3>

      <table className="grid-table">
        <thead>
          <tr>
            <th>Numero</th>
            <th>Désignation</th>
            <th>Quantité</th>
            <th>Montant</th>
          </tr>
        </thead>

        <tbody>
          {selectedDevis.map((d, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{d.designation}</td>
              <td>{d.quantite}</td>
              <td>{d.montant}</td>
            </tr>
          ))}
        </tbody>

        <tfoot>
          <tr>
            <td colSpan="3">TOTAL</td>
            <td>
              {selectedDevis.reduce(
                (sum, d) => sum + Number(d.montant),
                0
              )}
            </td>
          </tr>
        </tfoot>
      </table>

      <button onClick={() => setshowDevis(false)}>
        Fermer
      </button>

    </div>
  </div>
)}



  { showDecaissements && (
    <div className="table-responsive">

        <table>
  <thead>
    <tr>
      <th>Numero</th>
      <th>Date</th>
       
      <th>Beneficiaire</th>
      <th>Fonction</th>
       <th>CNIB</th>
      <th>date_delivrance</th>
       <th>Lieu</th>
      <th>Montant</th>
      <th>Motif</th>
      <th>Type_Paiement</th>
      <th>Status</th>
      {!isRestricted && (<th>Valider</th> )}
      <th>Modifier</th>
      <th>Imprimer</th>
      <th>Supprimer</th>
      
    </tr>
  </thead>
  <tbody>
   {elementPagin.map((dec) => (

  <tr key={dec.id}>
    <td data-label="Numero">{dec.id}</td>
    <td data-label="Date">{dec.date.split("T")[0]}</td>
    <td data-label="Bénéficiaire">{dec.beneficiaire}</td>
    <td data-label="Fonction">{dec.fonction}</td>
    <td data-label="CNIB">{dec.cnib_num}</td>
    <td data-label="Date de délivrance">{dec.date_delivrance.split("T")[0]}</td>
    <td data-label="Lieu">{dec.lieu}</td>
    <td data-label="Montant">{dec.montant}</td>
    <td data-label="Motif">{dec.motif}</td>
    <td data-label="Type Paiement">{dec.Type_Paiement}</td>
    <td >

         <div style={{ display: "flex", gap: "5px", flexDirection: "row" }}>

                    
                  
                    
                    
                    <span style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: dec.validate_cais ? "#9fb348" : "gray" }} />


                      <span style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: dec.validate_compt ? "blue" : "gray"
                    }} />


                    <span style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: dec.validate_dg ? "green" : "gray"
                    }} />

                  </div>

    </td>

   {!isRestricted && (  <td data-label="Valider"> <button style={{background: "#639165", padding: "7px 15px"}} onClick={()=> OnValidate(dec.id)}><i className="fas fa-check"></i> </button>  </td> )}

     <td data-label="Modifier"> <button style={{background: "#5e7b92", padding: "7px 15px"}} onClick={() => OnUpdate(dec)}><i className="fas fa-edit"></i></button></td>
      <td data-label="Imprimer"> <button style={{background: "#555", padding: "7px 15px"}} onClick={() =>OnPrint(dec)}>🖨</button></td>
      <td data-label="Supprimer"> <button style={{background: "#a36b66", padding: "7px 15px"}} onClick={() => OnDelete(dec.id)}><i className="fas fa-trash"></i></button></td>
     
     
  </tr>
))}


  </tbody>
</table>

    </div>

    )}



{ showUser &&(
 <div>
    <table className="table-responsive">
  <thead>
    <tr>
     
      <th>Nom d'utilisateur</th>
      <th>Fonction</th>
      <th>Modifier</th>
      <th>Supprimer</th>
      
    </tr>
  </thead>
  <tbody>
    
   
   {
    ( elementPagin).map((user)=>(

      <tr  key={user.id}>
        
        <td>{user.username}</td>
        <td>{user.fonction}</td>
        <td> <button  style={{background: "#5e7b92",padding: "5px 0px"}} onClick={() => OnUpdate(user)}><i className="fas fa-edit" ></i> </button>  </td>
        <td> <button  style={{background: "#a36b66",padding: "5px 5px"}} onClick={() => OnDelete(user.id)}> <i className="fas fa-trash"></i>  </button>  </td>
       
  
      </tr>
    ))
}
    
  </tbody>

  
</table>
   
</div> )}


{!search && (

<div className="pagination-container">
  <button className="arrow-btn"
  disabled={page===1}
  onClick={()=> setPage(prev=>prev-1)}
   >
    <i className="fas fa-chevron-left"></i>
  </button>




  <button className="arrow-btn" 
  disabled={page===totalPages}
  onClick={()=> setPage(prev=>prev+1)}
  >
    <i className="fas fa-chevron-right"></i>
  </button>
</div>

)}




<h6>Legendes</h6>

<div  className="legendes">

  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      backgroundColor: "gray"
    }}></span>
    <span>En attente</span>
  </div>

  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      backgroundColor: "orange"
    }}></span>
    <span> Validé par le chef de service </span>
  </div>


   <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      backgroundColor: "#9fb348"
    }}></span>
    <span>Validé par la Caissière</span>
  </div>


   <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      backgroundColor: "blue"
    }}></span>
    <span>Validé par le Comptable</span>
  </div>


  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    <span style={{
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      backgroundColor: "green"
    }}></span>
    <span>Validé par le Directeur General</span>
  </div>

</div>



 </div> 

       
</>
)
    
}

export default Acceuil
