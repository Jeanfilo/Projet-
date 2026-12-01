import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';

/* Génère le HTML de l'accueil au moment de la construction : Google lit le contenu sans attendre le JavaScript. */
export const render = () => renderToString(<StrictMode><App /></StrictMode>);
