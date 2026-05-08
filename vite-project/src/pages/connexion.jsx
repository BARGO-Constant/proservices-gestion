import Forms from "./Forms";


function Connexion() {

  

  return (
    <Forms
      buttonText="Se connecter"
      showRemember={true}
      url="http://192.168.100.247:5000/connexion"
      showFonction={false}
    />
  );
}

export default Connexion;
