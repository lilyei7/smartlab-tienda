# 🏥 SmartLab Tienda - E-commerce Farmacéutico

Una tienda en línea moderna para Smart Nova Pharmaceutical construida con Next.js 16, SQLite y autenticación automática de usuarios.

## ✨ Características

- 🛒 **Carrito de compras inteligente** con sidebar responsivo
- 🔐 **Registro automático** durante el checkout (sin fricción)
- 👨‍💼 **Panel de administración** completo para gestión de pedidos
- 📱 **Diseño responsivo** optimizado para móviles
- 🎨 **UI moderna** con Tailwind CSS y Framer Motion
- 🗄️ **Base de datos SQLite** con mejor-sqlite3
- 🔒 **Autenticación JWT** segura
- 📊 **Scraping automatizado** de productos desde el sitio web

## 🚀 Tecnologías

- **Framework**: Next.js 16 (App Router)
- **Base de datos**: SQLite con mejor-sqlite3
- **Autenticación**: JWT (jsonwebtoken)
- **UI**: Tailwind CSS + Framer Motion
- **Lenguaje**: TypeScript
- **Scraping**: Python + Selenium

## 🛠️ Instalación

1. **Clona el repositorio**
   ```bash
   git clone https://github.com/lilyei7/smartlab-tienda.git
   cd smartlab-tienda
   ```

2. **Instala dependencias**
   ```bash
   npm install
   ```

3. **Configura la base de datos**
   ```bash
   npm run dev
   ```
   La base de datos se inicializará automáticamente.

4. **Crea un administrador** (opcional)
   ```bash
   node scripts/create-admin.js
   ```

5. **Inicia el servidor de desarrollo**
   ```bash
   npm run dev
   ```

## 📁 Estructura del Proyecto

```
smartlab-tienda/
├── app/                    # Next.js App Router
│   ├── admin/             # Panel de administración
│   ├── api/               # API routes
│   ├── auth/              # Páginas de autenticación
│   └── orders/            # Páginas de pedidos
├── components/            # Componentes React
│   ├── cart/              # Componentes del carrito
│   ├── products/          # Componentes de productos
│   └── ui/                # Componentes de UI
├── contexts/              # Contextos React
├── lib/                   # Utilidades y configuración
│   ├── auth.ts           # Autenticación JWT
│   └── db/               # Configuración de base de datos
├── public/               # Archivos estáticos
└── scripts/              # Scripts de utilidad
```

## 🔧 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run start` - Inicia el servidor de producción
- `npm run lint` - Ejecuta ESLint

## 🌐 Despliegue

La aplicación está lista para desplegar en Vercel, Netlify o cualquier plataforma que soporte Next.js.

### Variables de Entorno

Crea un archivo `.env.local` con:

```env
JWT_SECRET=tu_clave_secreta_muy_segura
```

## 📊 Características del E-commerce

- **43 productos** scrapeados automáticamente
- **Registro automático** durante el checkout
- **Pago contra entrega** (cash on delivery)
- **Gestión de inventario** en tiempo real
- **Panel administrativo** con métricas
- **Responsive design** para todos los dispositivos

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 👨‍💻 Autor

**Lilyei7** - [GitHub](https://github.com/lilyei7)

---

⭐ Si te gusta este proyecto, ¡dale una estrella!
