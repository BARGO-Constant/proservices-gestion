module.exports=(sequelize,DATATYPES)=>{

    return sequelize.define("Besoins",{

        id:{
            type:DATATYPES.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },

        dateBesoin:{
            type:DATATYPES.DATE
        },

        reference_piece:{
            type:DATATYPES.STRING,
            allowNull: true
        },

        service_demandeur:{
                type:DATATYPES.STRING,
                allowNull:false
        },

        nom_demandeur:{
            type:DATATYPES.STRING,
            allowNull:false
        }
        ,

        motif:{
            type:DATATYPES.STRING,
            allowNull:false
        },

        
        validate_attente:{
            type:DATATYPES.BOOLEAN,
            defaultValue: true
        },

        validate_cs: {
            type: DATATYPES.BOOLEAN,
            defaultValue: false
            },

            validate_dg: {
            type: DATATYPES.BOOLEAN,
            defaultValue: false
            },

            user_id: {
                type: DATATYPES.INTEGER,
                allowNull: false
                }

    },
    

     {
            timestamps: true
        }

)

       
}