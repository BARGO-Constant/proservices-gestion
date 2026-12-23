export const getNeedWorkflowStage = (need) => {
    const hasServiceApproval = need.validate_cs === true
    const hasDirectorApproval = need.validate_dg === true

    if (hasServiceApproval || hasDirectorApproval) {
        if (need.validate_attente !== false) return "invalid"
        return hasServiceApproval && hasDirectorApproval ? "approved" : "progress"
    }

    if (need.validate_attente === true) return "waiting"
    return "invalid"
}

export const getDecaissementWorkflowStage = (decaissement) => {
    const approvals = [decaissement.validate_cais, decaissement.validate_compt, decaissement.validate_dg]
    const approvalCount = approvals.filter((approved) => approved === true).length

    if (approvalCount > 0) {
        if (decaissement.validate_attente !== false) return "invalid"
        return approvalCount === approvals.length ? "approved" : "progress"
    }

    if (decaissement.validate_attente === true) return "waiting"
    return "invalid"
}