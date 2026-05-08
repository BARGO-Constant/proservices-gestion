module.exports = (sequelize, DATATYPES) => {
    return sequelize.define("Devis", {
        id: {
            type: DATATYPES.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        
        designation:{
             type: DATATYPES.STRING,
            allowNull: false
        },

        quantite:{
                type: DATATYPES.INTEGER,
                allowNull: false
        },
        
        montant:{
            type: DATATYPES.FLOAT,
            allowNull: false
        },
        

},


     {
            timestamps: true
        }

)
}