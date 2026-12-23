
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
import Forms from './Forms'
import { server_api } from "../api/config.js"



function Utilisateur() {

    
    return (
        <Forms
            buttonText="Créer un utilisateur"
            showRemember={false}
            url={`${server_api}/users/create`}
            showFonction={true}
        />
    );
}

export default Utilisateur;
