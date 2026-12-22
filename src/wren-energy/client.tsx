import { hydrateRoot } from 'react-dom/client';
import { Page } from './Page';
import './globals.css';

const root=document.getElementById('wren');
if (root?.dataset.path) hydrateRoot(root, <Page path={root.dataset.path}/>);
