import { StrictMode } from 'react'
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from "react-router";
import AppWrapper from "@/components/AppWrapper.jsx";
import App from './App.jsx'
import '@/assets/scss/app.scss';

createRoot(document.getElementById('root')).render(<StrictMode>
    <BrowserRouter>
        <AppWrapper>
            <App />
        </AppWrapper>
    </BrowserRouter>
</StrictMode>);