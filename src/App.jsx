import React, { useState, useEffect, useCallback, useMemo } from 'react';

// Importaciones de Firebase (¡Asegúrate de instalarlas en tu codespace!)
// Ejecuta: npm install firebase
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  addDoc, 
  deleteDoc, 
  collection, 
  query, 
  onSnapshot 
} from "firebase/firestore";

// --- Configuración de Firebase ---
// Estas variables DEBEN estar disponibles globalmente en tu entorno de Codespace/Canvas
// Si no lo están, reemplaza __firebase_config por tu objeto de configuración real.
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "AIzaSyCTjJCd9hYT-HEkOu8KRkXI4z7ccPasckw",
      authDomain: "apidigimon-react.firebaseapp.com",
      projectId: "apidigimon-react",
      storageBucket: "apidigimon-react.firebasestorage.app",
      messagingSenderId: "405184529595",
      appId: "1:405184529595:web:9fbbc9229c866d09ef959e"
    };

// Esta variable DEBE estar disponible globalmente.
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// URL de la API de Digimon
const API_URL = "https://digimon-api.vercel.app/api/digimon";

// --- Componentes de "Página" ---

/**
 * Componente de Tarjeta de Digimon
 * Muestra la imagen, nombre y botones de acción.
 */
function DigimonCard({ digimon, onSelect, onAddFavorite, onRemoveFavorite, isFavorite }) {
  return (
    <div className="card">
      <div 
        className="card-image" 
        style={{ backgroundImage: `url(${digimon.img})` }}
        onClick={() => onSelect(digimon.name)}
        aria-label={`Ver detalles de ${digimon.name}`}
      >
      </div>
      <div className="card-content">
        <h3 className="card-title">{digimon.name}</h3>
        <p className="card-level">{digimon.level}</p>
        <div className="card-actions">
          <button
            onClick={() => onSelect(digimon.name)}
            className="button button-cyan"
          >
            Detalles
          </button>
          {isFavorite ? (
            <button
              onClick={() => onRemoveFavorite(digimon.name)}
              className="button button-red"
            >
              Quitar Fav
            </button>
          ) : (
            <button
              onClick={() => onAddFavorite(digimon)}
              className="button button-gray"
            >
              Agregar Fav
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Componente de Navegación
 * Muestra los enlaces a las diferentes páginas.
 */
function Navbar({ currentPage, setCurrentPage, user, handleLogout }) {
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'search', label: 'Buscar' },
    { id: 'favorites', label: 'Favoritos' },
    { id: 'original', label: 'Equipos' },
    { id: 'info', label: 'Info' },
  ];

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <div className="nav-brand">
          <span className="nav-brand-text">DigiApp</span>
        </div>
        <div className="nav-menu">
          {user && navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`nav-button ${currentPage === item.id ? 'nav-button-active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="nav-user-section">
          {user ? (
            <div className="nav-user-info">
               <span className="nav-user-email">{user.email}</span>
               <button
                 onClick={handleLogout}
                 className="button button-red"
               >
                 Logout
               </button>
            </div>
          ) : (
            <div className="nav-auth-buttons">
              <button
                onClick={() => setCurrentPage('login')}
                className={`button-link ${currentPage === 'login' ? 'button-link-active' : ''}`}
              >
                Login
              </button>
              <button
                onClick={() => setCurrentPage('register')}
                className={`button-link ${currentPage === 'register' ? 'button-link-active' : ''}`}
              >
                Registro
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

/**
 * Página: Login
 */
function LoginPage({ setCurrentPage }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setCurrentPage('home'); // Redirige a home después del login
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="form-container">
        <div>
          <h2 className="form-title">
            Inicia sesión
          </h2>
        </div>
        <form className="form" onSubmit={handleLogin}>
          {error && <p className="form-error">{error}</p>}
          <div className="form-input-group">
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="form-input"
                placeholder="Email"
              />
            </div>
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="form-input"
                placeholder="Contraseña"
              />
            </div>
          </div>
          <div>
            <button
              type="submit"
              className="button button-cyan button-full"
            >
              Entrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Página: Registro
 */
function RegisterPage({ setCurrentPage }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setCurrentPage('home'); // Redirige a home después del registro
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="form-container">
        <div>
          <h2 className="form-title">
            Crea tu cuenta
          </h2>
        </div>
        <form className="form" onSubmit={handleRegister}>
          {error && <p className="form-error">{error}</p>}
          <div className="form-input-group">
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="form-input"
                placeholder="Email"
              />
            </div>
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="form-input"
                placeholder="Contraseña (mín. 6 caracteres)"
              />
            </div>
          </div>
          <div>
            <button
              type="submit"
              className="button button-cyan button-full"
            >
              Registrarse
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Página: Home
 * Muestra Digimons con paginación.
 */
function HomePage({ favorites, onViewDetails, onAddFavorite, onRemoveFavorite }) {
  const [digimons, setDigimons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0); // La API de Digimon usa paginación base 0

  useEffect(() => {
    const fetchDigimons = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_URL}?page=${page}`);
        if (!response.ok) {
          throw new Error('No se pudieron cargar los Digimons');
        }
        const data = await response.json();
        setDigimons(data);
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    };

    fetchDigimons();
  }, [page]); // Se vuelve a ejecutar cada vez que 'page' cambia

  const favoriteNames = useMemo(() => new Set(favorites.map(f => f.name)), [favorites]);

  return (
    <div className="container">
      <h1 className="page-title">Explorar Digimons</h1>
      
      {loading && <p className="loading-text">Cargando...</p>}
      {error && <p className="error-text">{error}</p>}
      
      {!loading && !error && (
        <>
          <div className="grid">
            {digimons.map(digimon => (
              <DigimonCard
                key={digimon.name}
                digimon={digimon}
                onSelect={onViewDetails}
                onAddFavorite={onAddFavorite}
                onRemoveFavorite={onRemoveFavorite}
                isFavorite={favoriteNames.has(digimon.name)}
              />
            ))}
          </div>
          
          <div className="pagination">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="button button-gray"
            >
              Anterior
            </button>
            <span className="pagination-text">Página {page + 1}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={digimons.length < 20} // Asumimos 20 por página
              className="button button-cyan"
            >
              Siguiente
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Página: Detalles
 * Muestra la información de un Digimon específico.
 */
function DetailsPage({ digimonName, onBack }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!digimonName) return;
    
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_URL}/name/${digimonName}`);
        if (!response.ok) {
          throw new Error('Digimon no encontrado');
        }
        const data = await response.json();
        setDetails(data[0]); // La API devuelve un array
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    };

    fetchDetails();
  }, [digimonName]);

  return (
    <div className="container">
      <button
        onClick={onBack}
        className="button button-gray"
      >
        &larr; Volver
      </button>
      
      {loading && <p className="loading-text">Cargando detalles...</p>}
      {error && <p className="error-text">{error}</p>}
      
      {details && (
        <div className="details-container">
          <img 
            src={details.img} 
            alt={details.name}
            className="details-image"
          />
          <div className="details-content">
            <h1 className="details-title">{details.name}</h1>
            <span className="details-level">{details.level}</span>
            
            {/* La API de detalles no provee más datos, así que añadimos texto estático */}
            <p className="details-description">
              Este Digimon es conocido en el Mundo Digital por su increíble poder y apariencia única.
              Los datos detallados de atributos y evoluciones no están disponibles en esta API,
              ¡pero {details.name} sigue siendo un compañero formidable!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Página: Favoritos
 * Muestra los Digimons guardados en Firebase.
 */
function FavoritesPage({ favorites, loading, error, onViewDetails, onRemoveFavorite }) {
  
  const favoriteNames = useMemo(() => new Set(favorites.map(f => f.name)), [favorites]);

  return (
    <div className="container">
      <h1 className="page-title">Mis Favoritos</h1>
      
      {loading && <p className="loading-text">Cargando favoritos...</p>}
      {error && <p className="error-text">{error}</p>}
      
      {!loading && !error && favorites.length === 0 && (
        <p className="info-text">
          No tienes ningún Digimon favorito. ¡Agrega algunos desde la página de Home!
        </p>
      )}
      
      {!loading && favorites.length > 0 && (
        <div className="grid">
          {favorites.map(digimon => (
            <DigimonCard
              key={digimon.name}
              digimon={digimon}
              onSelect={onViewDetails}
              onAddFavorite={() => {}} // No aplica aquí
              onRemoveFavorite={onRemoveFavorite}
              isFavorite={favoriteNames.has(digimon.name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Página: Buscar
 * Permite buscar en la lista completa de Digimons.
 */
function SearchPage({ allDigimons, loading, favorites, onViewDetails, onAddFavorite, onRemoveFavorite }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredDigimons = useMemo(() => {
    if (!searchTerm) {
      return []; // No mostrar nada si la búsqueda está vacía
    }
    return allDigimons.filter(d => 
      d.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allDigimons, searchTerm]);
  
  const favoriteNames = useMemo(() => new Set(favorites.map(f => f.name)), [favorites]);

  return (
    <div className="container">
      <h1 className="page-title">Buscar Digimon</h1>
      
      <div className="search-container">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Escribe el nombre de un Digimon..."
          className="search-input"
          disabled={loading}
        />
        {loading && <p className="loading-text">Cargando base de datos de Digimons...</p>}
      </div>
      
      {filteredDigimons.length > 0 && (
        <div className="grid">
          {filteredDigimons.map(digimon => (
            <DigimonCard
              key={digimon.name}
              digimon={digimon}
              onSelect={onViewDetails}
              onAddFavorite={onAddFavorite}
              onRemoveFavorite={onRemoveFavorite}
              isFavorite={favoriteNames.has(digimon.name)}
            />
          ))}
        </div>
      )}
      
      {searchTerm && filteredDigimons.length === 0 && !loading && (
         <p className="info-text">No se encontraron coincidencias.</p>
      )}
    </div>
  );
}

/**
 * Página: Información
 * Muestra datos estáticos sobre la app y el desarrollador.
 */
function InfoPage() {
  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div className="info-box">
        <h1 className="page-title" style={{ textAlign: 'left', marginTop: 0 }}>Acerca de DigiApp</h1>
        <p className="info-text" style={{ textAlign: 'left' }}>
          Esta aplicación es un explorador del Mundo Digital, construido como un demo utilizando React y Firebase.
          Permite a los usuarios explorar la lista de Digimons, guardar sus favoritos y crear equipos.
        </p>
        <p className="info-text" style={{ textAlign: 'left', marginBottom: '24px' }}>
          Toda la información de los Digimon es proporcionada por la <a href="https://digimon-api.vercel.app/" target="_blank" rel="noopener noreferrer">Digimon API</a>.
        </p>
        
        <h2 className="info-subtitle">Datos del Desarrollador</h2>
        <p className="info-text" style={{ textAlign: 'left' }}>
          Esta aplicación fue desarrollada por Carlos Eduardo Cruz.
          ¡Conéctate conmigo en <a href="https://github.com/EduardoCR91">EduardoCR91!</a>
        </p>
      </div>
    </div>
  );
}

/**
 * Página: Original (Equipos Digimon)
 * Permite crear equipos de 3 Digimon usando los favoritos y guardarlos en Firebase.
 */
function OriginalPage({ userId, favorites, loadingFavorites, errorFavorites }) {
  const [teams, setTeams] = useState([]);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [errorTeams, setErrorTeams] = useState(null);
  const [teamName, setTeamName] = useState('');
  const [selectedDigimons, setSelectedDigimons] = useState([]); // Almacena nombres

  // Obtener equipos de Firebase
  useEffect(() => {
    if (!userId) return;

    const teamsCollectionPath = `artifacts/${appId}/users/${userId}/teams`;
    const q = query(collection(db, teamsCollectionPath));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const teamsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTeams(teamsData);
      setLoadingTeams(false);
    }, (err) => {
      console.error("Error fetching teams:", err);
      setErrorTeams("No se pudieron cargar los equipos.");
      setLoadingTeams(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const handleToggleSelection = (digimonName) => {
    setSelectedDigimons(prev => {
      if (prev.includes(digimonName)) {
        return prev.filter(name => name !== digimonName);
      } else {
        if (prev.length < 3) {
          return [...prev, digimonName];
        }
        return prev; // Límite de 3
      }
    });
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName || selectedDigimons.length === 0 || !userId) {
      alert("Por favor, pon un nombre al equipo y selecciona al menos un Digimon (máx 3).");
      return;
    }

    // Obtener los objetos completos de Digimon
    const teamDigimons = favorites.filter(fav => selectedDigimons.includes(fav.name));
    
    try {
      const teamsCollectionPath = `artifacts/${appId}/users/${userId}/teams`;
      await addDoc(collection(db, teamsCollectionPath), {
        name: teamName,
        members: teamDigimons // Guardamos los objetos completos
      });
      setTeamName('');
      setSelectedDigimons([]);
    } catch (err) {
      console.error("Error creating team:", err);
      alert("Error al crear el equipo.");
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (!userId || !teamId) return;
    if (window.confirm("¿Estás seguro de que quieres eliminar este equipo?")) {
      try {
        const teamDocPath = `artifacts/${appId}/users/${userId}/teams/${teamId}`;
        await deleteDoc(doc(db, teamDocPath));
      } catch (err) {
        console.error("Error deleting team:", err);
        alert("Error al eliminar el equipo.");
      }
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Creador de Equipos</h1>
      
      <div className="original-grid">
        
        {/* Columna de Creación */}
        <div className="form-container" style={{ width: '100%' }}>
          <h2 className="form-title" style={{ textAlign: 'left' }}>Crear Nuevo Equipo</h2>
          <form onSubmit={handleCreateTeam}>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="teamName" className="form-label">Nombre del Equipo</label>
              <input
                type="text"
                id="teamName"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Ej: Equipo Alfa"
                className="form-input"
                required
              />
            </div>
            
            <h3 className="form-label">Selecciona de tus Favoritos (Máx 3)</h3>
            {loadingFavorites && <p className="loading-text" style={{ textAlign: 'left' }}>Cargando favoritos...</p>}
            {errorFavorites && <p className="error-text" style={{ textAlign: 'left' }}>{errorFavorites}</p>}
            
            {!loadingFavorites && favorites.length === 0 && (
              <p className="info-text" style={{ textAlign: 'left', fontSize: '14px' }}>
                Necesitas agregar Digimons a Favoritos primero.
              </p>
            )}
            
            <div className="team-selection-list">
              {favorites.map(fav => (
                <div 
                  key={fav.name}
                  onClick={() => handleToggleSelection(fav.name)}
                  className={`team-selection-item ${selectedDigimons.includes(fav.name) ? 'team-selection-item-active' : ''}`}
                >
                  <div className="team-selection-item-info">
                    <img src={fav.img} alt={fav.name} className="team-selection-item-img" />
                    <span>{fav.name}</span>
                  </div>
                  {selectedDigimons.includes(fav.name) && (
                    <span className="team-selection-item-check">✓</span>
                  )}
                </div>
              ))}
            </div>
            
            <button
              type="submit"
              className="button button-cyan button-full"
              style={{ marginTop: '1.5rem' }}
              disabled={!teamName || selectedDigimons.length === 0}
            >
              Crear Equipo
            </button>
          </form>
        </div>
        
        {/* Columna de Equipos Guardados */}
        <div className="form-container" style={{ width: '100%' }}>
           <h2 className="form-title" style={{ textAlign: 'left' }}>Mis Equipos</h2>
           {loadingTeams && <p className="loading-text" style={{ textAlign: 'left' }}>Cargando equipos...</p>}
           {errorTeams && <p className="error-text" style={{ textAlign: 'left' }}>{errorTeams}</p>}
           
           {!loadingTeams && teams.length === 0 && (
             <p className="info-text" style={{ textAlign: 'left' }}>Aún no has creado ningún equipo.</p>
           )}
           
           <div className="teams-list">
             {teams.map(team => (
               <div key={team.id} className="team-card">
                 <div className="team-card-header">
                   <h3 className="team-card-title">{team.name}</h3>
                   <button 
                     onClick={() => handleDeleteTeam(team.id)}
                     className="team-card-delete"
                   >
                     Eliminar
                   </button>
                 </div>
                 <div className="team-card-members">
                   {team.members.map(member => (
                     <div key={member.name} className="team-card-member">
                       <img 
                         src={member.img} 
                         alt={member.name} 
                         className="team-card-member-img"
                       />
                       <span className="team-card-member-name">{member.name}</span>
                     </div>
                   ))}
                 </div>
               </div>
             ))}
           </div>
        </div>
        
      </div>
    </div>
  );
}


// --- Componente Principal de la Aplicación ---

export default function App() {
  // Estado de autenticación y usuario
  const [user, setUser] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Estado de navegación
  const [currentPage, setCurrentPage] = useState('login'); // Empezar en login
  const [selectedDigimonName, setSelectedDigimonName] = useState(null);

  // Estado global de datos
  const [allDigimons, setAllDigimons] = useState([]);
  const [loadingAllDigimons, setLoadingAllDigimons] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(true);
  const [errorFavorites, setErrorFavorites] = useState(null);
  
  // Efecto para manejar la autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        setUserId(user.uid);
        setCurrentPage('home'); // Si hay usuario, ir a home
      } else {
        setUser(null);
        setUserId(null);
        setCurrentPage('login'); // Si no hay usuario, ir a login
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Efecto para cargar TODOS los Digimons (para la página de búsqueda)
  useEffect(() => {
    const fetchAllDigimons = async () => {
      setLoadingAllDigimons(true);
      try {
        const response = await fetch(API_URL); // La API raíz devuelve todos
        if (!response.ok) {
          throw new Error('No se pudo cargar la lista completa de Digimons');
        }
        const data = await response.json();
        setAllDigimons(data);
      } catch (err) {
        console.error(err);
      }
      setLoadingAllDigimons(false);
    };

    fetchAllDigimons();
  }, []);
  
  // Efecto para escuchar los favoritos del usuario desde Firebase
  useEffect(() => {
    if (!userId) {
      setFavorites([]);
      setLoadingFavorites(false);
      return; // No hacer nada si no hay ID de usuario
    }
    
    setLoadingFavorites(true);
    const favoritesCollectionPath = `artifacts/${appId}/users/${userId}/favorites`;
    const q = query(collection(db, favoritesCollectionPath));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const favsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setFavorites(favsData);
      setLoadingFavorites(false);
    }, (err) => {
      console.error("Error fetching favorites:", err);
      setErrorFavorites("No se pudieron cargar los favoritos.");
      setLoadingFavorites(false);
    });

    return () => unsubscribe(); // Limpiar el listener al desmontar
    
  }, [userId]); // Depende de userId

  // --- Funciones de Navegación y Acciones ---

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleViewDetails = (digimonName) => {
    setSelectedDigimonName(digimonName);
    setCurrentPage('details');
  };
  
  const handleBackToHome = () => {
    setSelectedDigimonName(null);
    setCurrentPage('home');
  };

  const handleAddFavorite = useCallback(async (digimon) => {
    if (!userId) {
      alert("Debes iniciar sesión para agregar favoritos.");
      return;
    }
    
    // Usamos el nombre como ID del documento para evitar duplicados
    const favDocPath = `artifacts/${appId}/users/${userId}/favorites/${digimon.name}`;
    try {
      await setDoc(doc(db, favDocPath), digimon);
      // El onSnapshot actualizará el estado automáticamente
    } catch (err) {
      console.error("Error adding favorite:", err);
    }
  }, [userId]);
  
  const handleRemoveFavorite = useCallback(async (digimonName) => {
    if (!userId) return;
    
    const favDocPath = `artifacts/${appId}/users/${userId}/favorites/${digimonName}`;
    try {
      await deleteDoc(doc(db, favDocPath));
      // El onSnapshot actualizará el estado automáticamente
    } catch (err) {
      console.error("Error removing favorite:", err);
    }
  }, [userId]);

  // --- Renderizado Condicional de Páginas ---

  const renderPage = () => {
    // Si no estamos listos con la autenticación, mostrar carga
    if (!isAuthReady) {
      return <div className="loading-text" style={{ padding: '40px' }}>Cargando autenticación...</div>;
    }
    
    // Si no hay usuario, solo mostrar Login o Register
    if (!user) {
      if (currentPage === 'register') {
        return <RegisterPage setCurrentPage={setCurrentPage} />;
      }
      return <LoginPage setCurrentPage={setCurrentPage} />;
    }
    
    // Si hay usuario, mostrar la página solicitada
    switch (currentPage) {
      case 'home':
        return <HomePage 
                  favorites={favorites}
                  onViewDetails={handleViewDetails} 
                  onAddFavorite={handleAddFavorite}
                  onRemoveFavorite={handleRemoveFavorite}
                />;
      case 'details':
        return <DetailsPage 
                  digimonName={selectedDigimonName} 
                  onBack={handleBackToHome} 
                />;
      case 'favorites':
        return <FavoritesPage 
                  favorites={favorites}
                  loading={loadingFavorites}
                  error={errorFavorites}
                  onViewDetails={handleViewDetails}
                  onRemoveFavorite={handleRemoveFavorite}
                />;
      case 'search':
        return <SearchPage 
                  allDigimons={allDigimons}
                  loading={loadingAllDigimons}
                  favorites={favorites}
                  onViewDetails={handleViewDetails}
                  onAddFavorite={handleAddFavorite}
                  onRemoveFavorite={handleRemoveFavorite}
                />;
      case 'info':
        return <InfoPage />;
      case 'original':
        return <OriginalPage 
                  userId={userId}
                  favorites={favorites}
                  loadingFavorites={loadingFavorites}
                  errorFavorites={errorFavorites}
                />;
      default:
        return <HomePage 
                  favorites={favorites}
                  onViewDetails={handleViewDetails} 
                  onAddFavorite={handleAddFavorite}
                  onRemoveFavorite={handleRemoveFavorite}
                />;
    }
  };

  return (
    <div className="app-wrapper">
      {/* Aquí es donde ponemos todo el CSS. 
        Ya no necesitamos Tailwind, index.css, ni nada más.
      */}
      <style>
        {`
          /* --- Reseteo Global y Base --- */
          *, *::before, *::after {
            box-sizing: border-box;
          }
          body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background-color: #030712; /* Era bg-gray-950 */
            color: #E5E7EB; /* Era text-gray-200 */
            justify-content: center;
          }
          a {
            color: #06B6D4; /* Era text-cyan-400 */
            text-decoration: none;
          }
          a:hover {
            text-decoration: underline;
          }
          img {
            max-width: 100%;
            height: auto;
          }

          /* --- Estilos de Layout y Contenedores --- */
          .app-wrapper {
            display: flex;
            flex-direction: column;
            min-height: 100vh;
          }
          main { /* Añadimos esta regla para que 'main' crezca */
            flex-grow: 1;
          }
          .container {
            width: 90%;
            max-width: 1280px;
            margin: 0 auto;
            padding: 32px 16px;
          }
          .grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 1.5rem;
          }
          .original-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 2rem;
          }
          @media (min-width: 768px) {
            .original-grid {
              grid-template-columns: 1fr 1fr;
            }
          }

          /* --- Componente: Tarjeta Digimon (Card) --- */
          .card {
            background-color: #1F2937; /* Era bg-gray-800 */
            border: 1px solid #374151; /* Era border-gray-700 */
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            transition: all 0.2s ease-in-out;
          }
          .card:hover {
            transform: scale(1.05);
            box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
          }
          .card-image {
            height: 192px;
            width: 100%;
            background-size: cover;
            background-position: center;
            cursor: pointer;
          }
          .card-content {
            padding: 1rem;
          }
          .card-title {
            font-size: 1.125rem;
            font-weight: bold;
            color: #FFF;
            margin-bottom: 0.5rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .card-level {
            font-size: 0.875rem;
            color: #9CA3AF; /* Era text-gray-400 */
            margin-bottom: 1rem;
          }
          .card-actions {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          /* --- Botones --- */
          .button {
            font-size: 0.75rem;
            font-weight: 500;
            color: #FFF;
            padding: 4px 12px;
            border-radius: 6px;
            transition: background-color 0.2s;
            border: none;
            cursor: pointer;
          }
          .button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }
          .button-cyan {
            background-color: #0E7490; /* Era bg-cyan-600 */
          }
          .button-cyan:hover {
            background-color: #0E95B8; /* Era hover:bg-cyan-500 */
          }
          .button-red {
            background-color: #DC2626; /* Era bg-red-600 */
          }
          .button-red:hover {
            background-color: #E53E3E; /* Era hover:bg-red-500 */
          }
          .button-gray {
            background-color: #4B5563; /* Era bg-gray-600 */
          }
          .button-gray:hover {
            background-color: #6B7280; /* Era hover:bg-gray-500 */
          }
          .button-full {
            width: 100%;
            font-size: 1rem;
            padding: 8px 16px;
          }

          /* --- Navbar --- */
          .navbar {
            background-color: #111827; /* Era bg-gray-900 */
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            position: sticky;
            top: 0;
            z-index: 50;
          }
          .nav-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 64px;
            padding: 0 16px;
          }
          .nav-brand-text {
            font-size: 1.5rem;
            font-weight: bold;
            color: #06B6D4; /* Era text-cyan-400 */
          }
          .nav-menu {
            display: none; /* Oculto en móvil */
          }
          @media (min-width: 640px) {
            .nav-menu {
              display: flex;
              gap: 1.5rem;
            }
          }
          .nav-button {
            display: inline-flex;
            align-items: center;
            padding-top: 4px;
            border-bottom: 2px solid transparent;
            font-size: 0.875rem;
            font-weight: 500;
            color: #9CA3AF; /* Era text-gray-400 */
            background: none;
            border: none;
            cursor: pointer;
          }
          .nav-button:hover {
            color: #E5E7EB; /* Era hover:text-gray-200 */
          }
          .nav-button-active {
            border-bottom-color: #06B6D4; /* Era border-cyan-500 */
            color: #FFF;
          }
          .nav-user-section {
            display: flex;
            align-items: center;
          }
          .nav-user-info {
            display: flex;
            align-items: center;
            gap: 1rem;
          }
          .nav-user-email {
            font-size: 0.875rem;
            color: #9CA3AF; /* Era text-gray-400 */
            display: none; /* Oculto en móvil */
          }
          @media (min-width: 768px) {
            .nav-user-email {
              display: block;
            }
          }
          .nav-auth-buttons {
            display: flex;
            gap: 0.5rem;
          }
          .button-link {
            font-size: 0.875rem;
            padding: 4px 12px;
            border-radius: 6px;
            color: #D1D5DB; /* Era text-gray-300 */
            background: none;
            border: none;
            cursor: pointer;
          }
          .button-link:hover {
            background-color: #374151; /* Era hover:bg-gray-700 */
          }
          .button-link-active {
            background-color: #0E7490; /* Era bg-cyan-600 */
            color: #FFF;
          }

          /* --- Páginas de Autenticación (Login/Register) --- */
          .auth-page {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 48px 16px;
            flex-grow: 1; /* Añadimos esto para que la página llene 'main' */
          }
          .form-container {
            max-width: 400px;
            width: 100%;
            background-color: #1F2937; /* Era bg-gray-800 */
            padding: 32px;
            border-radius: 8px;
            box-shadow: 0 10px 15px rgba(0, 0, 0, 0.2);
          }
          .form-title {
            margin-top: 0;
            text-align: center;
            font-size: 1.875rem;
            font-weight: 800;
            color: #FFF;
          }
          .form {
            margin-top: 2rem;
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
          }
          .form-error {
            color: #EF4444; /* Era text-red-500 */
            font-size: 0.875rem;
            text-align: center;
            margin: 0;
          }
          .form-input-group {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }
          .form-input {
            width: 100%;
            padding: 8px 12px;
            border: 1px solid #374151; /* Era border-gray-700 */
            background-color: #111827; /* Era bg-gray-900 */
            color: #FFF;
            border-radius: 6px;
          }
          .form-input::placeholder {
            color: #6B7280; /* Era placeholder-gray-500 */
          }
          .form-input:focus {
            outline: none;
            border-color: #06B6D4; /* Era focus:border-cyan-500 */
            box-shadow: 0 0 0 2px #06B6D4;
          }
          .form-label {
            display: block;
            font-size: 0.875rem;
            font-weight: 500;
            color: #D1D5DB; /* Era text-gray-300 */
            margin-bottom: 4px;
          }

          /* --- Estilos Generales de Página --- */
          .page-title {
            font-size: 1.875rem;
            font-weight: bold;
            color: #FFF;
            margin-bottom: 1.5rem;
            text-align: center;
          }
          .loading-text {
            color: #06B6D4; /* Era text-cyan-400 */
            text-align: center;
          }
          .error-text {
            color: #EF4444; /* Era text-red-500 */
            text-align: center;
          }
          .info-text {
            color: #9CA3AF; /* Era text-gray-400 */
            text-align: center;
          }

          /* --- Paginación --- */
          .pagination {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 2rem;
          }
          .pagination-text {
            color: #D1D5DB; /* Era text-gray-300 */
          }

          /* --- Página de Detalles --- */
          .details-container {
            background-color: #1F2937; /* Era bg-gray-800 */
            border-radius: 8px;
            box-shadow: 0 10px 15px rgba(0, 0, 0, 0.2);
            overflow: hidden;
            display: flex;
            flex-direction: column;
          }
          @media (min-width: 768px) {
            .details-container {
              flex-direction: row;
            }
          }
          .details-image {
            width: 100%;
            height: auto;
            object-fit: contain;
            background-color: #111827; /* Era bg-gray-900 */
            padding: 1rem;
          }
          @media (min-width: 768px) {
            .details-image {
              width: 33.33%;
            }
          }
          .details-content {
            padding: 2rem;
          }
          .details-title {
            font-size: 2.25rem;
            font-weight: bold;
            color: #FFF;
            margin-top: 0;
            margin-bottom: 0.5rem;
          }
          .details-level {
            font-size: 1.25rem;
            color: #06B6D4; /* Era text-cyan-400 */
            font-weight: 600;
          }
          .details-description {
            color: #D1D5DB; /* Era text-gray-300 */
            margin-top: 1.5rem;
          }

          /* --- Página de Búsqueda --- */
          .search-container {
            margin-bottom: 2rem;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
          }
          .search-input {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #374151;
            background-color: #111827;
            color: #FFF;
            border-radius: 8px;
            font-size: 1rem;
          }
          .search-input::placeholder {
            color: #6B7280;
          }
          .search-input:focus {
            outline: none;
            border-color: #06B6D4;
            box-shadow: 0 0 0 2px #06B6D4;
          }
          
          /* --- Página de Info --- */
          .info-box {
            background-color: #1F2937; /* Era bg-gray-800 */
            border-radius: 8px;
            box-shadow: 0 10px 15px rgba(0, 0, 0, 0.2);
            padding: 32px;
          }
          .info-subtitle {
            font-size: 1.5rem;
            font-weight: 600;
            color: #FFF;
            margin-bottom: 0.75rem;
          }

          /* --- Página Original (Equipos) --- */
          .team-selection-list {
            space-y: 0.5rem;
            max-height: 240px;
            overflow-y: auto;
            padding-right: 8px;
          }
          .team-selection-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px;
            border-radius: 8px;
            cursor: pointer;
            background-color: #374151; /* Era bg-gray-700 */
            transition: background-color 0.2s;
            margin-bottom: 0.5rem; /* Reemplaza space-y */
          }
          .team-selection-item:hover {
            background-color: #4B5563; /* Era hover:bg-gray-600 */
          }
          .team-selection-item-active {
            background-color: #0E7490; /* Era bg-cyan-800 */
          }
          .team-selection-item-info {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }
          .team-selection-item-img {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            object-fit: cover;
          }
          .team-selection-item-check {
            color: #06B6D4; /* Era text-cyan-300 */
            font-weight: bold;
          }
          .teams-list {
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }
          .team-card {
            background-color: #374151; /* Era bg-gray-700 */
            padding: 1rem;
            border-radius: 8px;
          }
          .team-card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 0.75rem;
          }
          .team-card-title {
            font-size: 1.25rem;
            font-weight: bold;
            color: #06B6D4; /* Era text-cyan-400 */
            margin: 0;
          }
          .team-card-delete {
            font-size: 0.75rem;
            color: #F87171; /* Era text-red-400 */
            background: none;
            border: none;
            cursor: pointer;
          }
          .team-card-delete:hover {
            color: #FCA5A5; /* Era hover:text-red-300 */
          }
          .team-card-members {
            display: flex;
            gap: 1rem;
          }
          .team-card-member {
            text-align: center;
          }
          .team-card-member-img {
            width: 64px;
            height: 64px;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid #4B5563; /* Era border-gray-600 */
          }
          .team-card-member-name {
            font-size: 0.75rem;
            color: #D1D5DB; /* Era text-gray-300 */
            margin-top: 4px;
            display: block;
            width: 64px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          /* --- Footer --- */
          .footer {
            text-align: center;
            padding: 1rem;
            font-size: 0.75rem;
            color: #4B5563; /* Era text-gray-600 */
            border-top: 1px solid #1F2937; /* Era border-gray-800 */
            margin-top: 2.5rem;
          }
        `}
      </style>

      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        user={user}
        handleLogout={handleLogout}
      />
      <main>
        {renderPage()}
      </main>
      <footer className="footer">
        DigiApp por [Tu Nombre] - Usando la Digimon API y Firebase
      </footer>
    </div>
  );
}


