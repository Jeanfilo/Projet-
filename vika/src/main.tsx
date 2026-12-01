import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const root = document.getElementById('root')!;
const app = <StrictMode><App initialHash={location.hash} /></StrictMode>;
// page pré-générée (référencement) : on « hydrate » le HTML existant ; sinon (dev, page légale) on affiche normalement
if (root.firstElementChild && !location.hash.startsWith('#/')) hydrateRoot(root, app);
else createRoot(root).render(app);
