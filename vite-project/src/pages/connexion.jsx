import Forms from "./Forms";
import { server_api } from "../api/config.js"


function Connexion() {

  

  return (
    <Forms
      buttonText="Se connecter"
      showRemember={true}
      url={`${server_api}/connexion`}
      showFonction={false}
    />
  );
}

export default Connexion;
