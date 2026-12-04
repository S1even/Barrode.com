// Matchers supplémentaires pour les tests, ex. expect(element).toHaveTextContent("...").
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// React Router 7 utilise TextEncoder, absent de l'environnement de test (jsdom) de Create React App.
Object.assign(global, { TextEncoder, TextDecoder });
