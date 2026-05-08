module.exports=(sequelize,DATATYPES)=>{

    return sequelize.define("Decaissements",{

        id:{
            type:DATATYPES.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },

       date:{
        type:DATATYPES.DATE,
            allowNull:false
       },

        beneficiaire:{
            type:DATATYPES.STRING,
            allowNull:false
        },

        fonction:{
            type:DATATYPES.STRING,
            allowNull:false
        }
        ,

        cnib_num:{
            type:DATATYPES.STRING,
            allowNull:false
        },

        date_delivrance:{
            type:DATATYPES.DATE,
            allowNull:false

        },

        date_expiration:{
            type:DATATYPES.DATE,
            allowNull:false
        },

        montant:{
            type:DATATYPES.INTEGER,
            allowNull:false
        },

        motif:{
            type:DATATYPES.STRING,
            allowNull:false
        },

        Type_Paiement:{
            type:DATATYPES.STRING,
            allowNull:false
        },

      validate_attente:{
        type: DATATYPES.BOOLEAN,
        defaultValue: true
      },

      validate_cais:{
        type: DATATYPES.BOOLEAN,
        defaultValue: false
      },

      validate_compt:{
        type: DATATYPES.BOOLEAN,
        defaultValue: false
      },

      validate_dg:{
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