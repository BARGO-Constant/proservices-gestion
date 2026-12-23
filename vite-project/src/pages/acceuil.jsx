import { useState } from "react";
import {Link} from 'react-router-dom'
import { useMemo,useEffect } from "react";
import { deconnexion } from "../api/api";
import {Restrictions} from "../api/api.js"
import { useNavigate } from "react-router-dom"
import InstallButton from "./InstallButton.jsx"
import { applyTheme, getStoredTheme } from "../theme.js"
import { getNeedWorkflowStage, getDecaissementWorkflowStage } from "../api/workflowStages.js"



  

import "./css/acceuil.css"

function Acceuil ( {showBesoins,showDecaissements,showUser,title,besoins,decaissements,users,OnUpdate,OnDelete,OnValidate,OnPrint,OnCreate} ) 

{

  const navigate = useNavigate()

    const [search,setSearch]=useState("")
    const [userRoleFilter,setUserRoleFilter]=useState("all")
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
        const value = search.toLowerCase()
        const matchesSearch = !search || user.username?.toLowerCase().includes(value) || user.fonction?.toLowerCase().includes(value)
        const matchesRole = userRoleFilter === "all" || user.fonction === userRoleFilter
        return matchesSearch && matchesRole
      })

      const userRoles = [
        { value: "Directeur_General", label: "Directeur général" },
        { value: "Chef_de_Service", label: "Chef de service" },
        { value: "Technicien", label: "Technicien" },
        { value: "CAISSIERE", label: "Caissière" },
        { value: "COMPTABLE", label: "Comptable" },
        { value: "STAGIAIRE", label: "Stagiaire" }
      ]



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
        const [needsStatusFilter, setNeedsStatusFilter] = useState("all")
        const [decStatusFilter, setDecStatusFilter] = useState("all")

        const itemsPerPage = 5
        const filteredData = showBesoins
        ? besoinsfiltre
        : showDecaissements
        ? decaissementFiltre
        : usersfiltre

        const needsStatusTabs = [
          { id: "all", label: "Tous", data: filteredData },
          { id: "waiting", label: "En attente", data: filteredData.filter((besoin) => getNeedWorkflowStage(besoin) === "waiting") },
          { id: "progress", label: "En cours", data: filteredData.filter((besoin) => getNeedWorkflowStage(besoin) === "progress") },
          { id: "approved", label: "Validés", data: filteredData.filter((besoin) => getNeedWorkflowStage(besoin) === "approved") },
          { id: "invalid", label: "À corriger", data: filteredData.filter((besoin) => getNeedWorkflowStage(besoin) === "invalid") }
        ]

        const decStatusTabs = [
          { id: "all", label: "Tous", data: filteredData },
          { id: "waiting", label: "En attente", data: filteredData.filter((dec) => getDecaissementWorkflowStage(dec) === "waiting") },
          { id: "progress", label: "En cours", data: filteredData.filter((dec) => getDecaissementWorkflowStage(dec) === "progress") },
          { id: "approved", label: "Validés", data: filteredData.filter((dec) => getDecaissementWorkflowStage(dec) === "approved") },
          { id: "invalid", label: "À corriger", data: filteredData.filter((dec) => getDecaissementWorkflowStage(dec) === "invalid") }
        ]

        const visibleData = showBesoins
          ? needsStatusTabs.find((tab) => tab.id === needsStatusFilter)?.data || filteredData
          : showDecaissements
          ? decStatusTabs.find((tab) => tab.id === decStatusFilter)?.data || filteredData
          : filteredData

        const totalPages = Math.max(1, Math.ceil(visibleData.length / itemsPerPage))
        const elementPagin = visibleData.slice((page - 1) * itemsPerPage, page * itemsPerPage)

        useEffect(() => {
          setPage(1)
        }, [search, needsStatusFilter, decStatusFilter, userRoleFilter])


              //THEME CLAIR/OBSCUR
              const [theme, setTheme] = useState(getStoredTheme)

              useEffect(() => {
                applyTheme(theme)
              }, [theme]);

              const toggleTheme = () => {
                setTheme(prev => (prev === "light" ? "dark" : "light"));
              };



    return (
        <>

 
    <button
      className="menu-btn"
      type="button"
      aria-label="Ouvrir le menu"
      aria-expanded={showMenu}
      aria-controls="app-sidebar"
      onClick={() => setShowMenu(true)}
    >
      <i className="fas fa-bars" aria-hidden="true"></i>
    </button>

    <aside id="app-sidebar" className={`sidebar ${showMenu ? "show" : ""}`}>
      <div className="sidebar-brand">
        <span className="brand-mark" aria-hidden="true">PG</span>
        <div>
          <h2>Proservices</h2>
          <span>Gestion</span>
        </div>
        <button className="sidebar-close" type="button" aria-label="Fermer le menu" onClick={() => setShowMenu(false)}>
          <i className="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
      <nav aria-label="Navigation principale">
      <p className="sidebar-section-label">Espace de travail</p>
    <ul>
     <li className={ showBesoins ? "active" : ""}> 
         <Link to='/besoins' onClick={() => setShowMenu(false)}>
         <i className="fas fa-wallet" aria-hidden="true"></i><span>Besoins</span>
         </Link>
         </li> 

     <li className={ showDecaissements ? "active" : ""}>
         <Link to='/decaissements' onClick={() => setShowMenu(false)}><i className="fas fa-exchange-alt" aria-hidden="true"></i><span>Décaissements</span></Link>
         </li> 

     

      { showCreateUser && (
     <li className={showUser ? "active": ""}>
        <Link to='/liste_users' onClick={() => setShowMenu(false)}><i className="fas fa-user-shield" aria-hidden="true"></i><span>Utilisateurs</span></Link>
         </li>
       )} 

       <li className="sidebar-theme-item">
         <label className="sidebar-theme">
           <i className={`fas ${theme === "dark" ? "fa-moon" : "fa-sun"}`} aria-hidden="true"></i>
           <span>Thème sombre</span>
           <input
             type="checkbox"
             role="switch"
             aria-label="Activer le thème sombre"
             checked={theme === "dark"}
             onChange={toggleTheme}
           />
         </label>
       </li>


    </ul>
  </nav>
  
      <div className="sidebar-footer">
        <div className="sidebar-install"><InstallButton /></div>
        <button className="deco" type="button" onClick={deconnexion}>
          <i className="fas fa-sign-out-alt" aria-hidden="true"></i>
          <span>Déconnexion</span>
        </button>
      </div>

    </aside>

    {showMenu && (
      <button
        className="sidebar-backdrop"
        type="button"
        aria-label="Fermer le menu"
        onClick={() => setShowMenu(false)}
      />
    )}



<div className="main-content">

  {/* <div className="message">
    {message}
  </div> */}


 


 {showBesoins && (
  <header className="needs-page-heading">
    <div>
      <p className="page-eyebrow">Gestion des demandes</p>
      <h1>Besoins</h1>
      <p className="page-description">Suivez les demandes et leur circuit de validation</p>
    </div>
    <div className="needs-page-actions">
      <button className="button-secondary" type="button" onClick={() => {
        if (confirm("Voulez-vous vraiment exporter les données actuelles ?")) exports_CSV("besoins")
      }}>
        <i className="fas fa-download" aria-hidden="true"></i><span>Exporter CSV</span>
      </button>
      <button className="button-primary" type="button" onClick={OnCreate}>
        <i className="fas fa-plus" aria-hidden="true"></i><span>Nouveau besoin</span>
      </button>
    </div>
  </header>
 )}

 {showDecaissements && (
  <header className="needs-page-heading">
    <div>
      <p className="page-eyebrow">Gestion de trésorerie</p>
      <h1>Décaissements</h1>
      <p className="page-description">Suivez les paiements et leur circuit de validation</p>
    </div>
    <div className="needs-page-actions">
      <button className="button-secondary" type="button" onClick={() => {
        if (confirm("Voulez-vous vraiment exporter les données actuelles ?")) exports_CSV("decaissements")
      }}>
        <i className="fas fa-download" aria-hidden="true"></i><span>Exporter CSV</span>
      </button>
      <button className="button-primary" type="button" onClick={OnCreate}>
        <i className="fas fa-plus" aria-hidden="true"></i><span>Nouveau décaissement</span>
      </button>
    </div>
  </header>
 )}

 {showUser && (
  <header className="needs-page-heading">
    <div>
      <p className="page-eyebrow">Administration</p>
      <h1>Utilisateurs</h1>
      <p className="page-description">Gérez les comptes et leurs niveaux d’accès</p>
    </div>
    <div className="needs-page-actions">
      <button className="button-primary" type="button" onClick={OnCreate}>
        <i className="fas fa-plus" aria-hidden="true"></i><span>Nouvel utilisateur</span>
      </button>
    </div>
  </header>
 )}

 {!isRestricted && !showUser && (
  

    <div className={`header-card ${showBesoins || showDecaissements ? "needs-summary" : ""}`}>

      <div className="sub-text">
        {showBesoins ? "TOTAL DES BESOINS :" : "TOTAL DES DÉCAISSEMENTS :"}{" "}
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





 
{showBesoins && (
  <>
    <section className="needs-list-panel" aria-label="Liste des besoins">
      <div className="needs-toolbar">
        <div className="needs-tabs" role="tablist" aria-label="Filtrer les besoins par statut">
          {needsStatusTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={needsStatusFilter === tab.id}
              className={needsStatusFilter === tab.id ? "is-active" : ""}
              onClick={() => setNeedsStatusFilter(tab.id)}
            >
              <span>{tab.label}</span><small>{tab.data.length}</small>
            </button>
          ))}
        </div>
        <label className="needs-search">
          <i className="fas fa-search" aria-hidden="true"></i>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un nom, un service, un motif"
            aria-label="Rechercher un besoin"
          />
        </label>
      </div>

      <div className="table-responsive needs-table-wrap">
        <table className="needs-table">
          <thead>
            <tr>
              <th>N°</th><th>Date</th><th>Service</th><th>Demandeur</th>
              <th>Motif</th><th>Devis</th><th>Statut</th>
              {!isRestricted && <th>Valider</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {elementPagin.length === 0 ? (
              <tr><td className="needs-empty" colSpan={isRestricted ? 8 : 9}>Aucun besoin ne correspond à ces critères.</td></tr>
            ) : elementPagin.map((bes) => {
              const workflowStage = getNeedWorkflowStage(bes)
              const approvalCount = Number(bes.validate_cs === true) + Number(bes.validate_dg === true)
              const statusLabel = {
                waiting: "En attente",
                progress: `En cours · ${approvalCount}/2 approbations`,
                approved: "Validé · 2/2 approbations",
                invalid: "État incohérent, à corriger"
              }[workflowStage]
              const statusIndicators = [
                { label: "Chef de service", color: "service", approved: bes.validate_cs === true },
                { label: "Direction générale", color: "director", approved: bes.validate_dg === true }
              ]

              return (
                <tr key={bes.id}>
                  <td data-label="N°"><strong>#{String(bes.id).padStart(3, "0")}</strong></td>
                  <td data-label="Date">{bes.dateBesoin?.split("T")[0]}</td>
                  <td data-label="Service">{bes.service_demandeur}</td>
                  <td data-label="Demandeur"><strong>{bes.nom_demandeur}</strong></td>
                  <td data-label="Motif">{bes.motif}</td>
                  <td data-label="Devis">
                    <button className="quote-button" type="button" onClick={() => {
                      setSelectedDevis(bes.Devis || [])
                      setshowDevis(true)
                    }}>Voir</button>
                  </td>
                  <td data-label="Statut">
                    {workflowStage === "invalid" ? (
                      <span className="needs-status-warning" role="img" aria-label={statusLabel} title={statusLabel}>
                        <i className="fas fa-triangle-exclamation" aria-hidden="true"></i>
                      </span>
                    ) : (
                      <div className="needs-status-indicators" role="img" aria-label={`Statut : ${statusLabel}`}>
                        {statusIndicators.map((indicator) => (
                          <span
                            key={indicator.label}
                            className={`status-indicator ${indicator.color} ${indicator.approved ? "is-current" : ""}`}
                            title={indicator.label}
                          >
                            {indicator.approved && <i className="fas fa-check" aria-hidden="true"></i>}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  {!isRestricted && (
                    <td data-label="Valider">
                      <button className="needs-validate" type="button" disabled={workflowStage === "invalid"} title={workflowStage === "invalid" ? "Corrigez l’état du circuit avant de valider" : "Valider à l’étape actuelle"} onClick={() => OnValidate(bes.id)}>
                        <i className="fas fa-check" aria-hidden="true"></i><span>Valider</span>
                      </button>
                    </td>
                  )}
                  <td data-label="Actions">
                    <div className="needs-actions">
                      <button className="icon-action" type="button" title="Modifier" aria-label="Modifier le besoin" onClick={() => OnUpdate(bes)}>
                        <i className="fas fa-edit" aria-hidden="true"></i>
                      </button>
                      <button className="icon-action" type="button" title="Imprimer" aria-label="Imprimer le besoin" onClick={() => OnPrint(bes)}>
                        <i className="fas fa-print" aria-hidden="true"></i>
                      </button>
                      <button className="icon-action is-danger" type="button" title="Supprimer" aria-label="Supprimer le besoin" onClick={() => OnDelete(bes.id)}>
                        <i className="fas fa-trash" aria-hidden="true"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="needs-table-footer">
        <span>{visibleData.length} besoin{visibleData.length > 1 ? "s" : ""} au total</span>
        <div className="needs-pagination">
          <button type="button" className="arrow-btn" aria-label="Page précédente" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>
            <i className="fas fa-chevron-left" aria-hidden="true"></i>
          </button>
          <span>Page {Math.min(page, totalPages)} sur {totalPages}</span>
          <button type="button" className="arrow-btn" aria-label="Page suivante" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)}>
            <i className="fas fa-chevron-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </section>

    <section className="needs-circuit" aria-label="Circuit de validation des besoins">
      <h2>Approbations indépendantes</h2>
      <div className="needs-circuit-steps">
        <div className="is-service"><span></span><strong>Chef de service</strong></div>
        <div className="is-director"><span></span><strong>Direction générale</strong></div>
      </div>
    </section>
  </>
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
    <>
      <section className="needs-list-panel" aria-label="Liste des décaissements">
        <div className="needs-toolbar">
          <div className="needs-tabs" role="tablist" aria-label="Filtrer les décaissements par statut">
            {decStatusTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={decStatusFilter === tab.id}
                className={decStatusFilter === tab.id ? "is-active" : ""}
                onClick={() => setDecStatusFilter(tab.id)}
              >
                <span>{tab.label}</span><small>{tab.data.length}</small>
              </button>
            ))}
          </div>
          <label className="needs-search">
            <i className="fas fa-search" aria-hidden="true"></i>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un bénéficiaire, motif..."
              aria-label="Rechercher un décaissement"
            />
          </label>
        </div>

        <div className="table-responsive needs-table-wrap">
          <table className="needs-table dec-table">
            <thead>
              <tr>
                <th>N°</th><th>Date</th><th>Bénéficiaire</th><th>Fonction</th>
                <th>Montant</th><th>Paiement</th><th>Motif</th><th>Statut</th>
                {!isRestricted && <th>Valider</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {elementPagin.length === 0 ? (
                <tr><td className="needs-empty" colSpan={isRestricted ? 9 : 10}>Aucun décaissement ne correspond à ces critères.</td></tr>
              ) : elementPagin.map((dec) => {
                const activeStage = getDecaissementWorkflowStage(dec)
                const approvalCount = [dec.validate_cais, dec.validate_compt, dec.validate_dg].filter((approved) => approved === true).length
                const statusLabel = {
                  waiting: "En attente",
                  progress: `En cours · ${approvalCount}/3 approbations`,
                  approved: "Validé · 3/3 approbations",
                  invalid: "État incohérent, à corriger"
                }[activeStage]
                const statusStages = [
                  { id: "cashier", label: "Caissière", approved: dec.validate_cais === true },
                  { id: "accountant", label: "Comptable", approved: dec.validate_compt === true },
                  { id: "director", label: "Direction générale", approved: dec.validate_dg === true }
                ]

                return (
                  <tr key={dec.id}>
                    <td data-label="N°"><strong>#{String(dec.id).padStart(3, "0")}</strong></td>
                    <td data-label="Date">{dec.date?.split("T")[0]}</td>
                    <td data-label="Bénéficiaire"><strong>{dec.beneficiaire}</strong></td>
                    <td data-label="Fonction">{dec.fonction}</td>
                    <td data-label="Montant" className="dec-amount">{Number(dec.montant || 0).toLocaleString("fr-FR")} F CFA</td>
                    <td data-label="Paiement">{dec.Type_Paiement}</td>
                    <td data-label="Motif">{dec.motif}</td>
                    <td data-label="Statut">
                      {activeStage === "invalid" ? (
                        <span className="needs-status-warning" role="img" aria-label={statusLabel} title={statusLabel}>
                          <i className="fas fa-triangle-exclamation" aria-hidden="true"></i>
                        </span>
                      ) : (
                        <div className="needs-status-indicators" role="img" aria-label={`Statut : ${statusLabel}`}>
                          {statusStages.map((stage) => (
                            <span
                              key={stage.id}
                              className={`status-indicator ${stage.id} ${stage.approved ? "is-current" : ""}`}
                              title={stage.label}
                            >
                              {stage.approved && <i className="fas fa-check" aria-hidden="true"></i>}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    {!isRestricted && (
                      <td data-label="Valider">
                        <button className="needs-validate" type="button" disabled={activeStage === "invalid"} title={activeStage === "invalid" ? "Corrigez l’état du circuit avant de valider" : "Valider à l’étape actuelle"} onClick={() => OnValidate(dec.id)}>
                          <i className="fas fa-check" aria-hidden="true"></i><span>Valider</span>
                        </button>
                      </td>
                    )}
                    <td data-label="Actions">
                      <div className="needs-actions">
                        <button className="icon-action" type="button" title="Modifier" aria-label="Modifier le décaissement" onClick={() => OnUpdate(dec)}>
                          <i className="fas fa-edit" aria-hidden="true"></i>
                        </button>
                        <button className="icon-action" type="button" title="Imprimer" aria-label="Imprimer le décaissement" onClick={() => OnPrint(dec)}>
                          <i className="fas fa-print" aria-hidden="true"></i>
                        </button>
                        <button className="icon-action is-danger" type="button" title="Supprimer" aria-label="Supprimer le décaissement" onClick={() => OnDelete(dec.id)}>
                          <i className="fas fa-trash" aria-hidden="true"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="needs-table-footer">
          <span>{visibleData.length} décaissement{visibleData.length > 1 ? "s" : ""} au total</span>
          <div className="needs-pagination">
            <button type="button" className="arrow-btn" aria-label="Page précédente" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>
              <i className="fas fa-chevron-left" aria-hidden="true"></i>
            </button>
            <span>Page {Math.min(page, totalPages)} sur {totalPages}</span>
            <button type="button" className="arrow-btn" aria-label="Page suivante" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)}>
              <i className="fas fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </section>

      <section className="needs-circuit" aria-label="Circuit de validation des décaissements">
        <h2>Approbations indépendantes</h2>
        <div className="dec-circuit-steps">
          <div className="is-cashier"><span></span><strong>Caissière</strong></div>
          <div className="is-accountant"><span></span><strong>Comptable</strong></div>
          <div className="is-director"><span></span><strong>Direction générale</strong></div>
        </div>
      </section>
    </>

    )}



{ showUser &&(
 <section className="needs-list-panel users-list-panel" aria-label="Liste des utilisateurs">
  <div className="needs-toolbar users-toolbar">
    <label className="needs-search">
      <i className="fas fa-search" aria-hidden="true"></i>
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Rechercher un nom ou un rôle"
        aria-label="Rechercher un utilisateur"
      />
    </label>
    <label className="users-role-filter">
      <span>Fonction</span>
      <select value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)} aria-label="Filtrer par fonction">
        <option value="all">Toutes les fonctions</option>
        {userRoles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
      </select>
    </label>
  </div>

  <div className="table-responsive needs-table-wrap">
    <table className="needs-table users-table">
      <thead>
        <tr><th>Compte</th><th>Fonction</th><th>Identifiant</th><th>Actions</th></tr>
      </thead>
      <tbody>
        {elementPagin.length === 0 ? (
          <tr><td className="needs-empty" colSpan="4">Aucun utilisateur ne correspond à ces critères.</td></tr>
        ) : elementPagin.map((user) => {
          const initials = (user.username || "?").trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
          const roleLabel = userRoles.find((role) => role.value === user.fonction)?.label || user.fonction

          return (
            <tr key={user.id}>
              <td data-label="Compte">
                <div className="users-account">
                  <span className="users-avatar" aria-hidden="true">{initials}</span>
                  <span><strong>{user.username}</strong><small>Compte utilisateur</small></span>
                </div>
              </td>
              <td data-label="Fonction"><span className="users-role-badge">{roleLabel}</span></td>
              <td data-label="Identifiant">#{String(user.id).padStart(3, "0")}</td>
              <td data-label="Actions">
                <div className="needs-actions">
                  <button className="icon-action" type="button" title="Modifier" aria-label={`Modifier ${user.username}`} onClick={() => OnUpdate(user)}>
                    <i className="fas fa-edit" aria-hidden="true"></i>
                  </button>
                  <button className="icon-action is-danger" type="button" title="Supprimer" aria-label={`Supprimer ${user.username}`} onClick={() => OnDelete(user.id)}>
                    <i className="fas fa-trash" aria-hidden="true"></i>
                  </button>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  </div>

  <div className="needs-table-footer">
    <span>{visibleData.length} utilisateur{visibleData.length > 1 ? "s" : ""}</span>
    <div className="needs-pagination">
      <button type="button" className="arrow-btn" aria-label="Page précédente" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>
        <i className="fas fa-chevron-left" aria-hidden="true"></i>
      </button>
      <span>Page {Math.min(page, totalPages)} sur {totalPages}</span>
      <button type="button" className="arrow-btn" aria-label="Page suivante" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)}>
        <i className="fas fa-chevron-right" aria-hidden="true"></i>
      </button>
    </div>
  </div>
 </section>)}


 </div> 

       
</>
)
    
}

export default Acceuil
