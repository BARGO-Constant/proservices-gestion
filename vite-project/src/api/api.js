// API helper functions for the front-end
const getData = async (endpoint, setState) => {
    try {
        const response = await fetch(`http://192.168.100.247:5000/${endpoint}/get`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        })

        if (!response.ok) {
            const text = await response.text()
            console.error("Erreur:", text)
            return
        }

        const data = await response.json()
        setState(data)
    }
     catch (error) {
        console.error("erreur réseau " + error)
    }
}

const createData = async ({ endpoint, formData, setState, closeModal, setMessage }) => {
    try {
        const response = await fetch(`http://192.168.100.247:5000/${endpoint}/create`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify(formData)
        })

        const text = await response.text()
        let data
        try { data = text ? JSON.parse(text) : {} } catch (e) { data = { message: text } }

        if (!response.ok) {
            setMessage((data && data.message) || "Erreur inconnue")
            console.error("Erreur:", data)
            return
        }

        setMessage(data.message || "Enregistrement réussi")
        closeModal && closeModal()
        await getData(endpoint, setState)
    } catch (error) {
        console.error("erreur réseau " + error)
    }
}

const updateData = async ({ endpoint, id, formData, setState, closeModal, setMessage }) => {
    try {
        const response = await fetch(`http://192.168.100.247:5000/${endpoint}/update/${id}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify(formData)
        })

        const text = await response.text()
        let data
        try { data = text ? JSON.parse(text) : {} } catch (e) { data = { message: text } }

        if (!response.ok) {
            setMessage((data && data.message) || "Erreur inconnue")
            console.error("Erreur:", data)
            return
        }

        setMessage(data.message || "Mise à jour réussie")
        closeModal && closeModal()
        await getData(endpoint, setState)
    } catch (error) {
        console.error("erreur réseau " + error)
    }
}

const deleteData = async (endpoint, id, setState, setMessage) => {
    let conf = confirm("Voulez vous vraiment supprimer?")
    if (!conf) return

    try {
        const response = await fetch(`http://192.168.100.247:5000/${endpoint}/delete/${id}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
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
    } catch (error) {
        console.error("erreur réseau " + error)
    }
}

const deconnexion = async () => {
    try {
        await fetch("http://192.168.100.247:5000/deconnexion", { method: "POST" })
    } catch (error) {
        console.log(error)
    } finally {
        localStorage.removeItem("token")
        sessionStorage.removeItem("token")
        window.location.href = "/connexion"
    }
}

const ValidateData = async (endpoint, id, setState, setMessage) => {
    let conf = confirm("Voulez vous vraiment valider?")
    if (!conf) return

    try {
        const response = await fetch(`http://192.168.100.247:5000/${endpoint}/validate/${id}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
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
    } catch (error) {
        console.error("erreur réseau " + error)
    }
}

const Restrictions = async (setRestricted, setCreateUser, navigate) => {
    try {
        const response = await fetch(`http://192.168.100.247:5000/restrictions`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        })

        if (!response.ok) {
            const text = await response.json()
            console.error("Erreur:", text)
            navigate("/connexion")
            return
        }

        const data = await response.json()
        const isRestricted = data.isRestricted
        const showCreateUser = data.showCreateUser
        setRestricted(isRestricted)
        setCreateUser(showCreateUser)
    } catch (error) {
        console.log(error)
    }
}

export { getData, updateData, createData, deleteData, deconnexion, ValidateData, Restrictions }
