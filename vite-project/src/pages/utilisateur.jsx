
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
import Forms from './Forms'



function Utilisateur() {

    
    return (
        <Forms
            buttonText="Créer un utilisateur"
            showRemember={false}
            url="http://192.168.100.247:5000/users/create"
            showFonction={true}
        />
    );
}

export default Utilisateur;
