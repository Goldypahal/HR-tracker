import React, { createContext, useState, useContext } from 'react';

const translations = {
    en: {
        live_map: "Live Map",
        complaints: "Complaints",
        check_fare: "Check Fare",
        bus_stops: "Bus Stop List",
        book_tickets: "Book Tickets",
        language: "Language",
        emergency: "Emergency SOS",
        share_app: "Share App",
        delete_account: "Delete Account",
        logout: "Logout",
        login_admin: "Login / Admin",
        plan_journey: "Plan Journey",
        find_buses: "Find Buses",
        approaching: "Bus Approaching!",
        in_progress: "Journey In Progress",
        speed: "Speed",
        next_stop: "Next Stop",
        eta: "ETA",
        sos_msg: "SOS signal sent! Nearest police station notified."
    },
    hi: {
        live_map: "लाइव मैप",
        complaints: "शिकायतें",
        check_fare: "किराया जांचें",
        bus_stops: "बस स्टॉप सूची",
        book_tickets: "टिकट बुक करें",
        language: "भाषा",
        emergency: "आपातकालीन SOS",
        share_app: "ऐप साझा करें",
        delete_account: "खाता हटाएं",
        logout: "लॉगआउट",
        login_admin: "लॉगिन / एडमिन",
        plan_journey: "यात्रा की योजना",
        find_buses: "बसें खोजें",
        approaching: "बस आ रही है!",
        in_progress: "यात्रा जारी है",
        speed: "गति",
        next_stop: "अगला स्टॉप",
        eta: "समय",
        sos_msg: "SOS संकेत भेजा गया! निकटतम पुलिस स्टेशन को सूचित कर दिया गया है।"
    },
    es: {
        live_map: "Mapa en vivo",
        complaints: "Quejas",
        check_fare: "Consultar tarifa",
        bus_stops: "Lista de paradas",
        book_tickets: "Reservar boletos",
        language: "Idioma",
        emergency: "SOS de emergencia",
        share_app: "Compartir aplicación",
        delete_account: "Eliminar cuenta",
        logout: "Cerrar sesión",
        login_admin: "Iniciar sesión / Admin",
        plan_journey: "Planificar viaje",
        find_buses: "Buscar autobuses",
        approaching: "¡Autobús acercándose!",
        in_progress: "Viaje en curso",
        speed: "Velocidad",
        next_stop: "Próxima parada",
        eta: "Tiempo",
        sos_msg: "¡Señal SOS enviada! Estación de policía cercana notificada."
    },
    fr: {
        live_map: "Carte en direct",
        complaints: "Plaintes",
        check_fare: "Vérifier le tarif",
        bus_stops: "Liste des arrêts",
        book_tickets: "Réserver des billets",
        language: "Langue",
        emergency: "SOS d'urgence",
        share_app: "Partager l'application",
        delete_account: "Supprimer le compte",
        logout: "Déconnexion",
        login_admin: "Connexion / Admin",
        plan_journey: "Planifier le voyage",
        find_buses: "Trouver des bus",
        approaching: "Bus en approche !",
        in_progress: "Voyage en cours",
        speed: "Vitesse",
        next_stop: "Prochain arrêt",
        eta: "Temps",
        sos_msg: "Signal SOS envoyé ! Poste de police le plus proche averti."
    }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState('en');

    const t = (key) => translations[lang][key] || key;

    return (
        <LanguageContext.Provider value={{ lang, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useTranslation = () => useContext(LanguageContext);
