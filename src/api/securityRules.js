const USER_FUNCTIONS = new Set([
    "Directeur_General",
    "Chef_de_Service",
    "Technicien",
    "CAISSIERE",
    "COMPTABLE",
    "STAGIAIRE"
])

const ruleError = (statusCode, message) => Object.assign(new Error(message), { statusCode })

function validateNewUser(input = {}) {
    const username = typeof input.username === "string" ? input.username.trim() : ""
    const password = typeof input.password === "string" ? input.password : ""
    const fonction = typeof input.fonction === "string" ? input.fonction : ""

    if (!username || !password || !fonction) {
        throw ruleError(400, "Nom, mot de passe et fonction sont obligatoires")
    }

    if (!USER_FUNCTIONS.has(fonction)) {
        throw ruleError(400, "Fonction invalide")
    }

    return { username, password, fonction }
}

async function createUserAccount({ users, hash, input }) {
    const { username, password, fonction } = validateNewUser(input)
    const passwordHash = await hash.hash(password, 10)
    const user = await users.create({ username, password: passwordHash, fonction })

    return { id: user.id, username: user.username, fonction: user.fonction }
}

function getNeedsValidationUpdate(item, role) {
    const roleFields = {
        Chef_de_Service: "validate_cs",
        Directeur_General: "validate_dg"
    }
    const field = roleFields[role]

    if (!field) {
        throw ruleError(403, "Action non autorisée")
    }

    if (item[field] === true) {
        throw ruleError(409, "Cette validation a déjà été enregistrée")
    }

    return { [field]: true, validate_attente: false }
}

function getDecaissementValidationUpdate(item, role) {
    const roleFields = {
        CAISSIERE: "validate_cais",
        COMPTABLE: "validate_compt",
        Directeur_General: "validate_dg"
    }
    const field = roleFields[role]

    if (!field) {
        throw ruleError(403, "Action non autorisée")
    }

    if (item[field] === true) {
        throw ruleError(409, "Cette validation a déjà été enregistrée")
    }

    return { [field]: true, validate_attente: false }
}

module.exports = {
    createUserAccount,
    getNeedsValidationUpdate,
    getDecaissementValidationUpdate,
    validateNewUser
}
