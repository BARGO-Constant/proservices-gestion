const test = require("node:test")
const assert = require("node:assert/strict")
const { checkFonction } = require("../src/midleware/auth.js")
const {
    createUserAccount,
    getNeedsValidationUpdate,
    getDecaissementValidationUpdate
} = require("../src/api/securityRules.js")

function runRoleGuard(role) {
    let nextCalled = false
    let statusCode
    let responseBody
    const response = {
        status(code) {
            statusCode = code
            return this
        },
        json(body) {
            responseBody = body
            return this
        }
    }

    checkFonction(["Directeur_General"])(
        { user: { fonction: role } },
        response,
        () => { nextCalled = true }
    )

    return { nextCalled, statusCode, responseBody }
}

test("seul le Directeur général passe le garde de gestion des comptes", () => {
    assert.equal(runRoleGuard("Directeur_General").nextCalled, true)
    assert.deepEqual(runRoleGuard("Technicien"), {
        nextCalled: false,
        statusCode: 403,
        responseBody: { message: "Accès refusé" }
    })
})

test("la création normalise le nom, hache le mot de passe et renvoie un compte sûr", async () => {
    let storedUser
    const hash = {
        async hash(password, rounds) {
            assert.equal(password, "secret")
            assert.equal(rounds, 10)
            return "hashed-secret"
        }
    }
    const users = {
        async create(user) {
            storedUser = user
            return { id: 8, ...user }
        }
    }

    const result = await createUserAccount({
        users,
        hash,
        input: { username: "  Nadia  ", password: "secret", fonction: "Technicien" }
    })

    assert.deepEqual(storedUser, {
        username: "Nadia",
        password: "hashed-secret",
        fonction: "Technicien"
    })
    assert.deepEqual(result, { id: 8, username: "Nadia", fonction: "Technicien" })
    assert.equal(Object.hasOwn(result, "password"), false)
})

test("la création refuse les champs manquants et les fonctions inconnues", async () => {
    const dependencies = {
        users: { create: async () => assert.fail("la base ne doit pas être appelée") },
        hash: { hash: async () => assert.fail("le mot de passe ne doit pas être haché") }
    }

    await assert.rejects(
        createUserAccount({ ...dependencies, input: { username: "Nadia", password: "secret" } }),
        { statusCode: 400 }
    )
    await assert.rejects(
        createUserAccount({ ...dependencies, input: { username: "Nadia", password: "secret", fonction: "Inconnue" } }),
        { statusCode: 400 }
    )
})

test("les validations d’un besoin sont indépendantes et peuvent être faites dans n’importe quel ordre", () => {
    const waiting = { validate_attente: true, validate_cs: false, validate_dg: false }
    const afterDirector = { ...waiting, ...getNeedsValidationUpdate(waiting, "Directeur_General") }
    assert.deepEqual(afterDirector, { validate_attente: false, validate_cs: false, validate_dg: true })
    assert.deepEqual(getNeedsValidationUpdate(afterDirector, "Chef_de_Service"), { validate_cs: true, validate_attente: false })

    const afterService = { ...waiting, ...getNeedsValidationUpdate(waiting, "Chef_de_Service") }
    assert.deepEqual(getNeedsValidationUpdate(afterService, "Directeur_General"), { validate_dg: true, validate_attente: false })
    assert.throws(() => getNeedsValidationUpdate(afterDirector, "Directeur_General"), { statusCode: 409 })
    assert.throws(() => getNeedsValidationUpdate(waiting, "Technicien"), { statusCode: 403 })
})

test("les validations d’un décaissement sont indépendantes et peuvent être faites dans n’importe quel ordre", () => {
    const waiting = { validate_attente: true, validate_cais: false, validate_compt: false, validate_dg: false }
    const afterAccountant = { ...waiting, ...getDecaissementValidationUpdate(waiting, "COMPTABLE") }
    assert.deepEqual(afterAccountant, { validate_attente: false, validate_cais: false, validate_compt: true, validate_dg: false })
    assert.deepEqual(getDecaissementValidationUpdate(afterAccountant, "CAISSIERE"), { validate_cais: true, validate_attente: false })

    const afterDirector = { ...waiting, ...getDecaissementValidationUpdate(waiting, "Directeur_General") }
    assert.deepEqual(getDecaissementValidationUpdate(afterDirector, "CAISSIERE"), { validate_cais: true, validate_attente: false })

    const afterCashier = { ...waiting, ...getDecaissementValidationUpdate(waiting, "CAISSIERE") }
    assert.deepEqual(getDecaissementValidationUpdate(afterCashier, "COMPTABLE"), { validate_compt: true, validate_attente: false })
    assert.throws(() => getDecaissementValidationUpdate(afterDirector, "Directeur_General"), { statusCode: 409 })
    assert.throws(() => getDecaissementValidationUpdate(waiting, "Technicien"), { statusCode: 403 })
})

test("une validation répétée et un rôle non prévu sont refusés", () => {
    assert.throws(() => getNeedsValidationUpdate({ validate_cs: true }, "Chef_de_Service"), { statusCode: 409 })
    assert.throws(() => getDecaissementValidationUpdate({ validate_dg: true }, "Directeur_General"), { statusCode: 409 })
    assert.throws(() => getDecaissementValidationUpdate({}, "STAGIAIRE"), { statusCode: 403 })
})

test("l’interface classe les validations indépendantes sans exiger d’ordre", async () => {
    const { getNeedWorkflowStage, getDecaissementWorkflowStage } = await import("../vite-project/src/api/workflowStages.js")

    assert.equal(getNeedWorkflowStage({ validate_attente: true, validate_cs: false, validate_dg: false }), "waiting")
    assert.equal(getNeedWorkflowStage({ validate_attente: false, validate_cs: false, validate_dg: true }), "progress")
    assert.equal(getNeedWorkflowStage({ validate_attente: false, validate_cs: true, validate_dg: true }), "approved")

    assert.equal(getDecaissementWorkflowStage({ validate_attente: false, validate_cais: false, validate_compt: true, validate_dg: false }), "progress")
    assert.equal(getDecaissementWorkflowStage({ validate_attente: false, validate_cais: false, validate_compt: false, validate_dg: true }), "progress")
    assert.equal(getDecaissementWorkflowStage({ validate_attente: false, validate_cais: true, validate_compt: true, validate_dg: true }), "approved")
    assert.equal(getDecaissementWorkflowStage({ validate_attente: true, validate_cais: true, validate_compt: false, validate_dg: false }), "invalid")
})
