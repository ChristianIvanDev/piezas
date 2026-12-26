import '@fontsource-variable/atkinson-hyperlegible-next';
import '../../src/estilo.css';
import './pagina.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Pagina } from './Pagina.tsx';

createRoot(document.getElementById('root')!).render(<StrictMode><Pagina /></StrictMode>);
