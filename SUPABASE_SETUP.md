# Guía de configuración: Supabase + Vercel para La Ruta del Trineo

La aplicación soporta **dos modos automáticos**:
1. **Modo local (SQLite):** activo cuando `.env.local` no tiene credenciales de Supabase.
2. **Modo nube (Supabase + Realtime):** se activa automáticamente al definir `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## 1. Crear proyecto en Supabase
1. Crea un proyecto gratuito en [supabase.com](https://supabase.com/).
2. En **SQL Editor**, pega y ejecuta el contenido completo de `supabase/migrations/001_init.sql`.
3. En **Authentication → Providers → Email**, asegúrate de que Email esté habilitado. Para pruebas rápidas puedes desactivar *"Confirm email"* temporalmente si deseas que los voluntarios entren de inmediato tras registrarse.

## 2. Configurar variables locales
1. Copia `.env.example` a `.env.local`.
2. En **Project Settings → API** (o **Connect**), copia:
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Reinicia `npm run dev`.

## 3. Promover el primer Administrador
Todos los usuarios que se registran comienzan con `role = 'volunteer'`. Para otorgar permisos de **Admin** a tu cuenta, ejecuta en el **SQL Editor** de Supabase (reemplazando tu correo):

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'tu-correo@ejemplo.cl'
);
```

## 4. Despliegue en Vercel (cuando decidas publicar)
1. Sube el repositorio a GitHub (asegúrate de que `.env.local` y `data/` sigan en `.gitignore`).
2. Importa el proyecto en [vercel.com](https://vercel.com/).
3. Agrega `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en **Project Settings → Environment Variables**.
4. En Supabase (**Authentication → URL Configuration**), agrega la URL de Vercel en **Site URL** y **Redirect URLs**.
