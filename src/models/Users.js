

module.exports=(sequelize,DataTypes)=>{
return sequelize.define("Users",{

    id:{
      type:DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement:true
    },


    username:{
        type:DataTypes.STRING,
        allowNull:false
    },

    password:{
        type:DataTypes.STRING,
        allowNull:false,
    },

    fonction: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "TECHNICIEN"
    }
    
},


     {
            timestamps: true
        }

)

}