// CODIGOO DE PRUEBAAA!!!

import { getQuestions } from './api/testService';
import { useState } from 'react';
import { signup, login, getProfile, logout } from './api/authService';
import { searchVideos } from './api/youtubeService';

export default function App() {
  const [result, setResult] = useState('Presiona un botón');

  // Ejecuta una función y muestra el resultado (o el error) en pantalla
  const run = async (fn) => {
    try {
      const res = await fn();
      setResult(JSON.stringify(res, null, 2));
    } catch (err) {
      setResult(`❌ Error ${err.response?.status}: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Pruebas de conexión</h1>
      <button onClick={() => run(() => searchVideos('pomodoro'))}>A. Buscar videos</button>
      <button onClick={() => run(() => signup('Prueba', 'prueba@test.com', '123456'))}>Crear usuario</button>
      <button onClick={() => run(() => login('prueba@test.com', '123456'))}>B. Login</button>
      <button onClick={() => run(getProfile)}>C. Ver perfil</button>
      <button onClick={() => run(async () => { logout(); return 'Token borrado'; })}>D. Logout</button>
      <button onClick={() => run(getQuestions)}>E. Preguntas del test</button>
      <pre style={{ textAlign: 'left', background: '#eee', padding: 10 }}>{result}</pre>
    </div>
  );
}