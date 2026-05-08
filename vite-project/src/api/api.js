  
   const  ObtenirMessages= async(message)=>{
    return message
    }



  const getData= async(endpoint,setState)=>{
    
    
        try{
    
            const response=await fetch(`http://192.168.100.247:5000/${endpoint}/get`,{
                method:"GET",
                headers:{
                           "Content-Type":"application/json",
                           "Authorization":`Bearer ${localStorage.getItem("token")}`
                          },
                
    
        })


          // if (response.status === 401 || response.status === 403 || response.status===400) {
              
          //      navigate("/connexion")
               
          //     }


    
           if (!response.ok) {

                  const text = await response.text()
                  console.error("Erreur:", text)
                  return
                }

            const data = await response.json()
           

            //console.log("data ",data)
            setState(data)

        
            
      
          }
          catch(error){
            console.error("erreur réseau "+ error)
          }
    
        }



// creation de la fiche de decaissement
    const createData= async ({endpoint,formData,setState,closeModal,setMessage})=>{
        

        try{

        const response=await fetch(`http://192.168.100.247:5000/${endpoint}/create`,{
            method:"POST",
            headers:{
                       "Content-Type":"application/json",
                        "Authorization":`Bearer ${localStorage.getItem("token")}`

                      },
            body: JSON.stringify(formData)

    })

         
         

      if (!response.ok) {
        const errorText = await response.json() // UNE seule lecture
        setMessage(errorText.message || "Erreur inconnue")
        console.error("Erreur:", errorText)
        return
            }


        const data=await response.json()
        console.log(data)
        setMessage(data.message)

        closeModal()
        await getData(endpoint,setState)

        
    
        }

        catch(error){
          console.error("erreur réseau "+ error)
        }
      }


      

    const updateData= async ({endpoint, id, formData, setState,closeModal,setMessage })=>{
      

      try{

        const response=await fetch(`http://192.168.100.247:5000/${endpoint}/update/${id}`,{
            method:"POST",
            headers:{
                       "Content-Type":"application/json",
                        "Authorization":`Bearer ${localStorage.getItem("token")}`
              },
             body: JSON.stringify(formData)

                    })

                         
         

          if (!response.ok) {
            const text = await response.json()
            setMessage(text.message || "Erreur inconnue")
            console.error("Erreur:", text)
            return
          }

          const data = await response.json()
          setMessage(data.message)

          console.log(data)
          closeModal()
          await getData(endpoint, setState)
          
          
          }


          catch(error){
            console.error("erreur réseau "+ error)
          }


    }



 

    const deleteData= async (endpoint,id,setState,setMessage)=>{
      let conf=confirm("Voulez vous vraiment supprimer?")
      if(!conf) return


      try{
        const response=await fetch(`http://192.168.100.247:5000/${endpoint}/delete/${id}`,{
            method:"POST",
            headers:{
                       "Content-Type":"application/json",
                     "Authorization":`Bearer ${localStorage.getItem("token")}`
            }

                    })



                if (!response.ok) {
              const text = await response.json()
              setMessage(text.message || "Erreur inconnue")
              console.error("Erreur:", text)
              return
            }
           
          const data = await response.json()
          setMessage(data.message)

            await getData(endpoint, setState)
          
          }


          catch(error){
            console.error("erreur réseau "+ error)
          }
    }



    const deconnexion=()=>{
   
        fetch("http://192.168.100.247:5000/deconnexion", {
      method: "POST"
    }).then(() => {
      localStorage.removeItem("token")
      window.location.href = "/connexion"
    })
    }

   
    
    //valider
    const ValidateData= async (endpoint,id,setState,setMessage)=>{

       let conf=confirm("Voulez vous vraiment valider?")
      if(!conf) return

      try{
        const response=await fetch(`http://192.168.100.247:5000/${endpoint}/validate/${id}`,{
            method:"POST",
            headers:{
                       "Content-Type":"application/json",
                     "Authorization":`Bearer ${localStorage.getItem("token")}`
            }

                    })



                if (!response.ok) {
              const text = await response.json()
              setMessage(text.message || "Erreur inconnue")
              console.error("Erreur:", text)
              return
            }

          const data = await response.json()
          setMessage(data.message)
            await getData(endpoint, setState)
          
          }


          catch(error){
            console.error("erreur réseau "+ error)
          }
    }




    const Restrictions= async(setRestricted,setCreateUser,navigate)=>{
      

      
      try{
        const response=await fetch(`http://192.168.100.247:5000/restrictions`,{
            method:"GET",
            headers:{
                       "Content-Type":"application/json",
                     "Authorization":`Bearer ${localStorage.getItem("token")}`
            }

                    })


              if (!response.ok) {
                  const text = await response.json()
                  console.error("Erreur:", text)
                  navigate("/connexion")
                  return
            }


              const data=await response.json()
              const isRestricted=data.isRestricted
              const showCreateUser=data.showCreateUser
              setRestricted(isRestricted)
              setCreateUser(showCreateUser)
             
             



                  }

      catch(error){
        console.log(error)
      }

    }


  



    export {getData,updateData,createData,deleteData,deconnexion,ValidateData,Restrictions}