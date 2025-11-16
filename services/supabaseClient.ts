import { createClient } from '@supabase/supabase-js';

// --- ATENCIÓN ---
// Para que la aplicación se conecte a tu base de datos, debes reemplazar los siguientes
// valores con la URL y la clave anónima (anon key) de tu propio proyecto de Supabase.
// Puedes encontrar esta información en la configuración de tu proyecto en Supabase,
// en la sección de "Configuración de API" (API Settings).

// FIX: Explicitly type as string to avoid literal type comparison error on line 13.
const supabaseUrl: string = 'https://bldxnapnwgsenvzgftfh.supabase.co';
// FIX: Explicitly type as string to avoid literal type comparison error on line 13.
const supabaseAnonKey: string = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsZHhuYXBud2dzZW52emdmdGZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyNDc0NDUsImV4cCI6MjA3ODgyMzQ0NX0.kiCuQRwdZss7OEGUzZqgO3OdxhUFGMseOWsEXsncizU';

// Verificación para advertir al desarrollador si las claves son las de ejemplo.
if (supabaseUrl === 'https://ponaquituurl.supabase.co' || supabaseAnonKey === 'pon.aqui.tu.clave.anonima') {
    // Es preferible mostrar una advertencia en la consola que detener la aplicación.
    // Esto permite que la UI se renderice y el desarrollador pueda ver el mensaje.
    console.warn(`
        *****************************************************************
        * ADVERTENCIA: Estás usando las credenciales de ejemplo de Supabase. *
        *                                                               *
        * Por favor, abre el archivo 'services/supabaseClient.ts' y     *
        * reemplaza 'supabaseUrl' y 'supabaseAnonKey' con los valores   *
        * de tu proyecto para que la aplicación funcione correctamente. *
        *****************************************************************
    `);
}


export const supabase = createClient(supabaseUrl, supabaseAnonKey);
